import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { WheelPicker } from './WheelPicker';
import { generateLaunchPlan, type PlanDay } from '../services/aiService';
import { PlanDisplay } from './PlanDisplay';
import { Loader2, AlertTriangle, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { getActiveLlmSettings } from '../lib/storage';

const TARGET_USERS = ["Indie Hackers", "Solopreneurs", "SMBs", "Devs", "Creators", "Agencies", "Custom Audience"];
const NICHES = ["Fintech", "AI Tools", "Productivity", "Social Automation", "E-com", "DevTools", "Custom Niche"];
const PRICING = ["Freemium", "Free", "$9/mo", "$29/mo", "$99/mo", "Custom"];
const GOALS_LIST = ["100 users Week 1", "$1k MRR", "Complete Product Hunt Launch", "Feedback Loop", "Viral Growth", "First Paying Customer"];
const PLAN_LENGTHS = ["7", "10"];
const BRAND_STYLES = ["Ride or Die (neon)", "Minimal Clean", "Corporate Pro", "Playful & Bold", "Brutalist"];
const CHANNELS = ["Reddit", "X/Twitter", "Product Hunt", "Hacker News", "IndieHackers", "Email", "Discord", "LinkedIn", "Bluesky", "Custom Channel"];

export function Wizard({ onRequestSettings }: { onRequestSettings?: () => void }) {
  const [step, setStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [plan, setPlan] = useState<PlanDay[] | null>(null);
  const [wizardError, setWizardError] = useState<string | null>(null);

  // Form State
  const [productDescription, setProductDescription] = useState("");
  const [targetUsers, setTargetUsers] = useState<string[]>([TARGET_USERS[0]]);
  const [niche, setNiche] = useState<string[]>([NICHES[0]]);
  
  const [pricingModel, setPricingModel] = useState<string[]>([PRICING[1]]);
  const [goals, setGoals] = useState<string[]>([]);
  const [planLength, setPlanLength] = useState<string[]>([PLAN_LENGTHS[0]]);
  
  const [brandStyle, setBrandStyle] = useState<string[]>([BRAND_STYLES[0]]);
  
  const [channels, setChannels] = useState<string[]>([]);
  const [budget, setBudget] = useState<number>(0);

  const nextStep = () => {
    if (!validationError) {
      setStep(s => Math.min(4, s + 1));
      setWizardError(null);
    }
  };
  const prevStep = () => {
    setStep(s => Math.max(1, s - 1));
    setWizardError(null);
  };

  const getValidationMessage = () => {
    if (step === 1 && !productDescription.trim()) return "ENTER PAYLOAD DESCRIPTION TO CONTINUE";
    if (step === 2 && goals.length === 0) return "SELECT AT LEAST ONE OBJECTIVE TO CONTINUE";
    if (step === 4 && channels.length === 0) return "SELECT AT LEAST ONE CHANNEL TO CONTINUE";
    return null;
  };

  const validationError = getValidationMessage();

  const handleGenerate = async () => {
    setWizardError(null);
    const settings = getActiveLlmSettings();
    if (!settings.apiKey || !settings.apiKey.trim()) {
      setWizardError("Add your provider API key to generate your launch plan.");
      if (onRequestSettings) onRequestSettings();
      return;
    }

    setIsGenerating(true);
    try {
      const generatedPlan = await generateLaunchPlan({
        productDescription,
        targetUsers,
        niche: niche[0],
        pricingModel: pricingModel[0],
        goals,
        planLength: planLength[0],
        brandStyle: brandStyle[0],
        channels,
        budget
      });
      setPlan(generatedPlan);
    } catch (err: any) {
      setWizardError(`PLAN GENERATION FAILED: ${err.message}. Your configuration has been preserved. Check your API settings and try again.`);
      if (err.message === "invalid/unauthorized key" && onRequestSettings) {
        onRequestSettings();
      }
    } finally {
      setIsGenerating(false);
    }
  };

  if (plan) {
    return (
      <PlanDisplay 
        plan={plan} 
        productName={productDescription || "Your MVP"} 
        niche={niche[0] || "General"}
        pricingModel={pricingModel[0] || "Freemium"}
        channelsCount={channels.length}
        budget={budget}
        onRestart={() => { setPlan(null); setStep(1); }}
      />
    );
  }

  // Progress calculations
  const progressPercent = ((step - 1) / 3) * 100;

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center min-h-[80vh]">
      
      {/* Header / Progress */}
      <div className="w-full mb-0 flex flex-col items-center relative z-10">
        <div className="relative w-28 h-28 mb-4">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" fill="none" stroke="#222" strokeWidth="2" />
            <motion.circle 
              cx="50" cy="50" r="45" fill="none" 
              stroke="url(#gradient)" 
              strokeWidth="4"
              className="animate-pulse-glow"
              strokeDasharray={2 * Math.PI * 45}
              initial={{ strokeDashoffset: 2 * Math.PI * 45 }}
              animate={{ strokeDashoffset: (2 * Math.PI * 45) * (1 - progressPercent / 100) }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
            />
            <defs>
              <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ff00ff" />
                <stop offset="100%" stopColor="#00ffff" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-3xl font-black text-white neon-glow-cyan glitch-hover" data-text={`0${step}`}>0{step}</span>
          </div>
        </div>
        <h1 className="mono text-xs opacity-60 tracking-[0.2em] font-bold text-[#00ffff]">
          {step === 1 && "SYSTEM: IDENTITY SEQUENCE"}
          {step === 2 && "SYSTEM: BUSINESS LOGIC"}
          {step === 3 && "SYSTEM: VIBE PROTOCOL"}
          {step === 4 && "SYSTEM: WAR ROOM CONFIG"}
        </h1>
        {/* HUD Trace line */}
        <div className="w-px h-12 bg-gradient-to-b from-[#00ffff]/60 to-transparent mt-4 relative z-0"></div>
      </div>

      {/* Error Panel */}
      <AnimatePresence>
        {wizardError && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full max-w-2xl bg-red-950/40 border border-red-500/50 p-4 mb-8 relative flex items-start gap-3"
          >
            <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-red-400 font-mono text-sm leading-relaxed">{wizardError}</p>
            </div>
            <button 
              onClick={() => setWizardError(null)}
              className="text-red-500/50 hover:text-red-400 transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading Overlay */}
      <AnimatePresence>
        {isGenerating && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex flex-col items-center justify-center p-4"
          >
            <div className="relative w-24 h-24 mb-10 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border border-[#00ffff] animate-ping opacity-50"></div>
              <div className="absolute inset-2 rounded-full border-4 border-[#00ffff]/30"></div>
              <div className="absolute inset-2 rounded-full border-4 border-t-[#00ffff] border-l-[#00ffff] animate-spin shadow-[0_0_20px_rgba(0,255,255,0.5)]"></div>
            </div>
            <div className="mono text-[#00ffff] text-sm md:text-base tracking-[0.3em] uppercase font-bold text-center animate-pulse drop-shadow-[0_0_10px_rgba(0,255,255,0.8)]">
              COMPILING LAUNCH PROTOCOL...
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Steps Container */}
      <div className="w-full relative min-h-[400px] glass-card p-12 overflow-hidden flex flex-col mt-[-1px] z-20">
        <div className="hud-corner hud-corner-tl" />
        <div className="hud-corner hud-corner-tr" />
        <div className="hud-corner hud-corner-bl" />
        <div className="hud-corner hud-corner-br" />
        <div className="hud-scanline" />
        
        {/* Subtle active zone glow inside the card */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,255,255,0.02)_0%,transparent_70%)] pointer-events-none" />
        
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8 w-full"
            >
              <div className="space-y-2">
                <label className="mono text-xs opacity-60 block text-center">What's the Payload? (100 chars max)</label>
                <div className="relative">
                  <textarea 
                    value={productDescription}
                    onChange={(e) => setProductDescription(e.target.value.slice(0, 100))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                        e.preventDefault();
                        if (!validationError) nextStep();
                      }
                    }}
                    placeholder="AI trading bot for crypto degenerates..."
                    className="w-full bg-[#050505] border border-white/20 p-6 text-white text-lg focus:outline-none focus:border-[#00ffff] focus:ring-1 focus:ring-[#00ffff] resize-none h-32 text-center shadow-[inset_0_0_20px_rgba(0,0,0,0.8)] transition-all"
                  />
                  <div className="absolute bottom-4 right-4 mono text-[10px] opacity-60">
                    {productDescription.length}/100
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="mono text-xs opacity-60 block text-center">Target Degens (Pick 1-2)</label>
                <WheelPicker options={TARGET_USERS} value={targetUsers} onChange={setTargetUsers} multiple max={2} />
              </div>

              <div className="space-y-2">
                <label className="mono text-xs opacity-60 block text-center">Niche Vector</label>
                <WheelPicker options={NICHES} value={niche} onChange={setNiche} />
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8 w-full"
            >
              <div className="space-y-2">
                <label className="mono text-xs opacity-60 block text-center">Extraction Model</label>
                <WheelPicker options={PRICING} value={pricingModel} onChange={setPricingModel} />
              </div>

              <div className="space-y-4">
                <label className="mono text-xs opacity-60 block text-center">Primary Objectives (Max 3)</label>
                <div className="grid grid-cols-2 gap-3">
                  {GOALS_LIST.map(g => {
                    const isSelected = goals.includes(g);
                    return (
                      <button
                        key={g}
                        onClick={() => {
                          if (isSelected) {
                            setGoals(goals.filter(x => x !== g));
                          } else if (goals.length < 3) {
                            setGoals([...goals, g]);
                          }
                        }}
                        className={cn(
                          "py-3 px-4 bg-[#0a0a0a] text-sm font-bold transition-all border border-solid shadow-[inset_0_0_10px_rgba(0,0,0,0.5)]",
                          isSelected 
                            ? "border-[#00ffff] text-[#00ffff] box-shadow-[0_0_15px_rgba(0,255,255,0.4),inset_0_0_15px_rgba(0,255,255,0.2)] bg-[#00ffff]/5" 
                            : "border-white/20 text-gray-400 hover:border-white/40 hover:text-white"
                        )}
                      >
                        {g}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="space-y-2 pt-4">
                <label className="mono text-xs opacity-60 block text-center">Operation Duration (Days)</label>
                <WheelPicker options={PLAN_LENGTHS} value={planLength} onChange={setPlanLength} />
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-12 w-full"
            >
              <div className="space-y-2">
                <label className="mono text-xs opacity-60 block text-center">Brand Aesthetics</label>
                <WheelPicker options={BRAND_STYLES} value={brandStyle} onChange={setBrandStyle} />
              </div>

              <div className="flex justify-center">
                <div className={cn(
                  "w-64 h-32 glass-card flex items-center justify-center font-bold text-xl uppercase tracking-widest transition-all duration-500",
                  brandStyle[0] === "Ride or Die (neon)" ? "border-[#ff00ff] border-2 text-white bg-gradient-to-br from-[#0a0a0a] to-[#1a0a1a] shadow-[inset_0_0_20px_rgba(255,0,255,0.2),0_0_20px_rgba(255,0,255,0.3)]" :
                  brandStyle[0] === "Minimal Clean" ? "border-gray-500 text-gray-300 bg-black shadow-none font-sans lowercase" :
                  brandStyle[0] === "Corporate Pro" ? "border-blue-500 text-blue-100 bg-slate-900 font-sans tracking-normal" :
                  brandStyle[0] === "Playful & Bold" ? "border-yellow-400 text-yellow-400 bg-black font-sans shadow-[4px_4px_0_#eab308]" :
                  "border-white text-white bg-black rounded-none border-4 font-mono" // Brutalist
                )}>
                  {brandStyle[0]}
                </div>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div 
              key="step4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-12 w-full"
            >
              <div className="space-y-4">
                <label className="mono text-xs opacity-60 block text-center">Blitzkrieg Channels (Max 5)</label>
                <div className="flex flex-wrap justify-center gap-3">
                  {CHANNELS.map(c => {
                    const isSelected = channels.includes(c);
                    return (
                      <button
                        key={c}
                        onClick={() => {
                          if (isSelected) {
                            setChannels(channels.filter(x => x !== c));
                          } else if (channels.length < 5) {
                            setChannels([...channels, c]);
                          }
                        }}
                        className={cn(
                          "py-2 px-6 bg-[#0a0a0a] text-sm font-bold transition-all border border-solid shadow-[inset_0_0_10px_rgba(0,0,0,0.5)]",
                          isSelected 
                            ? "border-[#ff00ff] text-[#ff00ff] box-shadow-[0_0_15px_rgba(255,0,255,0.4),inset_0_0_15px_rgba(255,0,255,0.2)] bg-[#ff00ff]/5" 
                            : "border-white/20 text-gray-400 hover:border-white/40 hover:text-white"
                        )}
                      >
                        {c}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="space-y-6 pt-4">
                <label className="mono text-xs opacity-60 block text-center">War Chest Budget: ${budget}</label>
                <input 
                  type="range" 
                  min="0" 
                  max="500" 
                  step="50"
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="w-full accent-neon-cyan h-2 bg-[#1a1a1a] rounded-lg appearance-none cursor-pointer outline-none border border-white/20"
                />
                <div className="flex justify-between mono text-[10px] opacity-60">
                  <span>$0 (Bootstrap)</span>
                  <span>$250</span>
                  <span>$500+ (Baller)</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation Controls */}
      <div className="w-full mt-8 flex items-center justify-between border-t border-white/10 pt-8 relative z-50">
        <button 
          onClick={prevStep}
          className={cn(
            "mono text-sm opacity-60 hover:opacity-100 transition-opacity flex items-center gap-2 focus:outline-none focus:ring-1 focus:ring-white/50 p-2 rounded-sm",
            step === 1 ? "invisible pointer-events-none" : ""
          )}
        >
          <span className="text-xl">←</span> ESC / RETREAT
        </button>

        <div className="flex flex-col items-end pointer-events-auto relative">
          <AnimatePresence>
            {validationError && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="absolute -top-7 right-0 text-[#00ffff]/60 mono text-[10px] uppercase font-bold tracking-[0.1em] text-right flex items-center gap-2 whitespace-nowrap"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-[#00ffff]/40 animate-pulse"></div>
                SYSTEM HALT: {validationError}
              </motion.div>
            )}
          </AnimatePresence>

          {step < 4 ? (
            <button 
              onClick={nextStep}
              disabled={!!validationError}
              className="bg-[#00ffff]/10 border border-[#00ffff] text-[#00ffff] text-lg mono py-4 px-12 hover:bg-[#00ffff] hover:text-black transition-all flex items-center gap-4 uppercase font-black disabled:opacity-50 disabled:border-[#00ffff]/20 disabled:text-[#00ffff]/50 disabled:shadow-[inset_0_0_10px_rgba(0,255,255,0.02)] disabled:bg-transparent disabled:hover:bg-transparent disabled:hover:text-[#00ffff]/50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(0,255,255,0.15)] hover:shadow-[0_0_30px_rgba(0,255,255,0.5)] rounded-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#00ffff] focus:ring-offset-2 focus:ring-offset-black"
            >
              ADVANCE <span className="text-xl">→</span>
            </button>
          ) : (
            <div className="flex flex-col items-center">
              <button 
                onClick={handleGenerate}
                disabled={isGenerating || !!validationError}
                className="bg-[#ff00ff]/10 border border-[#ff00ff] text-[#ff00ff] text-lg mono py-4 px-12 hover:bg-[#ff00ff] hover:text-black transition-all flex items-center justify-center gap-4 uppercase font-black disabled:opacity-50 disabled:border-[#ff00ff]/20 disabled:text-[#ff00ff]/50 disabled:shadow-[inset_0_0_10px_rgba(255,0,255,0.02)] disabled:bg-transparent disabled:hover:bg-transparent disabled:hover:text-[#ff00ff]/50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(255,0,255,0.15)] hover:shadow-[0_0_30px_rgba(255,0,255,0.5)] rounded-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#ff00ff] focus:ring-offset-2 focus:ring-offset-black w-full"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    INITIATING...
                  </>
                ) : (
                  <>IGNITE DEPLOYMENT</>
                )}
              </button>
              <div className="mt-4 text-center text-[10px] mono text-gray-500 uppercase tracking-[0.2em] font-bold">
                BYOK (BRING YOUR OWN KEY) ENABLED VIA SETTINGS MENU
              </div>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
