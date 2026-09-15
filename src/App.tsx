import { useState } from 'react';
import { Wizard } from './components/Wizard';
import { SettingsModal } from './components/SettingsModal';
import { FaqModal } from './components/FaqModal';
import { HelpCircle, Key, BookOpen } from 'lucide-react';

export default function App() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<'connection' | 'guide'>('connection');
  const [isFaqOpen, setIsFaqOpen] = useState(false);

  const openSettings = (tab: 'connection' | 'guide' = 'connection') => {
    setSettingsTab(tab);
    setIsSettingsOpen(true);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#0a0a0a] text-white selection:bg-neon-magenta selection:text-white pb-20">
      <nav className="h-20 flex items-center justify-between px-6 md:px-10 border-b border-white/10 bg-[#0a0a0a]/80 backdrop-blur-sm sticky top-0 z-50 print:hidden">
        <div className="flex items-center gap-4">
          <h1 className="text-lg md:text-xl font-bold uppercase tracking-[0.2em] text-white flex items-center gap-2">
            <span className="text-neon-cyan glitch-hover" data-text="SAAS LAUNCH">SAAS LAUNCH</span>
            <span className="opacity-50 line-through decoration-neon-magenta hidden sm:inline"> // PLANNER</span>
          </h1>
        </div>
        
        <div className="flex items-center gap-3 md:gap-4">
          <button 
            onClick={() => openSettings('guide')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono border border-white/10 hover:border-[#00ffff]/50 text-gray-300 hover:text-[#00ffff] bg-black/40 transition-colors focus:outline-none"
            aria-label="API Key & Pricing Guide"
            title="API Key Guide & Pricing Breakdown"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#00ffff]" />
            <span className="hidden sm:inline">API GUIDE</span>
          </button>
          <button 
            onClick={() => setIsFaqOpen(true)}
            className="p-2 text-gray-400 hover:text-[#ff00ff] transition-colors focus:outline-none"
            aria-label="FAQ"
            title="Operational Data (FAQ)"
          >
            <HelpCircle className="w-5 h-5" />
          </button>
          <button 
            onClick={() => openSettings('connection')}
            className="p-2 text-gray-400 hover:text-[#00ffff] transition-colors focus:outline-none"
            aria-label="API Settings"
            title="API Connection Injection"
          >
            <Key className="w-5 h-5" />
          </button>
        </div>
      </nav>
      
      <main className="flex-1 container mx-auto px-4 pt-10 flex flex-col">
        <div className="bg-[#ff00ff]/10 border border-[#ff00ff]/40 text-[#ff00ff] text-center p-3 mb-8 mono text-[10px] md:text-xs uppercase tracking-widest font-bold flex flex-wrap items-center justify-center gap-2 md:gap-4 print:hidden">
          <div className="flex items-center gap-2">
            <Key className="w-4 h-4 text-[#00ffff]" /> 
            <span>FREE APP · BRING YOUR OWN API KEY (BYOK) FOR AI GENERATION</span>
          </div>
          <button 
            onClick={() => openSettings('guide')}
            className="text-white hover:text-[#00ffff] underline transition-colors focus:outline-none ml-1"
          >
            [HOW IT WORKS · PRICING & STEP-BY-STEP GUIDE]
          </button>
        </div>
        <Wizard onRequestSettings={() => openSettings('connection')} />
      </main>

      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        initialTab={settingsTab}
      />
      <FaqModal isOpen={isFaqOpen} onClose={() => setIsFaqOpen(false)} />

      {/* Grid Background Effect */}

      <div className="fixed inset-0 z-[-1] pointer-events-none opacity-[0.03] overflow-hidden">
        <div 
          className="absolute inset-[-32px] animate-grid-drift"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255, 255, 255, 1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255, 255, 255, 1) 1px, transparent 1px)
            `,
            backgroundSize: '32px 32px'
          }}
        />
      </div>
      <div className="fixed inset-0 z-[-1] pointer-events-none bg-[radial-gradient(ellipse_at_center,transparent_0%,#0a0a0a_80%)]" />
    </div>
  );
}
