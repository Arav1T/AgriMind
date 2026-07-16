const searchService = require('../services/searchService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

exports.globalSearch = asyncHandler(async (req, res) => {
  const { q, type } = req.query;
  if (!q) return ApiResponse.error(res, 'Search query required', [], 400);
  const results = await searchService.globalSearch(q, { type });
  return ApiResponse.success(res, 'Search results', results);
});

exports.marketplaceInsights = asyncHandler(async (req, res) => {
  const insights = await searchService.marketplaceInsights(req.params.id);
  return ApiResponse.success(res, 'Marketplace insights generated', insights);
});
