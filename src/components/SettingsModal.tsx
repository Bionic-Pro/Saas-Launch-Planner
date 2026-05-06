import { useState, useEffect } from 'react';
import { X, Key } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export type Provider = 'gemini' | 'openai' | 'anthropic' | 'openrouter';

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
  openai: ['gpt-4o', 'gpt-4o-mini', 'o3-mini', 'o1'],
  anthropic: ['claude-3-7-sonnet-20250219', 'claude-3-5-haiku-20241022', 'claude-3-opus-20240229'],
  openrouter: ['google/gemini-2.5-pro', 'anthropic/claude-3.7-sonnet', 'openai/gpt-4o', 'deepseek/deepseek-r1']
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

  useEffect(() => {
    if (isOpen) {
      setSettings(getLlmSettings());
    }
  }, [isOpen]);

  const handleSave = () => {
    localStorage.setItem('llm_settings', JSON.stringify(settings));
    onClose();
  };

  const handleProviderChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newProvider = e.target.value as Provider;
    setSettings({
      ...settings,
      provider: newProvider,
      model: PROVIDER_MODELS[newProvider][0]
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div 
            initial={{ scale: 0.95, y: 10 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#111] border border-[#00ffff]/40 p-6 flex flex-col relative shadow-[0_0_30px_rgba(0,255,255,0.15)]"
          >
            <button 
              onClick={onClose}
              className="absolute top-4 right-4 text-gray-500 hover:text-[#00ffff] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-6 border-b border-white/10 pb-4">
              <Key className="w-5 h-5 text-[#00ffff]" />
              <h3 className="mono text-lg font-bold uppercase text-white drop-shadow-[0_0_5px_rgba(0,255,255,0.4)]">
                API CONNECTION
              </h3>
            </div>

            <div className="space-y-5">
              <div>
                <label className="mono text-[10px] uppercase text-[#00ffff] tracking-widest block mb-2 font-bold opacity-80">
                  PROVIDER
                </label>
                <select 
                  value={settings.provider}
                  onChange={handleProviderChange}
                  className="w-full bg-black border border-white/20 p-3 text-white focus:outline-none focus:border-[#00ffff] font-sans transition-colors cursor-pointer"
                >
                  <option value="gemini">Google Gemini</option>
                  <option value="openai">OpenAI (ChatGPT)</option>
                  <option value="anthropic">Anthropic (Claude)</option>
                  <option value="openrouter">OpenRouter</option>
                </select>
              </div>

              <div>
                <label className="mono text-[10px] uppercase text-[#00ffff] tracking-widest block mb-2 font-bold opacity-80">
                  MODEL
                </label>
                {settings.provider === 'openrouter' ? (
                  <input 
                    type="text"
                    value={settings.model}
                    onChange={(e) => setSettings({ ...settings, model: e.target.value })}
                    placeholder="e.g., anthropic/claude-3.7-sonnet"
                    className="w-full bg-black border border-white/20 p-3 text-white focus:outline-none focus:border-[#00ffff] font-mono text-sm transition-colors"
                  />
                ) : (
                  <select 
                    value={settings.model}
                    onChange={(e) => setSettings({ ...settings, model: e.target.value })}
                    className="w-full bg-black border border-white/20 p-3 text-white focus:outline-none focus:border-[#00ffff] font-sans transition-colors cursor-pointer"
                  >
                    {PROVIDER_MODELS[settings.provider].map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="mono text-[10px] uppercase text-[#00ffff] tracking-widest block mb-2 font-bold opacity-80">
                  API KEY (STORED LOCALLY)
                </label>
                <input 
                  type="password"
                  value={settings.apiKey}
                  onChange={(e) => setSettings({ ...settings, apiKey: e.target.value })}
                  placeholder="Leave empty to use built-in key..."
                  className="w-full bg-black border border-white/20 p-3 text-white focus:outline-none focus:border-[#00ffff] font-mono text-sm transition-colors"
                />
              </div>

              <div className="pt-4 flex justify-end">
                <button 
                  onClick={handleSave}
                  className="bg-[#00ffff]/10 border border-[#00ffff] text-[#00ffff] hover:bg-[#00ffff] hover:text-black mono uppercase font-bold py-3 px-8 transition-colors text-sm"
                >
                  SYNC TARGET
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
