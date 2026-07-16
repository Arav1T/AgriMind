const mongoose = require('mongoose');

const ChatMemorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true, index: true },
    sessionId: { type: String, required: true, index: true },
    prompt: String,
    context: mongoose.Schema.Types.Mixed,
    retrievedDocuments: [mongoose.Schema.Types.Mixed],
    response: mongoose.Schema.Types.Mixed,
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ChatMemory', ChatMemorySchema);
