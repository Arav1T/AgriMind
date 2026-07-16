const mongoose = require('mongoose');

const CropRecommendationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true, index: true },
    farmId: { type: mongoose.Schema.Types.ObjectId, ref: 'farms' },
    recommendations: [
      {
        cropName: String,
        suitabilityScore: Number,
        expectedYield: String,
        profitabilityScore: Number,
        waterRequirement: String,
        growingDuration: String,
        reasoning: String,
        factors: mongoose.Schema.Types.Mixed,
        riskLevel: String,
        nextAction: String,
        confidence: Number,
      },
    ],
    context: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true }
);

module.exports = mongoose.model('CropRecommendation', CropRecommendationSchema);
