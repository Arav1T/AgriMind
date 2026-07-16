// const { GoogleGenerativeAI } = require('@google/generative-ai');
// const config = require('./index');
// const logger = require('./logger');

// let genAI = null;

// if (config.gemini.apiKey) {
//   genAI = new GoogleGenerativeAI(config.gemini.apiKey);
// } else {
//   logger.warn('GEMINI_API_KEY not set — AI features will use structured fallbacks');
// }

// const getModel = () => {
//   if (!genAI) return null;
//   return genAI.getGenerativeModel({ model: config.gemini.model });
// };

// const isGeminiAvailable = () => Boolean(genAI);

// module.exports = { genAI, getModel, isGeminiAvailable, config: config.gemini };
const { GoogleGenAI } = require('@google/genai');
const config = require('./index');
const logger = require('./logger');

let aiInstance = null;

// Clean up any potential white spaces or quotes around the AQ. key
const cleanedKey = config.gemini.apiKey?.trim().replace(/['"]/g, '');

if (cleanedKey) {
  // Initialize via the upgraded constructor that natively expects AQ. formats
  aiInstance = new GoogleGenAI({ apiKey: cleanedKey });
} else {
  logger.warn('GEMINI_API_KEY not set — AI features will use structured fallbacks');
}

const getAiClient = () => aiInstance;
const isGeminiAvailable = () => Boolean(aiInstance);

module.exports = { getAiClient, isGeminiAvailable, config: config.gemini };