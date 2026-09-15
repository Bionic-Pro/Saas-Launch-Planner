export type Provider = 'gemini' | 'openai' | 'anthropic' | 'openrouter';

export const defaultProviderModels: Record<Provider, string[]> = {
  gemini: ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-1.5-pro', 'gemini-3.1-pro-preview'],
  openai: ['gpt-4o', 'gpt-4o-mini', 'gpt-3.5-turbo'],
  anthropic: ['claude-3-5-sonnet-20241022', 'claude-3-haiku-20240307', 'claude-3-opus-20240229'],
  openrouter: ['google/gemini-2.5-flash', 'anthropic/claude-3.5-sonnet', 'openai/gpt-4o', 'meta-llama/llama-3.1-8b-instruct']
};

export const providerDescriptions: Record<Provider, string> = {
  gemini: "Recommended free starting option. Create a key in Google AI Studio. Supported Gemini models may be available through Google’s Free Tier, subject to current model and quota limits.",
  openai: "Uses your OpenAI API key. OpenAI API usage may incur charges and is billed separately from a ChatGPT subscription.",
  anthropic: "Uses your Anthropic Console API key. Anthropic API usage may incur charges and is billed separately from a Claude subscription.",
  openrouter: "Uses your OpenRouter API key and provides access to multiple model providers. Some models may be offered free with limited availability or rate limits; other models require OpenRouter credits."
};

export const providerLinks: Record<Provider, string> = {
  gemini: "https://aistudio.google.com/app/apikey",
  openai: "https://platform.openai.com/api-keys",
  anthropic: "https://console.anthropic.com/settings/keys",
  openrouter: "https://openrouter.ai/keys"
};
