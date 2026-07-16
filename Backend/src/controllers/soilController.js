const soilService = require('../services/soilService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

exports.analyze = asyncHandler(async (req, res) => {
  if (!req.file) {
    return ApiResponse.error(res, 'Soil report file required', [], 400);
  }
  console.log(req.body.manualData,"req.body.manualData")
  const report = await soilService.analyzeReport(req.user.id, req.file, {
    farmId: req.body.farmId,
    manualData: req.body.manualData ? JSON.parse(req.body.manualData) : undefined,
  });
  return ApiResponse.success(res, 'Soil analysis complete', report, {}, 201);
});

exports.getReports = asyncHandler(async (req, res) => {
  const reports = await soilService.getReports(req.user.id);
  return ApiResponse.success(res, 'Soil reports retrieved', reports);
});

exports.getReport = asyncHandler(async (req, res) => {
  const report = await soilService.getReportById(req.user.id, req.params.id);
  if (!report) return ApiResponse.error(res, 'Report not found', [], 404);
  return ApiResponse.success(res, 'Soil report retrieved', report);
});
