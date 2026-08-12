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

function mapGeminiError(err: any): Error {
  const msg = err?.message?.toLowerCase() || "";
  
  if (msg === 'byok_required') {
    return new Error("invalid/unauthorized key");
  }
  if (msg === 'timeout' || err.name === 'TimeoutError') {
    return new Error("timeout");
  }
  if (err.status === 401 || err.status === 403 || msg.includes('api key not valid') || msg.includes('authentication') || msg.includes('unauthorized') || msg.includes('permission denied')) {
    return new Error("invalid/unauthorized key");
  }
  if (err.status === 429 || msg.includes('quota') || msg.includes('rate limit') || msg.includes('exhausted')) {
    return new Error("quota or rate limit");
  }
  if (msg.includes('cors') || msg.includes('fetch') || msg.includes('network') || msg.includes('failed to fetch')) {
    return new Error("blocked browser request");
  }
  if (msg.includes('invalid') || msg.includes('parse') || msg.includes('json')) {
    return new Error("invalid AI response");
  }
  
  return new Error("provider/network failure");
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
