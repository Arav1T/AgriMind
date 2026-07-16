const analyticsService = require('../services/analyticsService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

exports.dashboard = asyncHandler(async (req, res) => {
  const data = await analyticsService.getDashboard(req.user.id, req.user.role);
  return ApiResponse.success(res, 'Dashboard analytics retrieved', data);
});

exports.farmHealth = asyncHandler(async (req, res) => {
  const health = await analyticsService.getFarmHealth(req.user.id, req.query.farmId);
  return ApiResponse.success(res, 'Farm health score calculated', health);
});

exports.activity = asyncHandler(async (req, res) => {
  const timeline = await analyticsService.getActivityTimeline(req.user.id);
  return ApiResponse.success(res, 'Activity timeline retrieved', timeline);
});
