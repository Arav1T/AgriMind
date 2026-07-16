const knowledgeService = require('../services/knowledgeService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

exports.upload = asyncHandler(async (req, res) => {
  if (!req.file) return ApiResponse.error(res, 'Document file required', [], 400);
  const doc = await knowledgeService.upload(req.user.id, req.file, req.body);
  return ApiResponse.success(res, 'Document uploaded', doc, {}, 201);
});

exports.getAll = asyncHandler(async (req, res) => {
  const result = await knowledgeService.getAll(req.query);
  return ApiResponse.success(res, 'Knowledge base retrieved', result.docs, { total: result.total, page: result.page });
});

exports.getById = asyncHandler(async (req, res) => {
  const doc = await knowledgeService.getById(req.params.id);
  return ApiResponse.success(res, 'Document retrieved', doc);
});

exports.delete = asyncHandler(async (req, res) => {
  await knowledgeService.delete(req.user.id, req.params.id, req.user.role);
  return ApiResponse.success(res, 'Document archived');
});
