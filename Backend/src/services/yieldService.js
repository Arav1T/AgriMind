const geminiProvider = require('../ai/provider/geminiProvider');
const { buildYieldPrompt } = require('../ai/prompts/promptBuilder');

class YieldService {
  async predict(context) {
    const prompt = buildYieldPrompt(context);
    return geminiProvider.generateJSON(prompt);
  }
}

module.exports = new YieldService();
