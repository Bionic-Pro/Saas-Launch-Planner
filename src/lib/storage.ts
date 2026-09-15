import { Provider, defaultProviderModels } from './constants';

export interface ProviderSettings {
  apiKey: string;
  model: string;
  remember: boolean;
}

export function getActiveProvider(): Provider {
  try {
    const p = localStorage.getItem('active_llm_provider');
    if (p && ['gemini', 'openai', 'anthropic', 'openrouter'].includes(p)) {
      return p as Provider;
    }
  } catch (e) {}
  return 'gemini';
}

export function setActiveProvider(provider: Provider) {
  localStorage.setItem('active_llm_provider', provider);
}

export function getProviderSettings(provider: Provider): ProviderSettings {
  const defaultSettings: ProviderSettings = {
    apiKey: '',
    model: defaultProviderModels[provider][0],
    remember: true
  };
  
  try {
    // Check session storage first (for keys not remembered)
    const sessionSaved = sessionStorage.getItem(`llm_settings_${provider}`);
    if (sessionSaved) return JSON.parse(sessionSaved);
    
    // Fallback to local storage
    const localSaved = localStorage.getItem(`llm_settings_${provider}`);
    if (localSaved) return JSON.parse(localSaved);
  } catch (e) {}
  
  return defaultSettings;
}

export function saveProviderSettings(provider: Provider, settings: ProviderSettings) {
  if (settings.remember) {
    localStorage.setItem(`llm_settings_${provider}`, JSON.stringify(settings));
    sessionStorage.removeItem(`llm_settings_${provider}`);
  } else {
    sessionStorage.setItem(`llm_settings_${provider}`, JSON.stringify(settings));
    localStorage.removeItem(`llm_settings_${provider}`);
  }
}

export function forgetProviderSettings(provider: Provider) {
  localStorage.removeItem(`llm_settings_${provider}`);
  sessionStorage.removeItem(`llm_settings_${provider}`);
}

// Helper for aiService
export function getActiveLlmSettings() {
  const provider = getActiveProvider();
  const settings = getProviderSettings(provider);
  return { provider, ...settings };
}
