const fs = require('fs');
const path = require('path');
const CropRecommendation = require('../models/CropRecommendation');
const geminiProvider = require('../ai/provider/geminiProvider');
const { buildCropRecommendationPrompt } = require('../ai/prompts/promptBuilder');
const weatherService = require('./weatherService');

class CropRecommendationService {
  async generate(userId, { farmId, location, soil, season }) {
    console.log(location,"croprecommedationlacation")
    let weather = {};
    if (location?.latitude && location?.longitude) {
      weather = await weatherService.fetchWeather(location.latitude, location.longitude);
    }

    const cropsDataPath = path.join(__dirname, '../db/crops.json');
    const cropsReference = JSON.parse(fs.readFileSync(cropsDataPath, 'utf-8'));
    console.log(cropsReference,cropsDataPath,"crop cropsReference cropDataPath")
    const prompt = buildCropRecommendationPrompt({
      location,
      weather: weather.current,
      soil,
      season: season || weather.season,
      crops: cropsReference.slice(0, 10).map((c) => c.name),
    });
    console.log(prompt,"prompt")
    const result = await geminiProvider.generateJSON(prompt);
    console.log(result,"result of crop recommendations")
    const recommendations = result.recommendations || [];
    console.log(recommendations,"recommendations")
    const saved = await CropRecommendation.create({
      userId,
      farmId,
      recommendations,
      context: { location, weather: weather.current, season: season || weather.season, soil },
    });

    return { recommendations, id: saved._id, context: saved.context, reasoning: 'Based on season, weather, location, and soil data' };
  }

  async getHistory(userId) {
    return CropRecommendation.find({ userId }).sort({ createdAt: -1 }).limit(20);
  }
}

module.exports = new CropRecommendationService();
