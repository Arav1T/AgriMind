const fs = require('fs');
const DiseaseReport = require('../models/DiseaseReport');
const geminiProvider = require('../ai/provider/geminiProvider');
const { buildDiseasePrompt } = require('../ai/prompts/promptBuilder');
const storageService = require('./storageService');
const vectorSearchService = require('../ai/vectorSearch/vectorSearchService');
const notificationService = require('./notificationService');
const knowledgeService = require('./knowledgeService');

class DiseaseService {
  async detect(userId, file, { cropName, farmId, cropId }) {
    console.log(userId,file, cropName,farmId, cropId,"diseaseService")
    const upload = await storageService.uploadFile(file);
    const buffer = fs.readFileSync(file.path || file.buffer);
    const base64 = buffer.toString('base64');
    const mimeType = file.mimetype || 'image/jpeg';

    const prompt = buildDiseasePrompt(cropName);
    const detection = await geminiProvider.analyzeImage(base64, mimeType, prompt);

    const kbContext = await vectorSearchService.hybridSearch(
      `${cropName} ${detection.diseaseName || 'plant disease'} treatment`,
      3
    );

    const report = await DiseaseReport.create({
      userId,
      farmId,
      cropId,
      imageUrl: upload.url,
      cropName,
      detection: {
        diseaseName: detection.diseaseName,
        confidence: detection.confidence,
        severity: detection.severity,
        affectedArea: detection.affectedArea,
        symptoms: detection.symptoms,
        cause: detection.cause,
        spreadRisk: detection.spreadRisk,
        recoveryChance: detection.recoveryChance,
      },
      treatment: detection.treatment || {},
      prevention: detection.prevention || [],
      aiExplanation: {
        summary: detection.summary,
        detailedExplanation: detection.detailedExplanation || detection.summary,
        reasoning: detection.reasoning || `Knowledge base references: ${kbContext.map((k) => k.title).join(', ')}`,
        confidence: detection.confidence,
        warnings: detection.warnings || [],
        nextSteps: detection.nextSteps || [],
      },
      status: 'analyzed',
      createdBy: userId,
    });
await knowledgeService.addKnowledge(userId, {
    title: `${cropName} - ${detection.diseaseName}`,
    category: 'disease-report',

    content: `
Crop: ${cropName}

Disease: ${detection.diseaseName}

Severity: ${(detection.severity || "medium").toLowerCase()}

Summary:
${detection.summary}

Detailed Explanation:
${detection.detailedExplanation}

Symptoms:
${(detection.symptoms || []).join(", ")}

Cause:
${detection.cause}

Treatment:
${JSON.stringify(detection.treatment, null, 2)}

Prevention:
${(detection.prevention || []).join(", ")}

Warnings:
${(detection.warnings || []).join(", ")}
`,

    tags: [
        cropName,
        detection.diseaseName,
        "disease"
    ],

    fileUrl: upload.url,
    fileType: file.mimetype
});
    await notificationService.create(userId, {
      type: 'ai',
      title: 'Disease Detection Complete',
      message: `Detected: ${detection.diseaseName || 'Analysis complete'}`,
      data: { reportId: report._id },
    });

    return report;
  }

  async getReports(userId) {
    return DiseaseReport.find({ userId }).sort({ createdAt: -1 });
  }

  async getReportById(userId, reportId) {
    return DiseaseReport.findOne({ _id: reportId, userId });
  }
}

module.exports = new DiseaseService();
