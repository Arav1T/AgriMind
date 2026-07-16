const vectorSearchService = require('../ai/vectorSearch/vectorSearchService');
const geminiProvider = require('../ai/provider/geminiProvider');
const Product = require('../db/Admin/Product');

class SearchService {
  async globalSearch(query, { type = 'all' } = {}) {
    const results = { knowledge: [], schemes: [], products: [], crops: [] };

    if (type === 'all' || type === 'knowledge') {
      results.knowledge = await vectorSearchService.hybridSearch(query, 5);
    }
    if (type === 'all' || type === 'schemes') {
      results.schemes = await vectorSearchService.searchSchemes(query, 5);
    }
    if (type === 'all' || type === 'products') {
      results.products = await Product.find({
        $or: [
          { name: { $regex: query, $options: 'i' } },
          { description: { $regex: query, $options: 'i' } },
        ],
      }).limit(5);
    }

    return results;
  }

  async marketplaceInsights(productId) {
    const product = await Product.findById(productId);
    if (!product) return null;

    const prompt = `Analyze marketplace for product: ${JSON.stringify(product)}. Return JSON: { demand, priceTrend, bestSellingTime, expectedProfit, reasoning, confidence, recommendations (array) }`;
    return geminiProvider.generateJSON(prompt);
  }
}

module.exports = new SearchService();
