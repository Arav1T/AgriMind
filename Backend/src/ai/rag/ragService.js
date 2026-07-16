// const { ChatGoogleGenerativeAI } = require('@langchain/google-genai');
// const { HumanMessage, SystemMessage } = require('@langchain/core/messages');
// const config = require('../../config');
// const geminiProvider = require('../provider/geminiProvider');
// const vectorSearchService = require('../vectorSearch/vectorSearchService');
// const { buildChatPrompt, SYSTEM_PROMPT } = require('../prompts/promptBuilder');
// const logger = require('../../config/logger');

// class RAGService {
//   async retrieveContext(query, sources = ['knowledge', 'schemes']) {
//     const contexts = [];

//     if (sources.includes('knowledge')) {
//       const docs = await vectorSearchService.hybridSearch(query, 5);
//       docs.forEach((doc) => {
//         contexts.push(`[${doc.category || 'Knowledge'}] ${doc.title}: ${doc.content || doc.summary}`);
//       });
//     }

//     if (sources.includes('schemes')) {
//       const schemes = await vectorSearchService.searchSchemes(query, 3);
//       schemes.forEach((s) => {
//         contexts.push(`[Scheme] ${s.title}: ${s.description} — Benefits: ${(s.benefits || []).join(', ')}`);
//       });
//     }

//     return contexts.join('\n\n');
//   }

//   async query({ question, userContext, history, sources }) {
//     const context = await this.retrieveContext(question, sources);

//     if (config.gemini.apiKey) {
//       try {
//         const llm = new ChatGoogleGenerativeAI({
//           apiKey: config.gemini.apiKey,
//           model: config.gemini.model,
//           temperature: 0.4,
//         });

//         const prompt = buildChatPrompt({ context, userContext, history, question });
//         const response = await llm.invoke([
//           new SystemMessage(SYSTEM_PROMPT),
//           new HumanMessage(prompt),
//         ]);

//         try {
//           const cleaned = response.content.replace(/```json\n?|\n?```/g, '').trim();
//           return { ...JSON.parse(cleaned), sources: context.split('\n\n').slice(0, 5) };
//         } catch {
//           return {
//             summary: response.content.slice(0, 200),
//             detailedExplanation: response.content,
//             reasoning: 'Generated via LangChain + Gemini RAG pipeline',
//             confidence: 0.8,
//             sources: context.split('\n\n').slice(0, 5),
//             nextSteps: [],
//             warnings: [],
//             recommendations: [],
//           };
//         }
//       } catch (error) {
//         logger.warn('LangChain RAG failed, falling back', { error: error.message });
//       }
//     }

//     const fallbackText = await geminiProvider.generateText(
//       buildChatPrompt({ context, userContext, history, question })
//     );
//     try {
//       return { ...JSON.parse(fallbackText.replace(/```json\n?|\n?```/g, '').trim()), sources: context.split('\n\n').slice(0, 5) };
//     } catch {
//       return {
//         summary: fallbackText.slice(0, 200),
//         detailedExplanation: fallbackText,
//         reasoning: 'RAG pipeline with retrieved context',
//         confidence: 0.7,
//         sources: context.split('\n\n').slice(0, 5),
//         nextSteps: [],
//         warnings: [],
//         recommendations: [],
//       };
//     }
//   }
// }

// module.exports = new RAGService();
// const config = require('../../config');
// const geminiProvider = require('../provider/geminiProvider');
// const vectorSearchService = require('../vectorSearch/vectorSearchService');
// const { buildChatPrompt } = require('../prompts/promptBuilder');
// const logger = require('../../config/logger');

// class RAGService {
//   async retrieveContext(query, sources = ['knowledge', 'schemes']) {
//     const contexts = [];

//     try {
//       if (sources.includes('knowledge')) {
//         const docs = await vectorSearchService.hybridSearch(query, 5);
//         docs.forEach((doc) => {
//           contexts.push(`[${doc.category || 'Knowledge'}] ${doc.title}: ${doc.content || doc.summary}`);
//         });
//       }

//       if (sources.includes('schemes')) {
//         const schemes = await vectorSearchService.searchSchemes(query, 3);
//         schemes.forEach((s) => {
//           contexts.push(`[Scheme] ${s.title}: ${s.description} — Benefits: ${(s.benefits || []).join(', ')}`);
//         });
//       }
//     } catch (err) {
//       logger.error('Context retrieval failed', { error: err.message });
//     }

//     return contexts.join('\n\n');
//   }

//   async query({ question, userContext, history, sources }) {
//     const context = await this.retrieveContext(question, sources);
//     const prompt = buildChatPrompt({ context, userContext, history, question });

//     // Ensure we slice up to 5 valid sources array entries for UI response 
//     const attachedSources = context.trim() ? context.split('\n\n').slice(0, 5) : [];

//     if (geminiProvider.isGeminiAvailable()) {
//       try {
//         // Core Execution: Use upgraded provider which natively handles the new AQ. key
//         const structuredInsight = await geminiProvider.generateJSON(prompt);
        
//         return {
//           ...structuredInsight,
//           sources: attachedSources
//         };
//       } catch (error) {
//         logger.warn('Modernized Gemini RAG execution dropped, falling back to structural default', { error: error.message });
//       }
//     }

//     // Secondary Application Fallback Flow
//     const fallbackText = await geminiProvider.generateText(prompt);
//     try {
//       return { 
//         ...JSON.parse(fallbackText.trim()), 
//         sources: attachedSources 
//       };
//     } catch {
//       return {
//         summary: fallbackText.slice(0, 200),
//         detailedExplanation: fallbackText,
//         reasoning: 'RAG pipeline with retrieved context (Offline Fallback Profile)',
//         confidence: 0.6,
//         sources: attachedSources,
//         nextSteps: [],
//         warnings: ['AI operating in fallback token mapping mode'],
//         recommendations: [],
//       };
//     }
//   }
// }

// module.exports = new RAGService();

const geminiProvider = require('../provider/geminiProvider');
const vectorSearchService = require('../vectorSearch/vectorSearchService');
const { buildChatPrompt } = require('../prompts/promptBuilder');
const logger = require('../../config/logger');

class RAGService {
  async retrieveContext(query, sources = ['knowledge', 'schemes']) {
    const contexts = [];

    try {
      if (sources.includes('knowledge')) {
        const docs = await vectorSearchService.hybridSearch(query, 5);
        console.log(docs,"ragService")
        docs.forEach((doc) => {
          contexts.push(
            `[${doc.category || 'Knowledge'}] ${doc.title}: ${
              doc.content || doc.summary
            }`
          );
        });
      }

      if (sources.includes('schemes')) {
        const schemes = await vectorSearchService.searchSchemes(query, 3);

        schemes.forEach((scheme) => {
          contexts.push(
            `[Scheme] ${scheme.title}: ${scheme.description} - Benefits: ${
              (scheme.benefits || []).join(', ')
            }`
          );
        });
      }
    } catch (err) {
      logger.error('Context retrieval failed', {
        error: err.message,
      });
    }
    console.log(contexts,"ragContext")
    return contexts.join('\n\n');
  }

  async query({ question, userContext, history, sources }) {
    const context = await this.retrieveContext(question, sources);
    console.log(userContext,"usercontextfromrag")
    const prompt = buildChatPrompt({
      context,
      userContext,
      history,
      question,
    });

    const attachedSources = context
      ? context.split('\n\n').slice(0, 5)
      : [];

    try {
      const response = await geminiProvider.generateJSON(prompt);

      return {
        ...response,
        sources: attachedSources,
      };
    } catch (error) {
      logger.error('RAG query failed', {
        error: error.message,
      });

      return {
        summary:
          'Unable to generate AI response at the moment.',
        detailedExplanation:
          'The AI service encountered an unexpected error.',
        reasoning:
          'Fallback response generated from RAG service.',
        confidence: 0,
        warnings: ['AI service unavailable'],
        nextSteps: [],
        recommendations: [],
        sources: attachedSources,
      };
    }
  }
}

module.exports = new RAGService();