const KnowledgeBase = require('../models/KnowledgeBase');
const embeddingService = require('../ai/embeddings/embeddingService');
const documentService = require('./documentService');
const storageService = require('./storageService');
const AppError = require('../utils/AppError');

class KnowledgeService {
  async upload(userId, file, { title, category, tags }) {
    const upload = await storageService.uploadFile(file);
    const content = await documentService.extractText(file);
    const chunks = embeddingService.chunkText(content);
    const chunkEmbeddings = await embeddingService.generateEmbeddings(chunks);
    const mainEmbedding = await embeddingService.generateEmbedding(content.slice(0, 2000));

    const doc = await KnowledgeBase.create({
      title: title || file.originalname,
      category: category || 'user-upload',
      content,
      summary: content.slice(0, 300),
      fileUrl: upload.url,
      fileType: file.mimetype,
      tags: tags || [],
      embedding: mainEmbedding,
      chunks: chunks.map((text, i) => ({
        text,
        embedding: chunkEmbeddings[i],
        chunkIndex: i,
      })),
      createdBy: userId,
    });

    return doc;
  }

  async getAll({ category, search, page = 1, limit = 20 }) {
    const filter = { status: 'active' };
    if (category) filter.category = category;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } },
      ];
    }
    const skip = (page - 1) * limit;
    const [docs, total] = await Promise.all([
      KnowledgeBase.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      KnowledgeBase.countDocuments(filter),
    ]);
    return { docs, total, page, limit };
  }

  async getById(id) {
    const doc = await KnowledgeBase.findById(id);
    if (!doc) throw new AppError('Document not found', 404);
    doc.views += 1;
    await doc.save();
    return doc;
  }

  async delete(userId, id, role) {
    const doc = await KnowledgeBase.findById(id);
    if (!doc) throw new AppError('Document not found', 404);
    if (role !== 'admin' && doc.createdBy?.toString() !== userId) {
      throw new AppError('Not authorized', 403);
    }
    doc.status = 'archived';
    await doc.save();
  }
  async addKnowledge(userId, {
    title,
    category,
    content,
    tags = [],
    fileUrl = null,
    fileType = null
}) {

    const chunks = embeddingService.chunkText(content);

    const chunkEmbeddings =
        await embeddingService.generateEmbeddings(chunks);

    const embedding =
        await embeddingService.generateEmbedding(
            content.slice(0, 2000)
        );

    return await KnowledgeBase.create({
        title,
        category,
        content,
        summary: content.slice(0, 300),
        fileUrl,
        fileType,
        tags,
        embedding,
        chunks: chunks.map((text, i) => ({
            text,
            embedding: chunkEmbeddings[i],
            chunkIndex: i
        })),
        createdBy: userId
    });
}

  async seedDefaults() {
    const count = await KnowledgeBase.countDocuments();
    if (count > 0) return;

    const defaults = [
      {
        title: 'Rice Cultivation Guide',
        category: 'crop-manual',
        content: 'Rice requires flooded fields during early growth. Optimal pH 5.5-6.5. Kharif season planting recommended with 25-30°C temperature. Use balanced NPK fertilizer.',
        tags: ['rice', 'kharif', 'irrigation'],
      },
      {
        title: 'Soil pH Management',
        category: 'soil-manual',
        content: 'Optimal soil pH for most crops is 6.0-7.0. Lime application raises pH. Sulfur lowers pH. Test soil every season.',
        tags: ['soil', 'ph', 'fertility'],
      },
      {
        title: 'Common Wheat Diseases',
        category: 'disease-library',
        content: 'Rust, powdery mildew, and leaf blight affect wheat. Fungicide application during humid conditions. Crop rotation prevents recurrence.',
        tags: ['wheat', 'disease', 'fungicide'],
      },
    ];

    for (const item of defaults) {
      const embedding = await embeddingService.generateEmbedding(item.content);
      await KnowledgeBase.create({ ...item, embedding, status: 'active' });
    }
  }
}

module.exports = new KnowledgeService();
