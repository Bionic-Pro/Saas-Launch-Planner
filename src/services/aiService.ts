import { GoogleGenAI, Type } from "@google/genai";
import { getActiveLlmSettings } from "../lib/storage";
import { Provider } from "../lib/constants";

function getGeminiClient(apiKeyOverride?: string): GoogleGenAI {
  if (!apiKeyOverride) {
    throw new Error("BYOK_REQUIRED");
  }
  return new GoogleGenAI({ apiKey: apiKeyOverride });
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

  if (originalMessage === 'TIMEOUT' || err.name === 'TimeoutError') {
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
  } catch (e) { }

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

  if (!googleReason) {
    if (originalMessage.includes('API_KEY_INVALID')) googleReason = 'API_KEY_INVALID';
    else if (originalMessage.includes('API_KEY_HTTP_REFERRER_BLOCKED')) googleReason = 'API_KEY_HTTP_REFERRER_BLOCKED';
    else if (originalMessage.includes('USER_LOCATION_RESTRICTED')) googleReason = 'USER_LOCATION_RESTRICTED';
  }
  
  if (!googleStatus) {
    if (originalMessage.includes('PERMISSION_DENIED')) googleStatus = 'PERMISSION_DENIED';
    else if (originalMessage.includes('RESOURCE_EXHAUSTED')) googleStatus = 'RESOURCE_EXHAUSTED';
  }

  let mappedMessage = "Provider validation failed for an unidentified reason.";
  
  if (isTimeout) {
    mappedMessage = "The provider did not respond within the allowed time.";
  } else if (googleReason === 'API_KEY_INVALID' || httpStatus === 401 || originalMessage.toLowerCase().includes('api key not valid') || originalMessage.toLowerCase().includes('incorrect api key')) {
    mappedMessage = "This API key is invalid or no longer active.";
  } else if (googleReason === 'API_KEY_HTTP_REFERRER_BLOCKED') {
    mappedMessage = "The key is blocked for the current website origin.";
  } else if (googleReason === 'USER_LOCATION_RESTRICTED') {
    mappedMessage = "API access is unavailable from the current request location.";
  } else if (httpStatus === 403 || googleStatus === 'PERMISSION_DENIED') {
    mappedMessage = "This key does not have permission to access the API or selected model.";
  } else if (httpStatus === 429 || googleStatus === 'RESOURCE_EXHAUSTED' || originalMessage.toLowerCase().includes('quota') || originalMessage.toLowerCase().includes('rate limit') || originalMessage.toLowerCase().includes('insufficient_quota')) {
    mappedMessage = "The API quota has been reached or billing is missing. Check your provider dashboard.";
  } else if (httpStatus === 404 || originalMessage.toLowerCase().includes('not found') || originalMessage.toLowerCase().includes('does not exist')) {
    mappedMessage = "The configured model is unavailable for this project.";
  } else if (httpStatus === 502) {
    mappedMessage = originalMessage; // Pass through our custom proxy error messages like INVALID_SCHEMA
  } else if (httpStatus >= 500 && httpStatus < 600) {
    mappedMessage = "The provider is currently experiencing an outage or server error.";
  } else if (isNetworkFailure) {
    mappedMessage = "Could not reach the provider. This may be caused by network restrictions or a proxy failure.";
  }

  return new Error(mappedMessage);
}

export async function validateProviderKey(provider: Provider, apiKey: string): Promise<boolean> {
  if (!apiKey) return false;

  try {
    if (provider === 'gemini') {
      const ai = getGeminiClient(apiKey);
      await withTimeout(ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: "Ping. Reply with 'Pong'.",
        config: { maxOutputTokens: 5 }
      }), 10000);
      return true;
    } else {
      // Proxy validation
      const response = await withTimeout(fetch('/api/byok-validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({ provider })
      }), 15000);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw { status: response.status, ...errorData };
      }
      return true;
    }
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

export interface LaunchPlanInputs {
  productDescription?: string;
  productName?: string;
  description?: string;
  targetUsers?: string[];
  niche?: string;
  targetAudience?: string;
  pricingModel?: string;
  monetization?: string;
  goals?: string[];
  planLength?: string;
  brandStyle?: string;
  channels: string[];
  budget: number;
}

export async function generateLaunchPlan(inputs: LaunchPlanInputs) {
  const settings = getActiveLlmSettings();
  const description = inputs.productDescription || inputs.description || "SaaS Product";
  const productName = inputs.productName || "SaaS App";
  const targetAudience = inputs.targetAudience || (inputs.targetUsers ? inputs.targetUsers.join(", ") : "") + (inputs.niche ? ` (${inputs.niche})` : "");
  const monetization = inputs.monetization || inputs.pricingModel || "Freemium";
  const planLength = inputs.planLength || "7";
  const goalsStr = inputs.goals && inputs.goals.length > 0 ? `\nPrimary Objectives: ${inputs.goals.join(", ")}` : "";
  const brandStyleStr = inputs.brandStyle ? `\nBrand Vibe: ${inputs.brandStyle}` : "";
  
  if (settings.provider === 'gemini') {
    const prompt = `You are a tactical SaaS launch strategist. Generate a structured ${planLength}-day launch plan in JSON format only. No extra text.
Product Payload: ${productName} - ${description}
Niche: ${targetAudience}
Extraction Model: ${monetization}${goalsStr}${brandStyleStr}
Constraints:
- Channels: ${inputs.channels.join(", ")}
- Budget: $${inputs.budget}

Never invent or recommend fabricated metrics, testimonials, users, results, screenshots, case studies, scarcity, or social proof. Use only verified evidence. Product mockups and hypothetical examples are allowed only when clearly and prominently labeled as mockups or hypothetical. Do not invent or guarantee ROI, earnings, or performance claims.

Return a JSON array of ${planLength} day objects. Make absolutely sure your response is ONLY valid JSON:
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
      const ai = getGeminiClient(settings.apiKey);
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
  } else {
    // Other providers via Proxy
    try {
      const response = await withTimeout(fetch('/api/byok-generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${settings.apiKey}`
        },
        body: JSON.stringify({
          provider: settings.provider,
          model: settings.model,
          inputs: inputs
        })
      }), 60000);

      const data = await response.json();
      if (!response.ok) {
        throw { status: response.status, ...data };
      }
      return data.plan as PlanDay[];
    } catch (err: any) {
      throw mapGeminiError(err);
    }
  }
}
