import { GoogleGenAI, Type } from "@google/genai";
import { getLlmSettings } from "../components/SettingsModal";

function getAiClient(apiKeyOverride?: string): GoogleGenAI {
  const keyToUse = apiKeyOverride;
  if (!keyToUse) {
    throw new Error("BYOK_REQUIRED");
  }
  return new GoogleGenAI({ apiKey: keyToUse });
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('TIMEOUT')), ms);
    promise.then(res => {
      clearTimeout(timer);
      resolve(res);
    }).catch(err => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

export function mapGeminiError(err: any): Error {
  let isNetworkFailure = false;
  let isTimeout = false;
  let httpStatus = err.status || 0;
  let googleStatus = "";
  let googleReason = "";
  
  let originalMessage = "";
  if (typeof err.message === 'string') {
    originalMessage = err.message;
  } else if (typeof err === 'string') {
    originalMessage = err;
  }

  if (originalMessage === 'timeout' || err.name === 'TimeoutError') {
    isTimeout = true;
  } else if (
    originalMessage.toLowerCase().includes('cors') || 
    originalMessage.toLowerCase().includes('network error') || 
    originalMessage.toLowerCase().includes('failed to fetch')
  ) {
    isNetworkFailure = true;
  }

  let parsedError: any = null;
  try {
    if (originalMessage.trim().startsWith('{')) {
      parsedError = JSON.parse(originalMessage);
    } else if (err.error) {
      parsedError = { error: err.error };
    }
  } catch (e) {
    // Ignore JSON parse errors
  }

  if (parsedError && parsedError.error) {
    const eObj = parsedError.error;
    httpStatus = httpStatus || eObj.code || 0;
    googleStatus = eObj.status || "";
    originalMessage = eObj.message || originalMessage;
    
    if (Array.isArray(eObj.details)) {
      for (const detail of eObj.details) {
        if (detail.reason) {
          googleReason = detail.reason;
          break;
        }
      }
    }
  }

  // Fallback string matching if JSON parsing didn't yield a specific code
  if (!googleReason) {
    if (originalMessage.includes('API_KEY_INVALID')) googleReason = 'API_KEY_INVALID';
    else if (originalMessage.includes('API_KEY_HTTP_REFERRER_BLOCKED')) googleReason = 'API_KEY_HTTP_REFERRER_BLOCKED';
    else if (originalMessage.includes('USER_LOCATION_RESTRICTED')) googleReason = 'USER_LOCATION_RESTRICTED';
  }
  
  if (!googleStatus) {
    if (originalMessage.includes('PERMISSION_DENIED')) googleStatus = 'PERMISSION_DENIED';
    else if (originalMessage.includes('RESOURCE_EXHAUSTED')) googleStatus = 'RESOURCE_EXHAUSTED';
  }

  let mappedMessage = "Gemini validation failed for an unidentified reason.";
  
  if (isTimeout) {
    mappedMessage = "Google Gemini did not respond within the allowed time.";
  } else if (googleReason === 'API_KEY_INVALID' || httpStatus === 401 || originalMessage.toLowerCase().includes('api key not valid')) {
    mappedMessage = "This Gemini API key is invalid or no longer active.";
  } else if (googleReason === 'API_KEY_HTTP_REFERRER_BLOCKED') {
    mappedMessage = "Google blocked this key for the current website origin. Review the key’s application restrictions in Google Cloud.";
  } else if (googleReason === 'USER_LOCATION_RESTRICTED') {
    mappedMessage = "Gemini API access is unavailable from the current request location.";
  } else if (httpStatus === 403 || googleStatus === 'PERMISSION_DENIED') {
    mappedMessage = "This key does not have permission to access the Gemini API or selected model.";
  } else if (httpStatus === 429 || googleStatus === 'RESOURCE_EXHAUSTED' || originalMessage.toLowerCase().includes('quota') || originalMessage.toLowerCase().includes('rate limit')) {
    mappedMessage = "The Gemini API quota has been reached. Try again later or review the project quota.";
  } else if (httpStatus === 404 || originalMessage.toLowerCase().includes('not found')) {
    mappedMessage = "The configured Gemini model is unavailable for this project.";
  } else if (isNetworkFailure) {
    mappedMessage = "The browser could not reach the Gemini API. This may be caused by network or browser-origin restrictions.";
  }

  // Safe Dev Diagnostic Logging
  const isDev = typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.DEV;
  if (isDev) {
    const reachedProvider = (!isTimeout && !isNetworkFailure && httpStatus > 0) ? 'yes' : 'no';
    console.log("[DEV DIAGNOSTIC] Validation Error Details:");
    console.log(`- Reached Provider: ${reachedProvider}`);
    console.log(`- HTTP Status: ${httpStatus || 'N/A'}`);
    console.log(`- Google Error Status: ${googleStatus || 'N/A'}`);
    console.log(`- Google Reason Code: ${googleReason || 'N/A'}`);
    console.log(`- Mapped Category: ${mappedMessage}`);
  }

  return new Error(mappedMessage);
}

export async function validateGeminiKey(apiKey: string): Promise<boolean> {
  if (!apiKey) return false;
  try {
    const ai = new GoogleGenAI({ apiKey });
    await withTimeout(ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Ping. Reply with 'Pong'.",
      config: { maxOutputTokens: 5 }
    }), 10000);
    return true;
  } catch (e: any) {
    throw mapGeminiError(e);
  }
}

function cleanJsonResponse(text: string) {
  let clean = text.trim();
  if (clean.startsWith('```json')) {
    clean = clean.replace(/^```json/, '').replace(/```$/, '');
  } else if (clean.startsWith('```')) {
    clean = clean.replace(/^```/, '').replace(/```$/, '');
  }
  return clean.trim();
}

export interface PlanDay {
  day: number;
  mission: string;
  kpi: string;
  actions: { task: string; channel: string }[];
  contentIdea: string;
}

export async function generateLaunchPlan(inputs: {
  productDescription: string;
  targetUsers: string[];
  niche: string;
  pricingModel: string;
  goals: string[];
  planLength: string;
  brandStyle: string;
  channels: string[];
  budget: number;
}) {
  const settings = getLlmSettings();

  const prompt = `You are a tactical SaaS launch strategist. Generate a structured ${inputs.planLength}-day launch plan in JSON format only. No extra text.

Product Payload: ${inputs.productDescription}
Niche: ${inputs.niche}
Target Degens: ${inputs.targetUsers.join(", ")}
Extraction Model: ${inputs.pricingModel}
Brand Vibe: ${inputs.brandStyle}

Mission Goals:
${inputs.goals.map(g => "- " + g).join("\n")}

Constraints:
- Channels: ${inputs.channels.join(", ")}
- Budget: $${inputs.budget}

Never invent or recommend fabricated metrics, testimonials, users, results, screenshots, case studies, scarcity, or social proof. Use only verified evidence. Product mockups and hypothetical examples are allowed only when clearly and prominently labeled as mockups or hypothetical.

Return a JSON array of ${inputs.planLength} day objects. Make absolutely sure your response is ONLY valid JSON:
[
  {
    "day": 1,
    "mission": "Short bold mission statement",
    "kpi": "e.g., 50 waitlist signups",
    "actions": [{"task": "Specific actionable task", "channel": "Reddit"}],
    "contentIdea": "Edgy/direct angle for a post"
  }
]`;

  try {
    const ai = getAiClient(settings.apiKey);
    const response = await withTimeout(ai.models.generateContent({
      model: settings.model || "gemini-3.1-pro-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              day: { type: Type.INTEGER },
              mission: { type: Type.STRING },
              kpi: { type: Type.STRING },
              actions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    task: { type: Type.STRING },
                    channel: { type: Type.STRING }
                  },
                  required: ["task", "channel"]
                }
              },
              contentIdea: { type: Type.STRING }
            },
            required: ["day", "mission", "kpi", "actions"]
          }
        }
      }
    }), 60000);

    const rawText = response.text || "[]";
    const parsed = JSON.parse(cleanJsonResponse(rawText));
    return parsed as PlanDay[];
  } catch (err: any) {
    throw mapGeminiError(err);
  }
}
