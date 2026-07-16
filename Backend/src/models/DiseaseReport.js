const mongoose = require('mongoose');

const DiseaseReportSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true, index: true },
    farmId: { type: mongoose.Schema.Types.ObjectId, ref: 'farms' },
    cropId: { type: mongoose.Schema.Types.ObjectId, ref: 'crops' },
    imageUrl: { type: String, required: true },
    cropName: String,
    detection: {
      diseaseName: String,
      confidence: Number,
      severity: { type: String, enum: ['low', 'medium', 'high', 'critical'] },
      affectedArea: String,
      symptoms: [String],
      cause: String,
      spreadRisk: String,
      recoveryChance: Number,
    },
    treatment: {
      chemical: [String],
      organic: [String],
      homeRemedies: [String],
      products: [String],
      dosage: String,
      applicationMethod: String,
      safetyPrecautions: [String],
    },
    prevention: [String],
    aiExplanation: {
      summary: String,
      detailedExplanation: String,
      reasoning: String,
      confidence: Number,
      warnings: [String],
      nextSteps: [String],
    },
    timeline: {
      expectedRecovery: String,
      nextInspection: Date,
    },
    status: { type: String, enum: ['pending', 'analyzed', 'failed'], default: 'pending' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'users' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('DiseaseReport', DiseaseReportSchema);
