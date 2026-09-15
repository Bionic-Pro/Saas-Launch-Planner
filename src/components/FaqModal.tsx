import { X, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { cn } from '../lib/utils';

interface FaqItem {
  q: string;
  a: string;
}

const FAQS: FaqItem[] = [
  {
    q: "WHAT IS SAAS LAUNCH PLANNER?",
    a: "An AI-powered tactical execution engine that takes a product idea and generates a personalized 7- or 10-day execution protocol. It provides exact, channel-specific tasks (Reddit, X/Twitter, Product Hunt, etc.), daily KPIs, and content angles without generic fluff."
  },
  {
    q: "WHAT IS AN API KEY & WHY DO I NEED ONE?",
    a: "An API key is a secure digital passcode provided by AI companies (Google, OpenAI, Anthropic, OpenRouter) that allows this app to request plan generations directly from their neural models.\n\nSaaS Launch Planner uses a \"Bring Your Own Key\" (BYOK) model. We don't charge you a $20–$50/mo subscription or mark up generation fees. The software is 100% free; you connect your own provider key and pay only the exact fraction of a cent per generation directly to the provider (or use Google's 100% Free Tier)."
  },
  {
    q: "HOW MUCH WILL I BE CHARGED? (PRICING & FREE TIERS)",
    a: "Plan generations consume roughly 800 input tokens and 1,800 output tokens. Real estimated costs per generated plan:\n\n• Google Gemini: $0.00 (100% FREE on Google AI Studio's Free Tier with up to 15 requests per minute, no credit card required to start).\n• OpenAI (GPT-4o-mini): ~$0.001 to $0.002 per plan (around 1/10th of a single cent).\n• OpenAI (GPT-4o): ~$0.015 to $0.03 per plan (around 2 cents).\n• Anthropic Claude (3.5 Sonnet): ~$0.02 to $0.035 per plan (around 2.5 cents).\n• OpenRouter: Free tier models available at $0.00, or raw pass-through rates.\n\nYou only pay for what you generate. There are zero recurring monthly charges from this app."
  },
  {
    q: "WHY DOESN'T MY CHATGPT PLUS OR CLAUDE PRO SUBSCRIPTION WORK?",
    a: "ChatGPT Plus ($20/mo) and Claude Pro ($20/mo) are consumer web interface subscriptions. AI providers treat their developer APIs as a completely separate service with usage-based token billing.\n\nTo use OpenAI or Anthropic in third-party tools, you need an account on their developer platform (platform.openai.com or console.anthropic.com) with a small credit balance (e.g. $5.00), even if you already subscribe to ChatGPT Plus or Claude Pro. If you want a completely free option, use Google Gemini via Google AI Studio."
  },
  {
    q: "STEP-BY-STEP: HOW DO I GET AN API KEY?",
    a: "• GOOGLE GEMINI (Recommended - Free):\n1. Visit aistudio.google.com/app/apikey and sign in with Google.\n2. Click \"Create API key\" (takes 3 seconds).\n3. Copy the key starting with AIzaSy...\n4. In this app, click the Key icon (top right), select Google Gemini, paste, and click \"SYNC TARGET\".\n\n• OPENAI:\n1. Visit platform.openai.com and sign in.\n2. Go to Settings > Billing and add a $5 prepaid balance.\n3. Click API Keys > \"Create new secret key\" (starts with sk-proj-...).\n4. In this app, select OpenAI, paste, and click \"SYNC TARGET\".\n\n• ANTHROPIC CLAUDE:\n1. Visit console.anthropic.com and sign in.\n2. Go to Plans & Billing and add a $5 credit balance.\n3. Click API Keys > \"Create Key\" (starts with sk-ant-...).\n4. In this app, select Anthropic Claude, paste, and click \"SYNC TARGET\".\n\n• OPENROUTER:\n1. Visit openrouter.ai/keys and sign in.\n2. Click \"Create Key\" and paste it into this app under OpenRouter."
  },
  {
    q: "HOW DO I SET SPENDING LIMITS & PREVENT SURPRISE CHARGES?",
    a: "All developer platforms allow you to set strict budget safeguards:\n\n• OpenAI: Go to Settings > Billing > Limits and set a \"Hard Limit\" of $5.00/month. The API will immediately reject requests if you hit $5.\n• Anthropic: Works on prepaid credits. If you deposit $5.00, it cannot charge you a penny more once the $5 is exhausted.\n• Google Gemini: The free tier has zero billing enabled by default."
  },
  {
    q: "IS MY API KEY SECURE?",
    a: "Yes. Your API key is stored locally in your browser's localStorage (or sessionStorage if you uncheck \"Remember on device\"). SaaS Launch Planner has zero remote databases, zero tracking analytics, and never logs your keys or prompts. You can wipe your key at any moment by clicking \"Forget saved key\" in the settings modal."
  },
  {
    q: "HOW DO I EXPORT MY PLAN?",
    a: "You can click 'COPY TO CLIPBOARD' for the full Markdown protocol, or click 'PRINT / SAVE AS PDF' to trigger a clean, printer-optimized document layout formatted for sharing with your team or investors."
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
                        <div className="p-4 pt-0 text-sm text-gray-400 font-sans leading-relaxed whitespace-pre-line">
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
