const schemeService = require('../services/schemeService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

exports.getAll = asyncHandler(async (req, res) => {
  const schemes = await schemeService.getAll(req.query);
  return ApiResponse.success(res, 'Schemes retrieved', schemes);
});

exports.getById = asyncHandler(async (req, res) => {
  const scheme = await schemeService.getById(req.params.id);
  return ApiResponse.success(res, 'Scheme retrieved', scheme);
});

exports.create = asyncHandler(async (req, res) => {
  const scheme = await schemeService.create(req.body, req.user.id);
  return ApiResponse.success(res, 'Scheme created', scheme, {}, 201);
});

exports.update = asyncHandler(async (req, res) => {
  const scheme = await schemeService.update(req.params.id, req.body);
  return ApiResponse.success(res, 'Scheme updated', scheme);
});

exports.delete = asyncHandler(async (req, res) => {
  await schemeService.delete(req.params.id);
  return ApiResponse.success(res, 'Scheme removed');
});

exports.recommend = asyncHandler(async (req, res) => {
  const recommendations = await schemeService.recommend(req.body);
  return ApiResponse.success(res, 'Scheme recommendations generated', recommendations);
});
