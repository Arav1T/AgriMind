const { v2: cloudinary } = require('cloudinary');
const config = require('./index');
const logger = require('./logger');

const isCloudinaryConfigured = Boolean(
  config.cloudinary.cloudName &&
  config.cloudinary.apiKey &&
  config.cloudinary.apiSecret
);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: config.cloudinary.cloudName,
    api_key: config.cloudinary.apiKey,
    api_secret: config.cloudinary.apiSecret,
  });
} else {
  logger.warn('Cloudinary not configured — using local file storage fallback');
}

module.exports = { cloudinary, isCloudinaryConfigured };
