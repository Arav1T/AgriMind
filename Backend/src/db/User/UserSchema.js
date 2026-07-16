const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    phone: { type: String, default: '' },
    role: {
      type: String,
      enum: ['farmer', 'buyer', 'admin'],
      default: 'farmer',
    },
    location: {
      latitude: Number,
      longitude: Number,
      country: String,
      state: String,
      district: String,
      village: String,
    },
    preferences: {
      theme: { type: String, enum: ['light', 'dark', 'system'], default: 'system' },
      language: { type: String, default: 'en' },
      notifications: {
        email: { type: Boolean, default: true },
        weather: { type: Boolean, default: true },
        ai: { type: Boolean, default: true },
        marketplace: { type: Boolean, default: true },
      },
    },
    refreshTokens: [{ token: String, expiresAt: Date }],
    status: { type: String, enum: ['active', 'inactive', 'suspended'], default: 'active' },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'users' },
  },
  { timestamps: true }
);

UserSchema.index({ email: 1 });
UserSchema.index({ role: 1 });

module.exports = mongoose.model('users', UserSchema);
