import { useState, useEffect } from 'react';
import { 
  X, Key, Eye, EyeOff, Loader2, BookOpen, ExternalLink, ShieldCheck, 
  DollarSign, AlertCircle, Camera, ChevronRight, ChevronLeft, Check, 
  Maximize2, Globe, Lock, CheckCircle2 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { validateProviderKey } from '../services/aiService';
import { Provider, defaultProviderModels, providerDescriptions, providerLinks } from '../lib/constants';
import { 
  getActiveProvider, 
  setActiveProvider, 
  getProviderSettings, 
  saveProviderSettings, 
  forgetProviderSettings,
  ProviderSettings
} from '../lib/storage';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'connection' | 'guide';
}

const GEMINI_PHOTO_STEPS = [
  {
    step: 1,
    title: "1. Open Google AI Studio & Click '+ Create API key'",
    subtitle: "Navigate to aistudio.google.com/app/apikey and sign in with your Google account. In the main console dashboard, look for the blue '+ Create API key' button.",
    image: "/images/tutorial/gemini-step-1.jpg",
    alt: "Google AI Studio API keys dashboard showing '+ Create API key' button and key management table",
    badge: "GOOGLE AI STUDIO · CONSOLE",
    url: "https://aistudio.google.com/app/apikey",
    highlights: [
      "URL: https://aistudio.google.com/app/apikey",
      "Sign in with your standard Google / Gmail Account",
      "Click the prominent blue '+ Create API key' button",
      "Google's Free Tier includes 15 RPM at $0.00 without requiring billing"
    ]
  },
  {
    step: 2,
    title: "2. Select Project & Copy Your Secret Key ('AIzaSy...')",
    subtitle: "In the modal dialog, select 'Create API key in new project' (takes 3 seconds). Once created, click the blue 'Copy' icon next to your key string starting with 'AIzaSy...'.",
    image: "/images/tutorial/gemini-step-2.jpg",
    alt: "Google AI Studio dialog showing generated API key and Copy button",
    badge: "COPY KEY DIALOG",
    url: "https://aistudio.google.com/app/apikey",
    highlights: [
      "Select 'Create API key in new project' (instant, no card needed)",
      "Click the blue 'Copy' button next to the key string starting with 'AIzaSy...'",
      "Your secret key is only displayed once; copy it to your clipboard"
    ]
  },
  {
    step: 3,
    title: "3. Open SaaS Launch Planner & Click 'SYNC TARGET'",
    subtitle: "Return to this app, select Google Gemini from the dropdown, paste your key into the field, and click 'SYNC TARGET'. Your key is validated and saved in your browser.",
    image: "/images/tutorial/gemini-step-3.jpg",
    alt: "SaaS Launch Planner API connection modal with Sync Target button",
    badge: "ACTIVATE IN APP",
    url: "SaaS Launch Planner -> API Settings",
    highlights: [
      "Switch back to this browser window and open the API Connection tab",
      "Select 'Google Gemini' as your active provider",
      "Paste your key string into the field and click 'SYNC TARGET'",
      "Stored locally in your browser with zero remote logging"
    ]
  }
];

const PROVIDER_STEPS: Record<Provider, { title: string; cost: string; badge: string; steps: string[]; link: string }> = {
  gemini: {
    title: "Google Gemini",
    cost: "$0.00 / 100% Free",
    badge: "RECOMMENDED · FREE TIER",
    steps: [
      "Visit Google AI Studio (aistudio.google.com/app/apikey) and sign in with your Google account.",
      "Click the blue 'Create API key' button. Select an existing Google Cloud project or auto-create a new one (takes 3 seconds).",
      "Copy your key string (begins with 'AIzaSy...'). No credit card is required for Google's Free Tier (up to 15 RPM).",
      "Switch back to this app, select Google Gemini, paste your key, and click 'SYNC TARGET'."
    ],
    link: "https://aistudio.google.com/app/apikey"
  },
  openai: {
    title: "OpenAI",
    cost: "~$0.001 (mini) or ~$0.02 (gpt-4o)",
    badge: "POPULAR · PAY-PER-USE",
    steps: [
      "Go to OpenAI Platform (platform.openai.com) and log in.",
      "Navigate to Settings > Billing and add a $5.00 prepaid credit balance. (Note: ChatGPT Plus web subscriptions do NOT cover API access).",
      "Navigate to 'API Keys' in the sidebar and click 'Create new secret key'. Name it 'SaaS Launch Planner'.",
      "Copy the secret key immediately (starts with 'sk-proj-...'), select OpenAI in this modal, paste it, and click 'SYNC TARGET'."
    ],
    link: "https://platform.openai.com/api-keys"
  },
  anthropic: {
    title: "Anthropic Claude",
    cost: "~$0.02 to $0.035 / plan",
    badge: "HIGH REASONING · PAY-PER-USE",
    steps: [
      "Go to Anthropic Console (console.anthropic.com) and sign in.",
      "Navigate to Plans & Billing and deposit an initial $5.00 credit balance. (Note: Claude Pro web subscription does NOT cover API access).",
      "Click 'API Keys' in the console and click 'Create Key'.",
      "Copy your secret key (begins with 'sk-ant-...'), select Anthropic Claude in this modal, paste, and click 'SYNC TARGET'."
    ],
    link: "https://console.anthropic.com/settings/keys"
  },
  openrouter: {
    title: "OpenRouter",
    cost: "Free to ~$0.02 / plan",
    badge: "MULTI-MODEL HUB",
    steps: [
      "Go to OpenRouter (openrouter.ai/keys) and sign in with Google or GitHub.",
      "Optionally add credits if using paid models, or use free-tier models (e.g. google/gemini-2.5-flash).",
      "Click 'Create Key', optionally set a credit cap, and copy the key (begins with 'sk-or-...').",
      "Select OpenRouter in this modal, paste your key, and click 'SYNC TARGET'."
    ],
    link: "https://openrouter.ai/keys"
  }
};

export function SettingsModal({ isOpen, onClose, initialTab = 'connection' }: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<'connection' | 'guide'>(initialTab);
  const [provider, setProvider] = useState<Provider>(getActiveProvider());
  const [guideProvider, setGuideProvider] = useState<Provider>(getActiveProvider());
  const [settings, setSettings] = useState<ProviderSettings>(getProviderSettings(getActiveProvider()));
  const [geminiStepIndex, setGeminiStepIndex] = useState(0);
  const [showAllPhotos, setShowAllPhotos] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<{ src: string; title: string; alt: string } | null>(null);
  
  const [showKey, setShowKey] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      const active = getActiveProvider();
      setProvider(active);
      setGuideProvider(active);
      setSettings(getProviderSettings(active));
      setError(null);
      setIsValidating(false);
      if (initialTab) {
        setActiveTab(initialTab);
      }
    }
  }, [isOpen, initialTab]);

  const handleProviderChange = (newProvider: Provider) => {
    setProvider(newProvider);
    setSettings(getProviderSettings(newProvider));
    setError(null);
  };

  const handleSave = async () => {
    setError(null);
    if (!settings.apiKey.trim()) {
      setError("Please enter an API key.");
      return;
    }
    
    setIsValidating(true);
    try {
      const isValid = await validateProviderKey(provider, settings.apiKey.trim());
      if (isValid) {
        const settingsToSave = { ...settings, apiKey: settings.apiKey.trim() };
        saveProviderSettings(provider, settingsToSave);
        setActiveProvider(provider);
        onClose();
      } else {
        setError("Invalid API key. Please check your credentials.");
      }
    } catch (e: any) {
      setError(e.message || "Validation failed.");
    } finally {
      setIsValidating(false);
    }
  };

  const handleForget = () => {
    forgetProviderSettings(provider);
    setSettings({ ...settings, apiKey: '' });
  };

  const selectProviderFromGuide = (p: Provider) => {
    handleProviderChange(p);
    setActiveTab('connection');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto"
          onClick={onClose}
        >
          <motion.div 
            initial={{ scale: 0.95, y: 10 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            className={cn(
              "w-full bg-[#0e0e0e] border border-[#00ffff]/40 flex flex-col relative shadow-[0_0_40px_rgba(0,255,255,0.18)] my-4 md:my-6 max-h-[94vh] overflow-y-auto custom-scrollbar transition-all duration-300",
              activeTab === 'guide' ? "max-w-5xl lg:max-w-6xl p-5 md:p-8" : "max-w-xl p-6"
            )}
          >
            <button 
              onClick={onClose}
              className="absolute top-4 right-4 text-gray-500 hover:text-[#00ffff] transition-colors focus:outline-none z-10"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header Tabs */}
            <div className="flex items-center gap-2 border-b border-white/10 pb-3 mb-6 pr-8">
              <button
                onClick={() => setActiveTab('connection')}
                className={cn(
                  "mono text-xs md:text-sm font-bold uppercase py-2 px-3 tracking-wider flex items-center gap-2 transition-all border",
                  activeTab === 'connection' 
                    ? "border-[#00ffff] bg-[#00ffff]/10 text-[#00ffff] drop-shadow-[0_0_6px_rgba(0,255,255,0.3)]" 
                    : "border-transparent text-gray-400 hover:text-white"
                )}
              >
                <Key className="w-4 h-4" />
                API CONNECTION
              </button>
              <button
                onClick={() => setActiveTab('guide')}
                className={cn(
                  "mono text-xs md:text-sm font-bold uppercase py-2 px-3 tracking-wider flex items-center gap-2 transition-all border",
                  activeTab === 'guide' 
                    ? "border-[#ff00ff] bg-[#ff00ff]/10 text-[#ff00ff] drop-shadow-[0_0_6px_rgba(255,0,255,0.3)]" 
                    : "border-transparent text-gray-400 hover:text-white"
                )}
              >
                <BookOpen className="w-4 h-4" />
                API GUIDE & PRICING
                <span className="hidden sm:inline-block ml-1 text-[9px] bg-[#00ffff]/20 text-[#00ffff] px-1.5 py-0.5 rounded border border-[#00ffff]/40">
                  REAL PHOTOS
                </span>
              </button>
            </div>

            {/* TAB 1: CONNECTION FORM */}
            {activeTab === 'connection' && (
              <div>
                {/* Friendly Educational Banner */}
                <div className="bg-[#00ffff]/5 border border-[#00ffff]/20 p-3 mb-5 flex items-start gap-3 text-xs text-gray-300">
                  <AlertCircle className="w-4 h-4 text-[#00ffff] shrink-0 mt-0.5" />
                  <div className="leading-relaxed">
                    <span>New to API keys or confused about billing? </span>
                    <button 
                      onClick={() => setActiveTab('guide')}
                      className="text-[#00ffff] underline hover:text-white font-mono font-bold"
                    >
                      Read Step-by-Step Guide & Pricing Breakdown →
                    </button>
                  </div>
                </div>

                <p className="text-xs text-gray-300 mb-5 leading-relaxed">
                  {providerDescriptions[provider]}
                </p>

                <div className="space-y-5">
                  <div>
                    <label className="mono text-[10px] uppercase text-[#00ffff] tracking-widest block mb-2 font-bold opacity-80">
                      AI PROVIDER
                    </label>
                    <select 
                      value={provider}
                      onChange={(e) => handleProviderChange(e.target.value as Provider)}
                      className="w-full bg-black border border-white/20 p-3 text-white focus:outline-none focus:border-[#00ffff] font-sans transition-colors cursor-pointer text-sm"
                    >
                      <option value="gemini">Google Gemini (Recommended Free Tier)</option>
                      <option value="openai">OpenAI (GPT-4o / GPT-4o-mini)</option>
                      <option value="anthropic">Anthropic Claude (Claude 3.5 Sonnet / Haiku)</option>
                      <option value="openrouter">OpenRouter (Multi-Model Hub)</option>
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="mono text-[10px] uppercase text-[#00ffff] tracking-widest font-bold opacity-80">
                        MODEL SELECTION
                      </label>
                      <span className="mono text-[9px] text-gray-500">Default or Custom</span>
                    </div>
                    <input 
                      type="text"
                      value={settings.model}
                      onChange={(e) => setSettings({ ...settings, model: e.target.value })}
                      list={`models-${provider}`}
                      className="w-full bg-black border border-white/20 p-3 text-white focus:outline-none focus:border-[#00ffff] font-sans transition-colors text-sm"
                    />
                    <datalist id={`models-${provider}`}>
                      {defaultProviderModels[provider].map(m => (
                        <option key={m} value={m} />
                      ))}
                    </datalist>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="mono text-[10px] uppercase text-[#00ffff] tracking-widest font-bold opacity-80">
                        API KEY
                      </label>
                      <a 
                        href={providerLinks[provider]} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="text-[#00ffff] hover:underline mono text-[10px] flex items-center gap-1"
                      >
                        Get Key at {provider === 'gemini' ? 'Google' : provider === 'openai' ? 'OpenAI' : provider === 'anthropic' ? 'Anthropic' : 'OpenRouter'} <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <div className="relative">
                      <input 
                        type={showKey ? "text" : "password"}
                        value={settings.apiKey}
                        onChange={(e) => setSettings({ ...settings, apiKey: e.target.value })}
                        placeholder="Paste your API key here"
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
                    
                    <div className="mt-3 flex items-center justify-between">
                      <label className="flex items-center gap-2 cursor-pointer text-gray-400 hover:text-gray-200 transition-colors">
                        <input 
                          type="checkbox" 
                          checked={settings.remember}
                          onChange={(e) => setSettings({ ...settings, remember: e.target.checked })}
                          className="appearance-none w-3.5 h-3.5 border border-gray-600 bg-black checked:bg-[#00ffff] checked:border-[#00ffff] rounded-sm transition-colors"
                        />
                        <span className="text-[10px] uppercase mono tracking-wider">Remember on this device (localStorage)</span>
                      </label>
                    </div>
                    <div className="text-[9px] text-gray-500 mt-1 mono">
                      Stored in this browser only. Uncheck to wipe key on tab close (sessionStorage).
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
              </div>
            )}

            {/* TAB 2: STEP-BY-STEP GUIDE & PRICING */}
            {activeTab === 'guide' && (
              <div className="space-y-6 text-sm text-gray-300">
                {/* What is an API key */}
                <div className="bg-black/60 border border-white/10 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-white font-bold mono text-xs uppercase tracking-wider text-[#00ffff]">
                    <ShieldCheck className="w-4 h-4" />
                    WHAT IS AN API KEY & WHY DO I NEED ONE?
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    An <strong>API Key</strong> is a secret digital passcode issued by AI providers that allows applications to communicate directly with their neural network models on your behalf.
                  </p>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    <strong>Why Bring Your Own Key (BYOK)?</strong> Rather than charging you $20–$50/mo with hefty markups, SaaS Launch Planner is 100% free software. You connect directly with the AI provider, pay only fractions of a cent per generation (or $0.00 on Google's Free Tier), and keep 100% data privacy.
                  </p>
                </div>

                {/* Subscription vs API Warning */}
                <div className="bg-[#ff00ff]/10 border border-[#ff00ff]/30 p-4 text-xs text-gray-300 space-y-2">
                  <div className="flex items-center gap-2 font-bold mono text-[#ff00ff] uppercase tracking-wider">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    IMPORTANT: CHATGPT PLUS / CLAUDE PRO DO NOT APPLY
                  </div>
                  <p className="text-gray-300 leading-relaxed">
                    Consumer subscriptions like <strong>ChatGPT Plus ($20/mo)</strong> or <strong>Claude Pro ($20/mo)</strong> are web chat products and do not include developer API access.
                  </p>
                  <p className="text-gray-400 leading-relaxed">
                    To use OpenAI or Anthropic, you must fund a small balance on their developer platform (e.g. $5). If you prefer not to pay or enter a card, <strong>Google Gemini offers a 100% Free Tier</strong> via Google AI Studio.
                  </p>
                </div>

                {/* Real Cost Estimates */}
                <div>
                  <div className="flex items-center gap-2 text-white font-bold mono text-xs uppercase tracking-wider mb-3">
                    <DollarSign className="w-4 h-4 text-[#00ffff]" />
                    ESTIMATED COST PER LAUNCH PLAN GENERATION
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="bg-black/50 border border-white/10 p-3">
                      <div className="font-bold text-white mono">Google Gemini (Flash)</div>
                      <div className="text-[#00ffff] font-mono text-sm font-bold">$0.00 (100% Free)</div>
                      <div className="text-[10px] text-gray-500 mt-1">Google AI Studio Free Tier (up to 15 requests/min)</div>
                    </div>
                    <div className="bg-black/50 border border-white/10 p-3">
                      <div className="font-bold text-white mono">OpenAI (GPT-4o-mini)</div>
                      <div className="text-emerald-400 font-mono text-sm font-bold">~$0.001 - $0.002</div>
                      <div className="text-[10px] text-gray-500 mt-1">Roughly 1/10th of one cent per full 7-10 day plan</div>
                    </div>
                    <div className="bg-black/50 border border-white/10 p-3">
                      <div className="font-bold text-white mono">OpenAI (GPT-4o)</div>
                      <div className="text-gray-300 font-mono text-sm font-bold">~$0.015 - $0.03</div>
                      <div className="text-[10px] text-gray-500 mt-1">Top-tier tactical intelligence (about 2 cents per plan)</div>
                    </div>
                    <div className="bg-black/50 border border-white/10 p-3">
                      <div className="font-bold text-white mono">Anthropic Claude (3.5 Sonnet)</div>
                      <div className="text-gray-300 font-mono text-sm font-bold">~$0.02 - $0.035</div>
                      <div className="text-[10px] text-gray-500 mt-1">World-class copy and nuance (about 2.5 cents per plan)</div>
                    </div>
                  </div>
                </div>

                {/* Step-by-Step Provider Tutorial */}
                <div className="border-t border-white/10 pt-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="mono text-xs font-bold uppercase tracking-wider text-white">
                      STEP-BY-STEP TUTORIAL BY PROVIDER
                    </div>
                  </div>

                  {/* Provider Pills */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 mb-4">
                    {(['gemini', 'openai', 'anthropic', 'openrouter'] as Provider[]).map(p => (
                      <button
                        key={p}
                        onClick={() => setGuideProvider(p)}
                        className={cn(
                          "py-2 px-2 mono text-[10px] font-bold uppercase transition-all border text-center",
                          guideProvider === p
                            ? "border-[#00ffff] bg-[#00ffff]/10 text-[#00ffff]"
                            : "border-white/10 bg-black text-gray-400 hover:text-white hover:border-white/20"
                        )}
                      >
                        {p === 'gemini' ? 'Gemini (Free)' : p === 'openai' ? 'OpenAI' : p === 'anthropic' ? 'Anthropic' : 'OpenRouter'}
                      </button>
                    ))}
                  </div>

                  {/* Active Provider Steps Card */}
                  <div className="bg-black border border-[#00ffff]/30 p-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                      <div>
                        <span className="mono text-sm font-bold text-white uppercase">{PROVIDER_STEPS[guideProvider].title}</span>
                        <span className="ml-2 text-[10px] mono bg-[#00ffff]/10 text-[#00ffff] border border-[#00ffff]/30 px-2 py-0.5 uppercase">
                          {PROVIDER_STEPS[guideProvider].badge}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        {guideProvider === 'gemini' && (
                          <button
                            onClick={() => setShowAllPhotos(!showAllPhotos)}
                            className="text-[10px] mono text-gray-400 hover:text-[#00ffff] border border-white/20 px-2 py-1 flex items-center gap-1 transition-colors"
                          >
                            <Camera className="w-3 h-3" />
                            {showAllPhotos ? "Step Slider View" : "View All Photos"}
                          </button>
                        )}
                        <a
                          href={PROVIDER_STEPS[guideProvider].link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#00ffff] hover:underline mono text-xs flex items-center gap-1 font-bold"
                        >
                          Open Dashboard <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>

                    {/* GEMINI WITH AUTHENTIC REAL PHOTO WALKTHROUGH */}
                    {guideProvider === 'gemini' ? (
                      <div>
                        {!showAllPhotos ? (
                          /* Carousel / Step Slider View */
                          <div className="space-y-5">
                            {/* Step Selectors */}
                            <div className="grid grid-cols-3 gap-2">
                              {GEMINI_PHOTO_STEPS.map((s, idx) => (
                                <button
                                  key={idx}
                                  onClick={() => setGeminiStepIndex(idx)}
                                  className={cn(
                                    "p-2.5 text-left mono text-xs uppercase font-bold border transition-all flex flex-col sm:flex-row items-start sm:items-center gap-2",
                                    geminiStepIndex === idx
                                      ? "border-[#00ffff] bg-[#00ffff]/15 text-[#00ffff] shadow-[0_0_12px_rgba(0,255,255,0.2)]"
                                      : "border-white/10 bg-black/60 text-gray-400 hover:text-white hover:border-white/25"
                                  )}
                                >
                                  <span className={cn(
                                    "w-5 h-5 rounded-full flex items-center justify-center text-[10px] shrink-0 font-bold",
                                    geminiStepIndex === idx ? "bg-[#00ffff] text-black" : "bg-white/10 text-gray-400"
                                  )}>
                                    {idx + 1}
                                  </span>
                                  <span className="truncate text-[11px]">
                                    {idx === 0 ? "1. Console & Button" : idx === 1 ? "2. Copy Secret Key" : "3. Activate In App"}
                                  </span>
                                </button>
                              ))}
                            </div>

                            {/* Active Step Visual Card with Browser Chrome Frame */}
                            <div className="border border-white/20 bg-[#080808] p-4 md:p-5 space-y-4">
                              {/* Browser Chrome Header */}
                              <div className="flex items-center justify-between bg-black/80 border border-white/10 px-3 py-2 rounded-t text-xs mono text-gray-400">
                                <div className="flex items-center gap-2">
                                  <div className="flex items-center gap-1.5 mr-2">
                                    <span className="w-2.5 h-2.5 rounded-full bg-red-500/80 inline-block"></span>
                                    <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80 inline-block"></span>
                                    <span className="w-2.5 h-2.5 rounded-full bg-green-500/80 inline-block"></span>
                                  </div>
                                  <div className="flex items-center gap-1 text-[11px] bg-white/5 px-2.5 py-0.5 rounded border border-white/10 text-gray-300">
                                    <Lock className="w-3 h-3 text-green-400" />
                                    <span className="font-mono truncate max-w-[200px] sm:max-w-md">
                                      {GEMINI_PHOTO_STEPS[geminiStepIndex].url}
                                    </span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-3">
                                  <span className="hidden sm:inline text-[10px] text-[#00ffff] font-bold">
                                    {GEMINI_PHOTO_STEPS[geminiStepIndex].badge}
                                  </span>
                                  <button
                                    onClick={() => setLightboxImage({
                                      src: GEMINI_PHOTO_STEPS[geminiStepIndex].image,
                                      title: GEMINI_PHOTO_STEPS[geminiStepIndex].title,
                                      alt: GEMINI_PHOTO_STEPS[geminiStepIndex].alt
                                    })}
                                    className="text-gray-300 hover:text-[#00ffff] flex items-center gap-1 text-[11px] mono border border-white/20 px-2 py-0.5 rounded transition-colors"
                                    title="Click to Zoom Fullscreen"
                                  >
                                    <Maximize2 className="w-3 h-3" />
                                    <span className="hidden sm:inline">Zoom</span>
                                  </button>
                                </div>
                              </div>

                              {/* Large High-Res Screenshot Frame */}
                              <div 
                                onClick={() => setLightboxImage({
                                  src: GEMINI_PHOTO_STEPS[geminiStepIndex].image,
                                  title: GEMINI_PHOTO_STEPS[geminiStepIndex].title,
                                  alt: GEMINI_PHOTO_STEPS[geminiStepIndex].alt
                                })}
                                className="group relative overflow-hidden rounded-b border border-white/15 bg-black cursor-zoom-in"
                              >
                                <img
                                  src={GEMINI_PHOTO_STEPS[geminiStepIndex].image}
                                  alt={GEMINI_PHOTO_STEPS[geminiStepIndex].alt}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-auto aspect-video object-contain bg-black/90 transition-transform duration-300 group-hover:scale-[1.015]"
                                />
                                <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 backdrop-blur-sm border border-[#00ffff]/40 text-[#00ffff] mono text-[10px] px-2.5 py-1 flex items-center gap-1 pointer-events-none">
                                  <Maximize2 className="w-3 h-3" /> Click to view full high-res photo
                                </div>
                              </div>

                              {/* Step Title & Guidance Details */}
                              <div className="space-y-3 pt-2">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <h4 className="mono text-sm md:text-base font-bold text-white uppercase flex items-center gap-2">
                                    <span className="text-[#00ffff]">▶</span> {GEMINI_PHOTO_STEPS[geminiStepIndex].title}
                                  </h4>
                                  <span className="mono text-[10px] bg-white/10 text-gray-300 px-2 py-0.5">
                                    STEP {geminiStepIndex + 1} OF 3
                                  </span>
                                </div>
                                <p className="text-xs md:text-sm text-gray-300 leading-relaxed">
                                  {GEMINI_PHOTO_STEPS[geminiStepIndex].subtitle}
                                </p>

                                {/* Action Checklist */}
                                <div className="bg-black/60 border border-white/10 p-3 space-y-1.5">
                                  <span className="text-[10px] mono uppercase tracking-wider text-[#00ffff] font-bold block mb-1">
                                    KEY ACTIONS IN THIS STEP:
                                  </span>
                                  {GEMINI_PHOTO_STEPS[geminiStepIndex].highlights.map((hl, hIdx) => (
                                    <div key={hIdx} className="flex items-start gap-2 text-xs text-gray-300">
                                      <CheckCircle2 className="w-3.5 h-3.5 text-[#00ffff] shrink-0 mt-0.5" />
                                      <span>{hl}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Navigation Controls */}
                              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
                                <button
                                  onClick={() => setGeminiStepIndex(Math.max(0, geminiStepIndex - 1))}
                                  disabled={geminiStepIndex === 0}
                                  className="mono text-xs text-gray-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none flex items-center gap-1 px-3 py-2 border border-white/10 hover:border-white/30"
                                >
                                  <ChevronLeft className="w-4 h-4" /> Previous Step
                                </button>

                                <div className="flex items-center gap-2">
                                  {geminiStepIndex < 2 ? (
                                    <button
                                      onClick={() => setGeminiStepIndex(geminiStepIndex + 1)}
                                      className="mono text-xs bg-white/10 hover:bg-white/20 text-white font-bold px-4 py-2 border border-white/20 flex items-center gap-1.5 transition-colors"
                                    >
                                      Next Step <ChevronRight className="w-4 h-4" />
                                    </button>
                                  ) : (
                                    <button
                                      onClick={() => selectProviderFromGuide('gemini')}
                                      className="mono text-xs bg-[#00ffff] hover:bg-white text-black font-bold px-4 py-2 transition-colors flex items-center gap-1.5 shadow-[0_0_15px_rgba(0,255,255,0.4)]"
                                    >
                                      Done! Enter Gemini Key Now →
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        ) : (
                          /* View All 3 Photos Stacked Layout */
                          <div className="space-y-8">
                            {GEMINI_PHOTO_STEPS.map((s, idx) => (
                              <div key={idx} className="border border-white/15 bg-[#080808] p-4 md:p-5 space-y-3">
                                <div className="flex items-center justify-between text-xs mono text-gray-400 border-b border-white/10 pb-2">
                                  <span className="text-[#00ffff] font-bold flex items-center gap-1.5">
                                    <span className="w-5 h-5 rounded-full bg-[#00ffff] text-black text-[10px] flex items-center justify-center font-bold">
                                      {s.step}
                                    </span>
                                    {s.title}
                                  </span>
                                  <span className="text-[10px] bg-white/10 px-2 py-0.5">{s.badge}</span>
                                </div>
                                <div 
                                  onClick={() => setLightboxImage({ src: s.image, title: s.title, alt: s.alt })}
                                  className="relative overflow-hidden rounded border border-white/15 bg-black cursor-zoom-in group"
                                >
                                  <img
                                    src={s.image}
                                    alt={s.alt}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-auto aspect-video object-contain group-hover:scale-[1.01] transition-transform duration-200"
                                  />
                                  <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 border border-[#00ffff]/40 text-[#00ffff] mono text-[10px] px-2 py-1 flex items-center gap-1">
                                    <Maximize2 className="w-3 h-3" /> Zoom photo
                                  </div>
                                </div>
                                <p className="text-xs md:text-sm text-gray-300 leading-relaxed font-sans">{s.subtitle}</p>
                                <div className="bg-black/60 border border-white/10 p-3 space-y-1">
                                  {s.highlights.map((hl, hIdx) => (
                                    <div key={hIdx} className="flex items-start gap-2 text-xs text-gray-300">
                                      <CheckCircle2 className="w-3.5 h-3.5 text-[#00ffff] shrink-0 mt-0.5" />
                                      <span>{hl}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                            <div className="pt-2 flex justify-end">
                              <button
                                onClick={() => selectProviderFromGuide('gemini')}
                                className="bg-[#00ffff] text-black font-mono font-bold text-xs uppercase px-5 py-2.5 hover:bg-white transition-colors shadow-[0_0_15px_rgba(0,255,255,0.3)]"
                              >
                                Use Google Gemini & Enter Key →
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      /* OTHER PROVIDERS (TEXT STEPS) */
                      <div className="space-y-4">
                        <div className="space-y-3 text-xs">
                          {PROVIDER_STEPS[guideProvider].steps.map((step, idx) => (
                            <div key={idx} className="flex items-start gap-3">
                              <div className="w-5 h-5 rounded-full bg-[#00ffff]/10 border border-[#00ffff]/40 text-[#00ffff] mono font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                                {idx + 1}
                              </div>
                              <p className="text-gray-300 leading-relaxed">{step}</p>
                            </div>
                          ))}
                        </div>

                        {/* Hint to check Gemini photos */}
                        <div className="bg-[#00ffff]/5 border border-[#00ffff]/20 p-2.5 flex items-center justify-between text-[11px] text-gray-400">
                          <span>Looking for a visual photo tutorial?</span>
                          <button
                            onClick={() => setGuideProvider('gemini')}
                            className="text-[#00ffff] hover:underline mono font-bold flex items-center gap-1"
                          >
                            <Camera className="w-3 h-3" /> View Gemini Photos →
                          </button>
                        </div>

                        <div className="pt-2 flex justify-end">
                          <button
                            onClick={() => selectProviderFromGuide(guideProvider)}
                            className="bg-[#00ffff] text-black font-mono font-bold text-xs uppercase px-4 py-2 hover:bg-white transition-colors"
                          >
                            Use {PROVIDER_STEPS[guideProvider].title} & Enter Key →
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Spending Cap Advice */}
                <div className="text-[11px] text-gray-500 font-mono border-t border-white/10 pt-3 flex items-center gap-2">
                  <span>💡 Tip: Set a $5.00 monthly spending limit in your provider console to guarantee zero unexpected costs.</span>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}

      {/* FULLSCREEN HIGH-RES LIGHTBOX MODAL */}
      {lightboxImage && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-[300] bg-black/95 backdrop-blur-md flex flex-col p-4 md:p-8"
        >
          <div className="flex items-center justify-between pb-4 border-b border-white/15 text-white">
            <div className="flex items-center gap-3">
              <span className="mono text-xs md:text-sm font-bold text-[#00ffff] uppercase">
                {lightboxImage.title}
              </span>
              <span className="text-gray-400 text-xs hidden sm:inline">
                · High-Resolution Full View (Click anywhere outside or press ESC to close)
              </span>
            </div>
            <button
              onClick={() => setLightboxImage(null)}
              className="p-2 text-gray-400 hover:text-white bg-white/10 hover:bg-white/20 rounded transition-colors"
              aria-label="Close fullscreen image"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div 
            onClick={(e) => e.stopPropagation()}
            className="flex-1 flex items-center justify-center p-2 overflow-hidden"
          >
            <img
              src={lightboxImage.src}
              alt={lightboxImage.alt}
              referrerPolicy="no-referrer"
              className="max-w-full max-h-[85vh] object-contain rounded border border-white/20 shadow-[0_0_50px_rgba(0,0,0,0.9)]"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

