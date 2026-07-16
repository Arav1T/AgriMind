const mongoose = require('mongoose');

const KnowledgeBaseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    category: {
      type: String,
      enum: [
        'crop-manual',
        'soil-manual',
        'disease-library',
        'government',
        'research',
        'weather',
        'marketplace',
        'user-upload',
        'faq',
        "soil-report",
        "disease-report"
      ],
      default: 'crop-manual',
    },
    content: { type: String, required: true },
    summary: String,
    fileUrl: String,
    fileType: String,
    tags: [String],
    embedding: [Number],
    chunks: [
      {
        text: String,
        embedding: [Number],
        chunkIndex: Number,
      },
    ],
    status: { type: String, enum: ['active', 'draft', 'archived'], default: 'active' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'users' },
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

KnowledgeBaseSchema.index({ title: 'text', content: 'text', tags: 'text' });

module.exports = mongoose.model('KnowledgeBase', KnowledgeBaseSchema);
