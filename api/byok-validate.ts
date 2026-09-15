import type { VercelRequest, VercelResponse } from '@vercel/node';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  const { provider } = req.body || {};
  const authHeader = req.headers.authorization;

  if (!provider || !['openai', 'anthropic', 'openrouter'].includes(provider)) {
    return res.status(400).json({ error: 'Unsupported provider' });
  }

  if (!authHeader) {
    return res.status(401).json({ error: 'Missing authorization header' });
  }

  try {
    if (provider === 'openai') {
      const response = await fetch('https://api.openai.com/v1/models', {
        headers: {
          'Authorization': authHeader
        }
      });
      const data = await response.json();
      return res.status(response.status).json(data);
    } 
    
    else if (provider === 'openrouter') {
      const response = await fetch('https://openrouter.ai/api/v1/auth/key', {
        headers: {
          'Authorization': authHeader
        }
      });
      const data = await response.json();
      return res.status(response.status).json(data);
    } 
    
    else if (provider === 'anthropic') {
      const apiKey = authHeader.replace('Bearer ', '');
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01'
        },
        body: '' // Deliberately empty to trigger 400 instead of 401 if valid
      });
      
      const data = await response.json();
      // If it's 401, it's invalid. If it's 400 (Bad Request), it means auth passed but request is missing body.
      if (response.status === 401) {
        return res.status(401).json(data);
      }
      return res.status(200).json({ status: 'ok' });
    }

  } catch (error: any) {
    console.error("Proxy error"); 
    return res.status(500).json({ error: { message: 'Failed to communicate with provider', status: 'NETWORK_FAILURE' } });
  }
}
