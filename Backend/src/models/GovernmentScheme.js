const mongoose = require('mongoose');

const GovernmentSchemeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    state: String,
    country: { type: String, default: 'India' },
    description: String,
    eligibility: [String],
    benefits: [String],
    documents: [String],
    deadline: Date,
    officialLink: String,
    category: String,
    tags: [String],
    embedding: [Number],
    status: { type: String, enum: ['active', 'expired', 'draft'], default: 'active' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'users' },
  },
  { timestamps: true }
);

GovernmentSchemeSchema.index({ title: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('GovernmentScheme', GovernmentSchemeSchema);
