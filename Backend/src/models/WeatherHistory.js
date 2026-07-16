const mongoose = require('mongoose');

const WeatherHistorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'users', index: true },
    location: {
      latitude: Number,
      longitude: Number,
      city: String,
      state: String,
      country: String,
    },
    current: mongoose.Schema.Types.Mixed,
    forecast: [mongoose.Schema.Types.Mixed],
    alerts: [mongoose.Schema.Types.Mixed],
    aiInsights: mongoose.Schema.Types.Mixed,
  },
  { timestamps: true }
);

module.exports = mongoose.model('WeatherHistory', WeatherHistorySchema);
