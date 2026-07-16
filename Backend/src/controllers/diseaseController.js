const fs = require('fs');
const diseaseService = require('../services/diseaseService');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

exports.detect = asyncHandler(async (req, res) => {
  if (!req.file) {
    return ApiResponse.error(res, 'Crop image required', [], 400);
  }

  const buffer = fs.readFileSync(req.file.path);
  req.file.buffer = buffer;
  console.log(buffer,req.body.farmId,req.body.cropId,"diseaseServiec buffer")

  const report = await diseaseService.detect(req.user.id, req.file, { 
    cropName: req.body.cropName,
    farmId: req.body.farmId,
    cropId: req.body.cropId,
  });
  return ApiResponse.success(res, 'Disease detection complete', report, {}, 201);
});

exports.getReports = asyncHandler(async (req, res) => {
  const reports = await diseaseService.getReports(req.user.id);
  return ApiResponse.success(res, 'Disease reports retrieved', reports);
});

exports.getReport = asyncHandler(async (req, res) => {
  const report = await diseaseService.getReportById(req.user.id, req.params.id);
  if (!report) return ApiResponse.error(res, 'Report not found', [], 404);
  return ApiResponse.success(res, 'Disease report retrieved', report);
});
