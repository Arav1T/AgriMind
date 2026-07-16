const mongoose = require('mongoose');

const ChatSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true, index: true },
    title: { type: String, default: 'New Conversation' },
    farmId: { type: mongoose.Schema.Types.ObjectId, ref: 'farms' },
    messages: [
      {
        role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
        content: String,
        structured: mongoose.Schema.Types.Mixed,
        sources: [String],
        timestamp: { type: Date, default: Date.now },
      },
    ],
    status: { type: String, enum: ['active', 'archived'], default: 'active' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Chat', ChatSchema);
