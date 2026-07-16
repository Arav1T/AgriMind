const User = require('../db/User/UserSchema');
const Farm = require('../db/User/FarmSchema');
const Crop = require('../db/User/CropSchema');
const Product = require('../db/Admin/Product');
const Booking = require('../db/User/MyBookings');
const SoilReport = require('../models/SoilReport');
const DiseaseReport = require('../models/DiseaseReport');
const Chat = require('../models/Chat');
const CropRecommendation = require('../models/CropRecommendation');
const ActivityLog = require('../models/ActivityLog');
const FarmHealth = require('../models/FarmHealth');
const geminiProvider = require('../ai/provider/geminiProvider');

class AnalyticsService {
  async getDashboard(userId, role) {
    const [
      userCount,
      farmCount,
      productCount,
      orderCount,
      soilCount,
      diseaseCount,
      chatCount,
      recommendationCount,
    ] = await Promise.all([
      role === 'admin' ? User.countDocuments() : 1,
      role === 'admin' ? Farm.countDocuments() : Farm.countDocuments({ userId }),
      Product.countDocuments(),
      role === 'admin' ? Booking.countDocuments() : Booking.countDocuments({ userId }),
      SoilReport.countDocuments(role === 'admin' ? {} : { userId }),
      DiseaseReport.countDocuments(role === 'admin' ? {} : { userId }),
      Chat.countDocuments(role === 'admin' ? {} : { userId }),
      CropRecommendation.countDocuments(role === 'admin' ? {} : { userId }),
    ]);

    const recentOrders = role === 'admin'
      ? await Booking.find().sort({ OrderdDate: -1 }).limit(5)
      : await Booking.find({ userId }).sort({ OrderdDate: -1 }).limit(5);

    const recentUsers = role === 'admin' ? await User.find().sort({ createdAt: -1 }).limit(5).select('-password') : [];

    const cropDistribution = await Crop.aggregate([
      ...(role !== 'admin' ? [{ $match: { userId } }] : []),
      { $group: { _id: '$name', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]);

    return {
      stats: {
        users: userCount,
        farms: farmCount,
        products: productCount,
        orders: orderCount,
        soilReports: soilCount,
        diseaseReports: diseaseCount,
        aiChats: chatCount,
        aiRecommendations: recommendationCount,
      },
      cropDistribution,
      recentOrders,
      recentUsers,
      aiUsage: { chats: chatCount, recommendations: recommendationCount },
    };
  }

  async getFarmHealth(userId, farmId) {
    const [soilReports, diseaseReports, crops, farms] = await Promise.all([
      SoilReport.find({ userId, ...(farmId && { farmId }) }).sort({ createdAt: -1 }).limit(3),
      DiseaseReport.find({ userId, ...(farmId && { farmId }) }).sort({ createdAt: -1 }).limit(3),
      Crop.find({ userId }),
      Farm.find({ userId }),
    ]);

    const latestSoil = soilReports[0]?.analysis;
    const factors = {
      soilQuality: latestSoil?.healthScore || 70,
      cropHealth: diseaseReports.length ? Math.max(30, 100 - diseaseReports.length * 15) : 85,
      weatherRisk: 75,
      diseaseRisk: diseaseReports.length ? Math.min(90, 30 + diseaseReports.length * 20) : 20,
      waterAvailability: 70,
      marketOpportunity: 80,
    };

    const overallScore = Math.round(
      Object.values(factors).reduce((a, b) => a + b, 0) / Object.keys(factors).length
    );

    const prompt = `Generate farm health insights. Score: ${overallScore}, Factors: ${JSON.stringify(factors)}, Crops: ${crops.map((c) => c.name).join(', ')}. Return JSON: { insights (array), recommendations (array), reasoning }`;
    const ai = await geminiProvider.generateJSON(prompt);

    const health = await FarmHealth.create({
      userId,
      farmId,
      overallScore,
      factors,
      insights: ai.insights || [],
      recommendations: ai.recommendations || [],
      reasoning: ai.reasoning,
    });

    return health;
  }

  async getActivityTimeline(userId, limit = 20) {
    return ActivityLog.find({ userId }).sort({ createdAt: -1 }).limit(limit);
  }
}

module.exports = new AnalyticsService();
