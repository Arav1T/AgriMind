// const { getModel, isGeminiAvailable } = require('../../config/gemini');
// const logger = require('../../config/logger');

// const EMBEDDING_DIMENSION = 768;

// const cosineSimilarity = (a, b) => {
//   if (!a?.length || !b?.length || a.length !== b.length) return 0;
//   let dot = 0;
//   let normA = 0;
//   let normB = 0;
//   for (let i = 0; i < a.length; i += 1) {
//     dot += a[i] * b[i];
//     normA += a[i] * a[i];
//     normB += b[i] * b[i];
//   }
//   return dot / (Math.sqrt(normA) * Math.sqrt(normB) || 1);
// };

// const hashEmbed = (text) => {
//   const vector = new Array(EMBEDDING_DIMENSION).fill(0);
//   const words = text.toLowerCase().split(/\W+/).filter(Boolean);
//   words.forEach((word, idx) => {
//     for (let i = 0; i < word.length; i += 1) {
//       const pos = (word.charCodeAt(i) * (idx + 1) * 31) % EMBEDDING_DIMENSION;
//       vector[pos] += 1 / Math.sqrt(words.length);
//     }
//   });
//   const norm = Math.sqrt(vector.reduce((s, v) => s + v * v, 0)) || 1;
//   return vector.map((v) => v / norm);
// };

// class EmbeddingService {
//   async generateEmbedding(text) {
//     if (!text?.trim()) return hashEmbed('empty');

//     if (isGeminiAvailable()) {
//       try {
//         const { GoogleGenerativeAI } = require('@google/generative-ai');
//         const config = require('../../config');
//         const genAI = new GoogleGenerativeAI(config.gemini.apiKey);
//         const model = genAI.getGenerativeModel({ model: config.gemini.embeddingModel });
//         const result = await model.embedContent(text.slice(0, 8000));
//         const values = result.embedding?.values;
//         if (values?.length) return values;
//       } catch (error) {
//         logger.warn('Gemini embedding failed, using hash fallback', { error: error.message });
//       }
//     }

//     return hashEmbed(text);
//   }

//   async generateEmbeddings(texts) {
//     return Promise.all(texts.map((t) => this.generateEmbedding(t)));
//   }

//   chunkText(text, chunkSize = 800, overlap = 100) {
//     const chunks = [];
//     let start = 0;
//     while (start < text.length) {
//       const end = Math.min(start + chunkSize, text.length);
//       chunks.push(text.slice(start, end));
//       start += chunkSize - overlap;
//     }
//     return chunks.filter((c) => c.trim().length > 20);
//   }

//   findSimilar(queryEmbedding, documents, topK = 5) {
//     return documents
//       .map((doc) => ({
//         ...doc,
//         score: cosineSimilarity(queryEmbedding, doc.embedding),
//       }))
//       .sort((a, b) => b.score - a.score)
//       .slice(0, topK);
//   }
// }

// module.exports = new EmbeddingService();
const { getAiClient, isGeminiAvailable, config } = require('../../config/gemini');
const logger = require('../../config/logger');

const EMBEDDING_DIMENSION = 768;

const cosineSimilarity = (a, b) => {
  if (!a?.length || !b?.length || a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB) || 1);
};

const hashEmbed = (text) => {
  const vector = new Array(EMBEDDING_DIMENSION).fill(0);
  const words = text.toLowerCase().split(/\W+/).filter(Boolean);
  words.forEach((word, idx) => {
    for (let i = 0; i < word.length; i += 1) {
      const pos = (word.charCodeAt(i) * (idx + 1) * 31) % EMBEDDING_DIMENSION;
      vector[pos] += 1 / Math.sqrt(words.length);
    }
  });
  const norm = Math.sqrt(vector.reduce((s, v) => s + v * v, 0)) || 1;
  return vector.map((v) => v / norm);
};

class EmbeddingService {
  async generateEmbedding(text) {
    if (!text?.trim()) return hashEmbed('empty');

    if (isGeminiAvailable()) {
      try {
        const ai = getAiClient();
        
        // Upgraded structure for the new official @google/genai SDK
        const response = await ai.models.embedContent({
          model: config.embeddingModel || 'text-embedding-004',
          contents: text.slice(0, 8000)
        });

        // The current SDK returns an 'embeddings' array or a single object structure
        const values = response.embeddings?.[0]?.values || response.embedding?.values;
        if (values?.length) return values;
      } catch (error) {
        logger.warn('Gemini embedding failed, using hash fallback', { error: error.message });
      }
    }

    return hashEmbed(text);
  }

  async generateEmbeddings(texts) {
    return Promise.all(texts.map((t) => this.generateEmbedding(t)));
  }

  chunkText(text, chunkSize = 800, overlap = 100) {
    const chunks = [];
    let start = 0;
    while (start < text.length) {
      const end = Math.min(start + chunkSize, text.length);
      chunks.push(text.slice(start, end));
      start += chunkSize - overlap;
    }
    return chunks.filter((c) => c.trim().length > 20);
  }

  findSimilar(queryEmbedding, documents, topK = 5) {
    return documents
      .map((doc) => ({
        ...doc,
        score: cosineSimilarity(queryEmbedding, doc.embedding),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }
}

module.exports = new EmbeddingService();