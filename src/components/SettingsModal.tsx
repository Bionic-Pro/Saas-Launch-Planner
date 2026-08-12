import { useState, useEffect } from 'react';
import { X, Key, Eye, EyeOff, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { validateGeminiKey } from '../services/geminiService';

export type Provider = 'gemini';

export interface LlmSettings {
  provider: Provider;
  apiKey: string;
  model: string;
}

export const defaultSettings: LlmSettings = {
  provider: 'gemini',
  apiKey: '',
  model: 'gemini-2.5-flash' // Good fast default, standard string
};

const PROVIDER_MODELS = {
  gemini: ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-1.5-pro', 'gemini-3.1-pro-preview'],
};

export function getLlmSettings(): LlmSettings {
  try {
    const saved = localStorage.getItem('llm_settings');
    if (saved) return JSON.parse(saved);
  } catch (e) {
    // ignore
  }
  return defaultSettings;
}

export function SettingsModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [settings, setSettings] = useState<LlmSettings>(getLlmSettings());
  const [showKey, setShowKey] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSettings(getLlmSettings());
      setError(null);
      setIsValidating(false);
    }
  }, [isOpen]);

  const handleSave = async () => {
    setError(null);
    if (!settings.apiKey.trim()) {
      setError("Please enter an API key.");
      return;
    }
    
    setIsValidating(true);
    try {
      const isValid = await validateGeminiKey(settings.apiKey.trim());
      if (isValid) {
        const settingsToSave = { ...settings, apiKey: settings.apiKey.trim() };
        localStorage.setItem('llm_settings', JSON.stringify(settingsToSave));
        onClose();
      } else {
        setError("Invalid API key. Please check your credentials.");
      }
    } catch (e: any) {
      setError(`Validation failed: ${e.message}`);
    } finally {
      setIsValidating(false);
    }
  };

  const handleForget = () => {
    localStorage.removeItem('llm_settings');
    setSettings(defaultSettings);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={onClose}
        >
          <motion.div 
            initial={{ scale: 0.95, y: 10 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#111] border border-[#00ffff]/40 p-6 flex flex-col relative shadow-[0_0_30px_rgba(0,255,255,0.15)] my-8"
          >
            <button 
              onClick={onClose}
              className="absolute top-4 right-4 text-gray-500 hover:text-[#00ffff] transition-colors focus:outline-none"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-6 border-b border-white/10 pb-4">
              <Key className="w-5 h-5 text-[#00ffff]" />
              <h3 className="mono text-lg font-bold uppercase text-white drop-shadow-[0_0_5px_rgba(0,255,255,0.4)]">
                API CONNECTION
              </h3>
            </div>
            
            <p className="text-xs text-gray-300 mb-6 leading-relaxed">
              SaaS Launch Planner is free to use. Plan generation requires your own Google Gemini API key. The key is stored locally in this browser and sent directly to Google only when generating a plan. Google AI Studio usage limits or charges may apply depending on your account and quota.
              <br/><br/>
              <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-[#00ffff] hover:underline">Get a Gemini API Key →</a>
            </p>

            <div className="space-y-5">
              <div>
                <label className="mono text-[10px] uppercase text-[#00ffff] tracking-widest block mb-2 font-bold opacity-80">
                  PROVIDER
                </label>
                <select 
                  value={settings.provider}
                  onChange={(e) => setSettings({ ...settings, provider: e.target.value as Provider })}
                  className="w-full bg-black border border-white/20 p-3 text-white focus:outline-none focus:border-[#00ffff] font-sans transition-colors cursor-pointer"
                >
                  <option value="gemini">Google Gemini</option>
                  <option value="openai" disabled>OpenAI (Coming later through secure proxy)</option>
                  <option value="anthropic" disabled>Anthropic (Coming later through secure proxy)</option>
                  <option value="openrouter" disabled>OpenRouter (Coming later through secure proxy)</option>
                </select>
              </div>

              <div>
                <label className="mono text-[10px] uppercase text-[#00ffff] tracking-widest block mb-2 font-bold opacity-80">
                  MODEL
                </label>
                <select 
                  value={settings.model}
                  onChange={(e) => setSettings({ ...settings, model: e.target.value })}
                  className="w-full bg-black border border-white/20 p-3 text-white focus:outline-none focus:border-[#00ffff] font-sans transition-colors cursor-pointer"
                >
                  {PROVIDER_MODELS.gemini.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mono text-[10px] uppercase text-[#00ffff] tracking-widest block mb-2 font-bold opacity-80">
                  Stored locally in this browser. Never sent to the SaaS Launch Planner server.
                </label>
                <div className="relative">
                  <input 
                    type={showKey ? "text" : "password"}
                    value={settings.apiKey}
                    onChange={(e) => setSettings({ ...settings, apiKey: e.target.value })}
                    placeholder="Enter your Google Gemini API key"
                    className="w-full bg-black border border-white/20 p-3 pr-12 text-white focus:outline-none focus:border-[#00ffff] font-mono text-sm transition-colors"
                  />
                  <button 
                    type="button"
                    onClick={() => setShowKey(!showKey)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white focus:outline-none"
                  >
                    {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/50 text-red-400 text-xs p-3 font-mono">
                  {error}
                </div>
              )}

              <div className="pt-4 flex justify-between items-center border-t border-white/10 mt-2">
                <button 
                  onClick={handleForget}
                  className="text-xs text-gray-500 hover:text-red-400 transition-colors uppercase font-mono"
                >
                  Forget saved key
                </button>
                <button 
                  onClick={handleSave}
                  disabled={isValidating}
                  className="bg-[#00ffff]/10 border border-[#00ffff] text-[#00ffff] hover:bg-[#00ffff] hover:text-black mono uppercase font-bold py-3 px-6 transition-colors text-sm flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isValidating && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isValidating ? "VALIDATING..." : "SYNC TARGET"}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

