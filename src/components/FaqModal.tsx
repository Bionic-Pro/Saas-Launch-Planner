import { X, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { cn } from '../lib/utils';

const FAQS = [
  {
    q: "WHAT IS SAAS LAUNCH PLANNER?",
    a: "An AI-powered tactical execution engine that takes a loose product idea and generates a rigid 7-day launch protocol. No fluff, just exact tasks with channel-specific targeting."
  },
  {
    q: "HOW DOES IT GENERATE THE PLAN?",
    a: "It consumes your specific niche, target audience, pricing, and marketing channels, then feeds them into an advanced LLM (Gemini 3.1 Pro by default) utilizing a specialized \"ride or die\" Indie Hacker prompt architecture."
  },
  {
    q: "CAN I USE MY OWN API KEY?",
    a: "Yes. Click the API Connection (Key) icon in the navigation bar to inject your own API key. You can choose from Google Gemini, OpenAI, Anthropic, or OpenRouter."
  },
  {
    q: "IS MY API KEY SECURE?",
    a: "Yes. Custom API keys are stored exclusively in your browser's local storage and are only sent directly to the respective API providers via secure fetch requests."
  },
  {
    q: "CAN I EDIT THE GENERATED PLAN?",
    a: "Absolutely. Once the plan generates, look for the 'EDIT PLAN INLINE' button on the launch protocol screen. You can type instructions to override or pivot the plan dynamically."
  },
  {
    q: "HOW DO I EXPORT MY PLAN?",
    a: "You can copy the raw text format containing all constraints to your clipboard, or hit the 'DOWNLOAD PDF' action which triggers a clean browser print layout."
  }
];

export function FaqModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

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
            className="w-full max-w-2xl bg-[#050505] border border-[#ff00ff]/40 p-6 md:p-8 flex flex-col relative shadow-[0_0_30px_rgba(255,0,255,0.15)] max-h-[85vh] overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-4 z-10 bg-gradient-to-bl from-[#050505] via-[#050505] to-transparent">
              <button 
                onClick={onClose}
                className="text-gray-500 hover:text-[#ff00ff] transition-colors bg-[#050505]"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex items-center gap-3 mb-8 border-b border-white/10 pb-4 pr-10">
              <HelpCircle className="w-6 h-6 text-[#ff00ff]" />
              <h3 className="mono text-2xl font-bold uppercase text-white drop-shadow-[0_0_8px_rgba(255,0,255,0.4)]">
                OPERATIONAL DATA
              </h3>
            </div>

            <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar">
              {FAQS.map((faq, i) => (
                <div 
                  key={i} 
                  className={cn(
                    "border transition-all duration-300",
                    openIndex === i ? "border-[#ff00ff]/40 bg-[#ff00ff]/5" : "border-white/10 bg-black hover:border-white/20"
                  )}
                >
                  <button 
                    onClick={() => setOpenIndex(openIndex === i ? null : i)}
                    className="w-full text-left p-4 flex items-center justify-between focus:outline-none"
                  >
                    <span className={cn("mono text-sm tracking-widest font-bold", openIndex === i ? "text-[#ff00ff]" : "text-gray-300")}>
                      {faq.q}
                    </span>
                    {openIndex === i ? <ChevronUp className="w-4 h-4 text-[#ff00ff]" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
                  </button>
                  
                  <AnimatePresence>
                    {openIndex === i && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="p-4 pt-0 text-sm text-gray-400 font-sans leading-relaxed">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
            
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
