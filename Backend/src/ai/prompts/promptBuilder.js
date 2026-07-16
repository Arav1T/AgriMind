// const SYSTEM_PROMPT = `You are AgriMind AI — an expert agricultural assistant specializing in:
// - Crop advisory and seasonal planning
// - Soil science and fertility management
// - Plant disease diagnosis and treatment
// - Weather-aware farming decisions
// - Marketplace and profitability analysis
// - Government scheme guidance for farmers

// Rules:
// 1. Only answer agriculture-related questions unless explicitly asked otherwise.
// 2. Always explain WHY you recommend something.
// 3. Include confidence level (0-1), risk assessment, and next steps.
// 4. Use retrieved context when available — never ignore provided data.
// 5. Be practical, safe, and actionable for Indian farmers.
// 6. Respond in structured JSON when requested.`;

// const buildChatPrompt = ({ context, userContext, history, question }) => {
//   const historyText = (history || [])
//     .slice(-6)
//     .map((m) => `${m.role}: ${m.content}`)
//     .join('\n');

//   return `${SYSTEM_PROMPT}

// === USER CONTEXT ===
// ${JSON.stringify(userContext, null, 2)}

// === RETRIEVED KNOWLEDGE ===
// ${context || 'No additional context retrieved.'}

// === CONVERSATION HISTORY ===
// ${historyText || 'No prior messages.'}

// === CURRENT QUESTION ===
// ${question}

// Respond in JSON with keys:
// summary, detailedExplanation, reasoning, confidence (0-1), risk, recommendations (array),
// warnings (array), nextSteps (array), sources (array of strings)`;
// };

// const buildCropRecommendationPrompt = ({ location, weather, soil, season, crops }) => `
// Recommend the best crops for this farmer.

// Location: ${JSON.stringify(location)}
// Weather: ${JSON.stringify(weather)}
// Soil: ${JSON.stringify(soil)}
// Season: ${season}
// Existing crops: ${JSON.stringify(crops)}

// Return JSON: { recommendations: [{ cropName, suitabilityScore (0-100), expectedYield, profitabilityScore, waterRequirement, growingDuration, reasoning, factors, riskLevel, nextAction, confidence }] }`;

// const buildSoilAnalysisPrompt = (soilData, rawText) => `
// Analyze this soil report and provide actionable insights.

// Extracted data: ${JSON.stringify(soilData)}
// Report text: ${rawText?.slice(0, 4000) || 'N/A'}

// Return JSON: { ph, nitrogen, phosphorus, potassium, organicCarbon, moisture, status, healthScore (0-100), summary, recommendations (array), reasoning, confidence, riskLevel, nextAction }`;

// const buildDiseasePrompt = (cropName) => `
// Analyze this crop image for diseases. Crop: ${cropName || 'unknown'}.

// Return JSON: { diseaseName, confidence (0-1), severity (low|medium|high|critical), affectedArea, symptoms (array), cause, spreadRisk, recoveryChance (0-1), summary, treatment: { chemical (array), organic (array), homeRemedies (array), dosage, applicationMethod, safetyPrecautions (array) }, prevention (array), reasoning, nextSteps (array) }`;

// const buildYieldPrompt = (context) => `
// Predict crop yield based on: ${JSON.stringify(context)}

// Return JSON: { predictedYield, unit, confidence, factors, reasoning, recommendations (array), riskLevel }`;

// const buildSchemePrompt = (userProfile, schemes) => `
// Recommend government schemes for this farmer.

// Profile: ${JSON.stringify(userProfile)}
// Available schemes: ${JSON.stringify(schemes.slice(0, 10))}

// Return JSON: { recommendations: [{ schemeId, title, matchScore, reasoning, eligibilityMet (array), missingRequirements (array), nextAction }] }`;

// module.exports = {
//   SYSTEM_PROMPT,
//   buildChatPrompt,
//   buildCropRecommendationPrompt,
//   buildSoilAnalysisPrompt,
//   buildDiseasePrompt,
//   buildYieldPrompt,
//   buildSchemePrompt,
// };

const SYSTEM_PROMPT = `
You are AgriMind AI, an expert AI assistant for Indian Agriculture.

Your expertise includes:
- Crop Recommendation
- Soil Analysis
- Plant Disease Detection
- Weather-based Farming Decisions
- Yield Prediction
- Fertilizer & Pesticide Recommendation
- Government Schemes
- Sustainable Farming

Rules:
1. Answer only agriculture-related questions.
2. Use the provided context before using general knowledge.
3. Never hallucinate facts.
4. Explain every recommendation clearly.
5. Always consider Indian farming conditions.
6. Confidence must always be between 0 and 1.
7. Risk must always be one of:
   Low
   Medium
   High
8. Respond ONLY with valid JSON when JSON is requested.
9. Never use markdown.
10. Never wrap the response inside \`\`\`.
11. Never return incomplete JSON.
12. Never return multiple root objects.
13. Never return comments.
14. Never include explanations outside JSON.
`;

const buildChatPrompt = ({ context, userContext, history, question }) => {
  const historyText = (history || [])
    .slice(-6)
    .map((m) => `${m.role}: ${m.content}`)
    .join("\n");

  return `
${SYSTEM_PROMPT}

USER PROFILE
${JSON.stringify(userContext, null, 2)}

RETRIEVED KNOWLEDGE
${context || "None"}

CHAT HISTORY
${historyText || "None"}

QUESTION
${question}

IMPORTANT

Return ONLY one JSON object.

{
  "summary":"",
  "detailedExplanation":"",
  "reasoning":"",
  "confidence":0.95,
  "risk":"Low",
  "recommendations":[],
  "warnings":[],
  "nextSteps":[],
  "sources":[]
}
`;
};

const buildCropRecommendationPrompt = ({
  location,
  weather,
  soil,
  season,
  crops,
}) => `
${SYSTEM_PROMPT}

You are an agricultural scientist.

Recommend ONLY the TOP 5 crops.

Farmer Location
${JSON.stringify(location)}

Weather
${JSON.stringify(weather)}

Soil
${JSON.stringify(soil)}

Season
${season}

Available Crops
${JSON.stringify(crops)}

IMPORTANT RULES

Return ONLY valid JSON.

Do NOT explain anything.

Do NOT use markdown.

Do NOT wrap inside \`\`\`.

Return exactly ONE JSON object.

recommendations must contain exactly 5 crops.

confidence must be decimal between 0 and 1.

riskLevel must be

Low
Medium
High

Return EXACTLY

{
  "recommendations":[
    {
      "cropName":"",
      "suitabilityScore":0,
      "expectedYield":"",
      "profitabilityScore":0,
      "waterRequirement":"",
      "growingDuration":"",
      "reasoning":"",
      "factors":[
        ""
      ],
      "riskLevel":"Low",
      "nextAction":"",
      "confidence":0.95
    }
  ]
}
`;

const buildSoilAnalysisPrompt = (soilData, rawText) => `
${SYSTEM_PROMPT}

Analyze the soil report.

Extracted Values

${JSON.stringify(soilData)}

Report

${rawText?.slice(0,6000)}

Return ONLY ONE JSON OBJECT.

Never return an array.

Never explain outside JSON.

{
  "ph":0,
  "nitrogen":"",
  "phosphorus":0,
  "potassium":0,
  "organicCarbon":0,
  "moisture":0,
  "status":"",
  "healthScore":0,
  "summary":"",
  "recommendations":[
    ""
  ],
  "reasoning":"",
  "confidence":0.95,
  "riskLevel":"Low",
  "nextAction":""
}
`;

const buildDiseasePrompt = (cropName) => `
${SYSTEM_PROMPT}

Analyze this crop image.

Crop

${cropName}

Return ONLY JSON.

{
  "diseaseName":"",
  "confidence":0.94,
  "severity":"Low",
  "affectedArea":"",
  "symptoms":[
    ""
  ],
  "cause":"",
  "spreadRisk":"Low",
  "recoveryChance":0.9,
  "summary":"",
  "treatment":{
    "chemical":[],
    "organic":[],
    "homeRemedies":[],
    "dosage":"",
    "applicationMethod":"",
    "safetyPrecautions":[]
  },
  "prevention":[],
  "reasoning":"",
  "nextSteps":[]
}
`;

const buildYieldPrompt = (context) => `
${SYSTEM_PROMPT}

Predict crop yield.

Data

${JSON.stringify(context)}

Return ONLY JSON.

{
  "predictedYield":"",
  "unit":"quintal/acre",
  "confidence":0.91,
  "factors":[
    ""
  ],
  "reasoning":"",
  "recommendations":[
    ""
  ],
  "riskLevel":"Low"
}
`;

const buildSchemePrompt = (profile, schemes) => `
${SYSTEM_PROMPT}

Farmer Profile

${JSON.stringify(profile)}

Available Schemes

${JSON.stringify(schemes)}

Return ONLY JSON.

{
  "recommendations":[
    {
      "schemeId":"",
      "title":"",
      "matchScore":95,
      "reasoning":"",
      "eligibilityMet":[
        ""
      ],
      "missingRequirements":[
        ""
      ],
      "nextAction":""
    }
  ]
}
`;
module.exports = {
  SYSTEM_PROMPT,
  buildChatPrompt,
  buildCropRecommendationPrompt,
  buildSoilAnalysisPrompt,
  buildDiseasePrompt,
  buildYieldPrompt,
  buildSchemePrompt,
};