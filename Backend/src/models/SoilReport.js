const mongoose = require('mongoose');

const SoilReportSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true, index: true },
    farmId: { type: mongoose.Schema.Types.ObjectId, ref: 'farms' },
    fileUrl: String,
    fileName: String,
    fileType: String,
    rawText: String,
    analysis: {
      ph: Number,
      nitrogen: Number,
      phosphorus: Number,
      potassium: Number,
      organicCarbon: Number,
      moisture: Number,
      status: String,
      healthScore: Number,
      summary: String,
      recommendations: [String],
      reasoning: String,
      confidence: Number,
      riskLevel: String,
      nextAction: String,
    },
    status: { type: String, enum: ['pending', 'analyzed', 'failed'], default: 'pending' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'users' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SoilReport', SoilReportSchema);
