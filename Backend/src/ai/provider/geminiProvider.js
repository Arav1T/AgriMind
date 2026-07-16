// // const { getModel, isGeminiAvailable } = require('../../config/gemini');
// const { getAiClient, isGeminiAvailable, config } = require('../../config/gemini');
// const logger = require('../../config/logger');

// class GeminiProvider {
//   async generateText(prompt, options = {}) {
//     if (!isGeminiAvailable()) {
//       return this.fallbackResponse(prompt);
//     }

//     try {
//       const model = getModel();
//       const result = await model.generateContent({
//         contents: [{ role: 'user', parts: [{ text: prompt }] }],
//         generationConfig: {
//           temperature: options.temperature ?? 0.4,
//           maxOutputTokens: options.maxTokens ?? 2048,
//         },
//       });
//       return result.response.text();
//     } catch (error) {
//       logger.error('Gemini generation failed', { error: error.message });
//       return this.fallbackResponse(prompt);
//     }
//   }

//   async generateJSON(prompt, options = {}) {
//     const jsonPrompt = `${prompt}\n\nRespond ONLY with valid JSON. No markdown fences.`;
//     const text = await this.generateText(jsonPrompt, options);
//     try {
//       const cleaned = text.replace(/```json\n?|\n?```/g, '').trim();
//       return JSON.parse(cleaned);
//     } catch {
//       return this.parseStructuredFallback(text);
//     }
//   }

//   async analyzeImage(imageBase64, mimeType, prompt) {
//     if (!isGeminiAvailable()) {
//       return {
//         summary: 'Image analysis requires GEMINI_API_KEY configuration.',
//         diseaseName: 'Unable to detect',
//         confidence: 0,
//         severity: 'unknown',
//       };
//     }

//     try {
//       const model = getModel();
//       const result = await model.generateContent([
//         prompt,
//         { inlineData: { data: imageBase64, mimeType } },
//       ]);
//       const text = result.response.text();
//       try {
//         const cleaned = text.replace(/```json\n?|\n?```/g, '').trim();
//         return JSON.parse(cleaned);
//       } catch {
//         return { summary: text, raw: text };
//       }
//     } catch (error) {
//       logger.error('Gemini vision failed', { error: error.message });
//       throw error;
//     }
//   }

//   fallbackResponse(prompt) {
//     if (prompt.toLowerCase().includes('crop')) {
//       return JSON.stringify({
//         summary: 'AI recommendations based on seasonal patterns and regional data.',
//         recommendations: [
//           {
//             cropName: 'Rice',
//             suitabilityScore: 88,
//             reasoning: 'Monsoon season with adequate rainfall supports rice cultivation.',
//             confidence: 0.85,
//             riskLevel: 'low',
//             nextAction: 'Prepare paddy fields and ensure irrigation channels.',
//           },
//           {
//             cropName: 'Wheat',
//             suitabilityScore: 72,
//             reasoning: 'Suitable for rabi season with moderate temperature requirements.',
//             confidence: 0.78,
//             riskLevel: 'medium',
//             nextAction: 'Test soil nitrogen levels before sowing.',
//           },
//         ],
//       });
//     }
//     return JSON.stringify({
//       summary: 'AgriMind AI assistant response (offline mode).',
//       detailedExplanation: 'Configure GEMINI_API_KEY for full AI capabilities.',
//       reasoning: 'Fallback response generated without LLM.',
//       confidence: 0.5,
//       warnings: ['AI service running in fallback mode'],
//       nextSteps: ['Set GEMINI_API_KEY in environment variables'],
//     });
//   }

//   parseStructuredFallback(text) {
//     return {
//       summary: text.slice(0, 200),
//       detailedExplanation: text,
//       reasoning: 'Parsed from unstructured AI response',
//       confidence: 0.6,
//       warnings: [],
//       nextSteps: [],
//     };
//   }
// }

// module.exports = new GeminiProvider();
const { getAiClient, isGeminiAvailable, config } = require('../../config/gemini');
const logger = require('../../config/logger');

class GeminiProvider {
  async generateText(prompt, options = {}) {
    if (!isGeminiAvailable()) {
      return this.fallbackResponse(prompt);
    }

    try {
      const ai = getAiClient();
      
      // Upgraded implementation for @google/genai SDK
      const response = await ai.models.generateContent({
        model: config.model || 'gemini-2.0-flash',
        contents: prompt,
        config: {
          temperature: options.temperature ?? 0.4,
          maxOutputTokens: options.maxTokens ?? 2048,
          // If option is explicitly json, tell the native engine to output raw JSON strings
          responseMimeType: options.isJson ? "application/json" : "text/plain"
        }
      });

      // Updated property syntax: the response is now a direct string parameter .text
      return response.text;
    } catch (error) {
      if (error.message?.includes('429') || error.message?.includes('Quota')) {
        logger.warn('Gemini free limits matched or restricted. Providing fallback structures.');
      } else {
        logger.error('Gemini generation failed', { error: error.message });
      }
      return this.fallbackResponse(prompt);
    }
  }

  async generateJSON(prompt, options = {}) {
    // Leverage the API native JSON parsing instead of manual text stripping
    const text = await this.generateText(prompt, { ...options, isJson: true });
    try {
      return JSON.parse(text.trim());
    } catch (e) {
      logger.error('JSON parsing of Gemini response failed, reverting to manual fallback', { text });
      return this.parseStructuredFallback(text);
    }
  }

  async analyzeImage(imageBase64, mimeType, prompt) {
    if (!isGeminiAvailable()) {
      return {
        summary: 'Image analysis requires GEMINI_API_KEY configuration.',
        diseaseName: 'Unable to detect',
        confidence: 0,
        severity: 'unknown',
      };
    }

    try {
      const ai = getAiClient();
      
      // Modern multimodal syntax for @google/genai SDK
      const response = await ai.models.generateContent({
        model: config.model || 'gemini-2.0-flash',
        contents: [
          prompt,
          {
            inlineData: {
              data: imageBase64,
              mimeType: mimeType
            }
          }
        ],
        config: {
          responseMimeType: "application/json"
        }
      });

      const text = response.text;
      try {
        return JSON.parse(text.trim());
      } catch {
        return { summary: text, raw: text };
      }
    } catch (error) {
      logger.error('Gemini vision failed', { error: error.message });
      throw error;
    }
  }

  fallbackResponse(prompt) {
    if (prompt.toLowerCase().includes('crop')) {
      return JSON.stringify({
        summary: 'AI recommendations based on seasonal patterns and regional data.',
        recommendations: [
          {
            cropName: 'Rice',
            suitabilityScore: 88,
            reasoning: 'Monsoon season with adequate rainfall supports rice cultivation.',
            confidence: 0.85,
            riskLevel: 'low',
            nextAction: 'Prepare paddy fields and ensure irrigation channels.',
          },
          {
            cropName: 'Wheat',
            suitabilityScore: 72,
            reasoning: 'Suitable for rabi season with moderate temperature requirements.',
            confidence: 0.78,
            riskLevel: 'medium',
            nextAction: 'Test soil nitrogen levels before sowing.',
          },
        ],
      });
    }
    return JSON.stringify({
      summary: 'AgriMind AI assistant response (offline mode).',
      detailedExplanation: 'Configure GEMINI_API_KEY for full AI capabilities.',
      reasoning: 'Fallback response generated without LLM.',
      confidence: 0.5,
      warnings: ['AI service running in fallback mode'],
      nextSteps: ['Set GEMINI_API_KEY in environment variables'],
    });
  }

  parseStructuredFallback(text) {
    return {
      summary: text.slice(0, 200),
      detailedExplanation: text,
      reasoning: 'Parsed from unstructured AI response',
      confidence: 0.6,
      warnings: [],
      nextSteps: [],
    };
  }
}

module.exports = new GeminiProvider();