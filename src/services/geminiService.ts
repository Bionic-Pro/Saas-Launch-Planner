import { GoogleGenAI, Type } from "@google/genai";
import { getLlmSettings, LlmSettings } from "../components/SettingsModal";

let aiClient: GoogleGenAI | null = null;

const getEnvKey = () => {
  try {
    if (typeof process !== 'undefined' && process.env && process.env.GEMINI_API_KEY) {
      return process.env.GEMINI_API_KEY;
    }
  } catch (e) {}
  try {
    // @ts-ignore
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_GEMINI_API_KEY) {
      // @ts-ignore
      return import.meta.env.VITE_GEMINI_API_KEY;
    }
  } catch (e) {}
  return undefined;
};

// Kept for backward compatibility/simplicity regarding the built-in key
export function getAiClient(apiKeyOverride?: string): GoogleGenAI {
  const keyToUse = apiKeyOverride || getEnvKey();
  if (!keyToUse) {
    throw new Error("BYOK_REQUIRED");
  }
  return new GoogleGenAI({ apiKey: keyToUse });
}

async function callOpenAiFormat(prompt: string, settings: LlmSettings) {
  const isRouter = settings.provider === "openrouter";
  const url = isRouter ? "https://openrouter.ai/api/v1/chat/completions" : "https://api.openai.com/v1/chat/completions";
  
  if (!settings.apiKey) throw new Error("BYOK_REQUIRED");

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${settings.apiKey}`
    },
    body: JSON.stringify({
      model: settings.model,
      messages: [{ role: 'user', content: prompt }]
    })
  });
  
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || "API Error");
  return data.choices[0].message.content;
}

async function callAnthropic(prompt: string, settings: LlmSettings) {
  if (!settings.apiKey) throw new Error("BYOK_REQUIRED");

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': settings.apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerously-allow-browser': 'true'
    },
    body: JSON.stringify({
      model: settings.model,
      max_tokens: 4096,
      messages: [{ role: 'user', content: prompt }]
    })
  });
  
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || "API Error");
  return data.content[0].text;
}

async function callGemini(prompt: string, settings: LlmSettings, schemaConfig?: any) {
  const ai = getAiClient(settings.apiKey);
  const response = await ai.models.generateContent({
    model: settings.model || "gemini-3.1-pro-preview",
    contents: prompt,
    config: schemaConfig
  });
  return response.text;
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

  const prompt = `You are a tactical SaaS launch strategist. Generate a structured 7-day launch plan in JSON format only. No extra text.

Use these inputs:
- Product: ${inputs.productDescription}
- Target users: ${inputs.targetUsers.join(", ")}
- Niche: ${inputs.niche}
- Pricing: ${inputs.pricingModel}
- Goals: ${inputs.goals.join(", ")}
- Timeline: 7 days
- Channels: ${inputs.channels.join(", ")}
- Budget: $${inputs.budget}

Return a JSON array of 7 day objects. Make absolutely sure your response is ONLY valid JSON:
[
  {
    "day": 1,
    "mission": "SHORT MISSION LABEL",
    "kpi": "TARGET METRIC FOR DAY",
    "actions": [
      { "task": "action description", "channel": "REDDIT" },
      { "task": "action description", "channel": "EMAIL" }
    ],
    "contentIdea": "optional post or content angle for this day"
  }
]`;

  try {
    let rawText = "";

    if (settings.provider === "gemini") {
      rawText = await callGemini(prompt, settings, {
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
      }) || "[]";
    } else if (settings.provider === "anthropic") {
      rawText = await callAnthropic(prompt, settings);
    } else {
      rawText = await callOpenAiFormat(prompt, settings);
    }

    if (rawText) {
      return JSON.parse(cleanJsonResponse(rawText));
    }
    return [];
  } catch (err) {
    console.error("Failed to generate plan:", err);
    throw err;
  }
}

export async function editLaunchPlan(planJson: string, editPrompt: string) {
  const settings = getLlmSettings();
  const prompt = `Here is an existing JSON launch plan:
${planJson}

The user wants to make the following tactical change:
"${editPrompt}"

Update the JSON plan accordingly. Keep the edgy tactical tone. Make sure it stays in the exact same structured format. ONLY return JSON, no markdown formatting.`;

  try {
    let rawText = "";

    if (settings.provider === "gemini") {
      rawText = await callGemini(prompt, settings, {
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
      }) || "[]";
    } else if (settings.provider === "anthropic") {
      rawText = await callAnthropic(prompt, settings);
    } else {
      rawText = await callOpenAiFormat(prompt, settings);
    }

    if (rawText) {
      return JSON.parse(cleanJsonResponse(rawText));
    }
    throw new Error("Failed to edit plan.");
  } catch (err) {
    console.error("Failed to edit plan:", err);
    throw err;
  }
}
