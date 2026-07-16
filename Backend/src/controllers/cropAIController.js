const cropRecommendationService = require('../services/cropRecommendationService');
const yieldService = require('../services/yieldService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

exports.recommend = asyncHandler(async (req, res) => {
  const result = await cropRecommendationService.generate(req.user.id, req.body);
  return ApiResponse.success(res, 'Crop recommendations generated', result);
});

exports.history = asyncHandler(async (req, res) => {
  const history = await cropRecommendationService.getHistory(req.user.id);
  return ApiResponse.success(res, 'Recommendation history', history);
});

exports.predictYield = asyncHandler(async (req, res) => {
  const prediction = await yieldService.predict(req.body);
  return ApiResponse.success(res, 'Yield prediction generated', prediction);
});
