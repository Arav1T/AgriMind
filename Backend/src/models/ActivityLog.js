const mongoose = require('mongoose');

const ActivityLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'users', index: true },
    action: { type: String, required: true },
    module: { type: String, default: 'system' },
    method: String,
    path: String,
    ip: String,
    metadata: mongoose.Schema.Types.Mixed,
    status: { type: String, default: 'success' },
  },
  { timestamps: true }
);

ActivityLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('ActivityLog', ActivityLogSchema);
