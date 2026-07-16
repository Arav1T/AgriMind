const GovernmentScheme = require('../models/GovernmentScheme');
const embeddingService = require('../ai/embeddings/embeddingService');
const geminiProvider = require('../ai/provider/geminiProvider');
const { buildSchemePrompt } = require('../ai/prompts/promptBuilder');
const AppError = require('../utils/AppError');

class SchemeService {
  async getAll({ state, search }) {
    const filter = { status: 'active' };
    if (state) filter.state = state;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }
    return GovernmentScheme.find(filter).sort({ createdAt: -1 });
  }

  async getById(id) {
    const scheme = await GovernmentScheme.findById(id);
    if (!scheme) throw new AppError('Scheme not found', 404);
    return scheme;
  }

  async create(data, userId) {
    const text = `${data.title} ${data.description} ${(data.eligibility || []).join(' ')}`;
    const embedding = await embeddingService.generateEmbedding(text);
    return GovernmentScheme.create({ ...data, embedding, createdBy: userId });
  }

  async update(id, data) {
    const scheme = await GovernmentScheme.findByIdAndUpdate(id, data, { new: true });
    if (!scheme) throw new AppError('Scheme not found', 404);
    if (data.description || data.title) {
      const text = `${scheme.title} ${scheme.description}`;
      scheme.embedding = await embeddingService.generateEmbedding(text);
      await scheme.save();
    }
    return scheme;
  }

  async delete(id) {
    await GovernmentScheme.findByIdAndUpdate(id, { status: 'expired' });
  }

  async recommend(userProfile) {
    const schemes = await this.getAll({});
    const prompt = buildSchemePrompt(userProfile, schemes.map((s) => ({
      id: s._id,
      title: s.title,
      eligibility: s.eligibility,
      benefits: s.benefits,
      state: s.state,
    })));
    return geminiProvider.generateJSON(prompt);
  }

  async seedDefaults() {
    const count = await GovernmentScheme.countDocuments();
    if (count > 0) return;

    const defaults = [
      {
        title: 'PM-KISAN',
        state: 'All India',
        description: 'Income support of Rs. 6000 per year to eligible farmer families',
        eligibility: ['Small and marginal farmers', 'Valid land records'],
        benefits: ['Rs. 2000 every 4 months', 'Direct bank transfer'],
        officialLink: 'https://pmkisan.gov.in',
        category: 'income-support',
        tags: ['subsidy', 'income'],
      },
      {
        title: 'Soil Health Card Scheme',
        state: 'All India',
        description: 'Free soil testing and customized fertilizer recommendations',
        eligibility: ['All farmers'],
        benefits: ['Free soil testing', 'Nutrient recommendations'],
        officialLink: 'https://soilhealth.dac.gov.in',
        category: 'soil',
        tags: ['soil', 'testing'],
      },
    ];

    for (const item of defaults) {
      const text = `${item.title} ${item.description}`;
      const embedding = await embeddingService.generateEmbedding(text);
      await GovernmentScheme.create({ ...item, embedding, status: 'active' });
    }
  }
}

module.exports = new SchemeService();
