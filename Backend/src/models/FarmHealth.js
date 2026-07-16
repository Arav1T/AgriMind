const mongoose = require('mongoose');

const FarmHealthSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true, index: true },
    farmId: { type: mongoose.Schema.Types.ObjectId, ref: 'farms' },
    overallScore: { type: Number, min: 0, max: 100 },
    factors: {
      soilQuality: Number,
      cropHealth: Number,
      weatherRisk: Number,
      diseaseRisk: Number,
      waterAvailability: Number,
      marketOpportunity: Number,
    },
    insights: [String],
    recommendations: [String],
    reasoning: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('FarmHealth', FarmHealthSchema);
