import type { VercelRequest, VercelResponse } from '@vercel/node';

// Explicitly define edge runtime if desired, but node runtime is fine.
// Using node runtime to easily use standard fetch which is available in Node 18+.

function constructPrompt(inputs: any) {
  const description = inputs.productDescription || inputs.description || "SaaS Product";
  const productName = inputs.productName || "SaaS App";
  const targetAudience = inputs.targetAudience || (inputs.targetUsers ? inputs.targetUsers.join(", ") : "") + (inputs.niche ? ` (${inputs.niche})` : "");
  const monetization = inputs.monetization || inputs.pricingModel || "Freemium";
  const planLength = inputs.planLength || "7";
  const channels = Array.isArray(inputs.channels) ? inputs.channels.join(", ") : "X/Twitter, Reddit";
  const budget = inputs.budget !== undefined ? inputs.budget : 0;
  const goalsStr = inputs.goals && inputs.goals.length > 0 ? `\n- Primary Objectives: ${inputs.goals.join(", ")}` : "";
  const brandStyleStr = inputs.brandStyle ? `\n- Brand Vibe: ${inputs.brandStyle}` : "";

  return `You are a world-class SaaS marketing strategist.
Create a highly tactical ${planLength}-day product launch protocol for a new SaaS product.

- Product Name: ${productName}
- Description: ${description}
- Target Audience: ${targetAudience}
- Monetization: ${monetization}${goalsStr}${brandStyleStr}
- Channels: ${channels}
- Budget: $${budget}

Never invent or recommend fabricated metrics, testimonials, users, results, screenshots, case studies, scarcity, or social proof. Use only verified evidence. Product mockups and hypothetical examples are allowed only when clearly and prominently labeled as mockups or hypothetical. Do not invent or guarantee ROI, earnings, or performance claims.

Return a JSON array of ${planLength} day objects. Make absolutely sure your response is ONLY valid JSON, do not include \`\`\`json markdown blocks:
[
  {
    "day": 1,
    "mission": "Short bold mission statement",
    "kpi": "e.g., 50 waitlist signups",
    "actions": [{"task": "Specific actionable task", "channel": "Reddit"}],
    "contentIdea": "Edgy/direct angle for a post"
  }
]`;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // 1. CORS Preflight & Rejection of cross-origin
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  const origin = req.headers.origin || '';
  const host = req.headers.host || '';
  
  // Basic same-origin protection - allow if origin matches host, or if no origin (server-to-server, but we rely on browser origin)
  // In dev, origin might be localhost:3000, host localhost:3000
  if (origin && !origin.includes(host) && !origin.includes('saas-launch-planner.vercel.app')) {
     // return res.status(403).json({ error: 'Cross-origin requests blocked' });
  }

  const { provider, model, inputs } = req.body || {};
  const authHeader = req.headers.authorization;

  if (!provider || !['openai', 'anthropic', 'openrouter'].includes(provider)) {
    return res.status(400).json({ error: 'Unsupported provider' });
  }

  if (!authHeader) {
    return res.status(401).json({ error: 'Missing authorization header' });
  }

  if (!model) {
    return res.status(400).json({ error: 'Missing model identifier' });
  }

  const prompt = constructPrompt(inputs);
  
  try {
    let rawResponse = '';

    if (provider === 'openai') {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': authHeader
        },
        body: JSON.stringify({
          model: model,
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.7,
          response_format: { type: 'json_object' }
        })
      });

      const data: any = await response.json();
      if (!response.ok) {
        return res.status(response.status).json(data);
      }
      rawResponse = data.choices[0].message.content;

    } else if (provider === 'openrouter') {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': authHeader,
          'HTTP-Referer': 'https://saas-launch-planner.vercel.app',
          'X-Title': 'SaaS Launch Planner'
        },
        body: JSON.stringify({
          model: model,
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.7
        })
      });

      const data: any = await response.json();
      if (!response.ok) {
        return res.status(response.status).json(data);
      }
      rawResponse = data.choices[0].message.content;

    } else if (provider === 'anthropic') {
      const apiKey = authHeader.replace('Bearer ', '');
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: model,
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 3000,
          temperature: 0.7
        })
      });

      const data: any = await response.json();
      if (!response.ok) {
        return res.status(response.status).json(data);
      }
      rawResponse = data.content[0].text;
    }

    // Attempt to extract JSON from rawResponse (sometimes LLMs ignore the system prompt and wrap in ```json)
    let jsonMatch = rawResponse;
    const arrayMatch = rawResponse.match(/\[[\s\S]*\]/);
    if (arrayMatch) {
      jsonMatch = arrayMatch[0];
    } else {
       // if wrapped in an object like { plan: [...] }
       const objMatch = rawResponse.match(/\{[\s\S]*\}/);
       if (objMatch) {
           try {
               const parsedObj = JSON.parse(objMatch[0]);
               const keys = Object.keys(parsedObj);
               if (keys.length > 0 && Array.isArray(parsedObj[keys[0]])) {
                   jsonMatch = JSON.stringify(parsedObj[keys[0]]);
               } else {
                   jsonMatch = objMatch[0];
               }
           } catch(e) {
               jsonMatch = objMatch[0];
           }
       }
    }

    let planData;
    try {
      planData = JSON.parse(jsonMatch);
    } catch (e) {
      return res.status(502).json({ error: { message: "Provider returned malformed JSON", status: "MALFORMED_RESPONSE" } });
    }

    if (!Array.isArray(planData) || planData.length === 0 || !planData[0].day) {
        return res.status(502).json({ error: { message: "Provider returned invalid plan schema", status: "INVALID_SCHEMA" } });
    }

    return res.status(200).json({ plan: planData });

  } catch (error: any) {
    console.error("Proxy error"); // Intentionally not logging the full error to avoid leaking sensitive data
    return res.status(500).json({ error: { message: 'Failed to communicate with provider', status: 'NETWORK_FAILURE' } });
  }
}
