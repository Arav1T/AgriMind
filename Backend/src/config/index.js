require('dotenv').config();

module.exports = {
  port: process.env.PORT || 7000,
  mongoUri: process.env.MONGO_DB || process.env.MONGO_URI,
  jwt: {
    accessSecret: process.env.JWT_SECRET || 'agrimind-access-secret-change-me',
    refreshSecret: process.env.REFRESH_TOKEN_SECRET || 'agrimind-refresh-secret-change-me',
    accessExpiry: process.env.JWT_ACCESS_EXPIRY || '15m',
    refreshExpiry: process.env.JWT_REFRESH_EXPIRY || '7d',
  },
  gemini: {
    apiKey: process.env.GEMINI_API_KEY,
    model: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
    embeddingModel: process.env.GEMINI_EMBEDDING_MODEL || 'text-embedding-004',
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  },
  weather: {
    apiKey: process.env.WEATHER_API_KEY || process.env.OPENWEATHER_API_KEY,
  },
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760', 10),
  },
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
};
