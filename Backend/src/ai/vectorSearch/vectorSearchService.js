const KnowledgeBase = require('../../models/KnowledgeBase');
const GovernmentScheme = require('../../models/GovernmentScheme');
const embeddingService = require('../embeddings/embeddingService');
const logger = require('../../config/logger');

class VectorSearchService {
  async vectorSearchKnowledge(query, topK = 5) {
    const queryEmbedding = await embeddingService.generateEmbedding(query);

    try {
      const results = await KnowledgeBase.aggregate([
        {
          $vectorSearch: {
            index: 'knowledge_vector_index',
            path: 'embedding',
            queryVector: queryEmbedding,
            numCandidates: 50,
            limit: topK,
          },
        },
        { $project: { title: 1, content: 1, category: 1, summary: 1, score: { $meta: 'vectorSearchScore' } } },
      ]);
      if (results.length) return results;
    } catch (error) {
      logger.debug('Atlas vector search unavailable, using fallback', { error: error.message });
    }

    const docs = await KnowledgeBase.find({ status: 'active' }).select('title content summary category embedding chunks').limit(200);
    const searchable = [];

    docs.forEach((doc) => {
      if (doc.embedding?.length) {
        searchable.push({
          id: doc._id,
          title: doc.title,
          content: doc.content?.slice(0, 500),
          category: doc.category,
          embedding: doc.embedding,
        });
      }
      (doc.chunks || []).forEach((chunk) => {
        if (chunk.embedding?.length) {
          searchable.push({
            id: doc._id,
            title: doc.title,
            content: chunk.text,
            category: doc.category,
            embedding: chunk.embedding,
          });
        }
      });
    });

    return embeddingService.findSimilar(queryEmbedding, searchable, topK);
  }

  async atlasTextSearch(query, topK = 5) {
    try {
      return await KnowledgeBase.find(
        { $text: { $search: query }, status: 'active' },
        { score: { $meta: 'textScore' } }
      )
        .sort({ score: { $meta: 'textScore' } })
        .limit(topK)
        .select('title content summary category');
    } catch {
      return KnowledgeBase.find({
        status: 'active',
        $or: [
          { title: { $regex: query, $options: 'i' } },
          { content: { $regex: query, $options: 'i' } },
          { tags: { $regex: query, $options: 'i' } },
        ],
      })
        .limit(topK)
        .select('title content summary category');
    }
  }

  async hybridSearch(query, topK = 5) {
    const [vectorResults, textResults] = await Promise.all([
      this.vectorSearchKnowledge(query, topK),
      this.atlasTextSearch(query, topK),
    ]);

    const merged = new Map();
    vectorResults.forEach((doc, i) => {
      const id = doc._id?.toString() || doc.id?.toString() || doc.title;
      merged.set(id, { ...doc, vectorRank: i, textRank: topK });
    });
    textResults.forEach((doc, i) => {
      const id = doc._id?.toString();
      const existing = merged.get(id);
      if (existing) {
        merged.set(id, { ...existing, textRank: i });
      } else {
        merged.set(id, { ...doc.toObject?.() || doc, vectorRank: topK, textRank: i });
      }
    });

    return [...merged.values()]
      .map((doc) => ({
        ...doc,
        hybridScore: 1 / (doc.vectorRank + 1) + 1 / (doc.textRank + 1) + (doc.score || 0),
      }))
      .sort((a, b) => b.hybridScore - a.hybridScore)
      .slice(0, topK);
  }

  async searchSchemes(query, topK = 5) {
    const queryEmbedding = await embeddingService.generateEmbedding(query);
    const schemes = await GovernmentScheme.find({ status: 'active' }).limit(100);

    const withScores = schemes.map((s) => {
      const score = s.embedding?.length
        ? embeddingService.findSimilar(queryEmbedding, [{ embedding: s.embedding }], 1)[0]?.score || 0
        : 0;
      return { ...s.toObject(), score };
    }).filter((s) => s.score > 0);

    if (withScores.length) {
      return withScores.sort((a, b) => b.score - a.score).slice(0, topK);
    }

    return GovernmentScheme.find({
      status: 'active',
      $or: [
        { title: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } },
      ],
    }).limit(topK);
  }
}

module.exports = new VectorSearchService();
