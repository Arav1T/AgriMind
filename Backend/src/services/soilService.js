const fs = require('fs');
const SoilReport = require('../models/SoilReport');
const geminiProvider = require('../ai/provider/geminiProvider');
const { buildSoilAnalysisPrompt } = require('../ai/prompts/promptBuilder');
const documentService = require('./documentService');
const storageService = require('./storageService');
const notificationService = require('./notificationService');
const knowledgeService = require('./knowledgeService');
  //  const fs = require("fs");
const path = require("path");

class SoilService {
  async analyzeReport(userId, file, { farmId, manualData }) {
    console.log(manualData,file, "manualData")
    console.log("Before upload:", file.path, fs.existsSync(file.path));
    const upload = await storageService.uploadFile(file);
    console.log("After upload:", file.path, fs.existsSync(file.path));
    console.log("Before extractText:", file);
 

console.log("Files before extract:");
console.log(fs.readdirSync(path.dirname(file.path)));

// const rawText = await documentService.extractText(file);
    const rawText = await documentService.extractText(file);

    const report = await SoilReport.create({
      userId,
      farmId,
      fileUrl: upload.url,
      fileName: file.originalname,
      fileType: file.mimetype,
      rawText,
      status: 'pending',
      createdBy: userId,
    });

    const prompt = buildSoilAnalysisPrompt(manualData || {}, rawText);
    const analysis = await geminiProvider.generateJSON(prompt);

    report.analysis = analysis;
    report.status = 'analyzed';
    await report.save();
    await knowledgeService.upload(userId, file, {
    title: `Soil Report - ${file.originalname}`,
    category: 'soil-report',
    tags: ['soil', 'analysis']
});
    await notificationService.create(userId, {
      type: 'ai',
      title: 'Soil Analysis Complete',
      message: analysis.summary || 'Your soil report has been analyzed.',
      data: { reportId: report._id },
    });

    if (file.path && fs.existsSync(file.path)) {
  await fs.promises.unlink(file.path);
}
    return report;
  }

  async getReports(userId) {
    return SoilReport.find({ userId }).sort({ createdAt: -1 });
  }

  async getReportById(userId, reportId) {
    return SoilReport.findOne({ _id: reportId, userId });
  }
}

module.exports = new SoilService();
