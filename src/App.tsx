import { useState } from 'react';
import { Wizard } from './components/Wizard';
import { SettingsModal } from './components/SettingsModal';
import { FaqModal } from './components/FaqModal';
import { HelpCircle, Key } from 'lucide-react';

export default function App() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isFaqOpen, setIsFaqOpen] = useState(false);

  return (
    <div className="flex flex-col min-h-screen bg-[#0a0a0a] text-white selection:bg-neon-magenta selection:text-white pb-20">
      <nav className="h-20 flex items-center justify-between px-6 md:px-10 border-b border-white/10 bg-[#0a0a0a]/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <h1 className="text-lg md:text-xl font-bold uppercase tracking-[0.2em] text-white flex items-center gap-2">
            <span className="text-neon-cyan glitch-hover" data-text="SAAS LAUNCH">SAAS LAUNCH</span>
            <span className="opacity-50 line-through decoration-neon-magenta hidden sm:inline"> // PLANNER</span>
          </h1>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsFaqOpen(true)}
            className="p-2 text-gray-400 hover:text-[#ff00ff] transition-colors focus:outline-none"
            aria-label="FAQ"
            title="Operational Data (FAQ)"
          >
            <HelpCircle className="w-5 h-5" />
          </button>
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="p-2 text-gray-400 hover:text-[#00ffff] transition-colors focus:outline-none"
            aria-label="API Settings"
            title="API Connection Injection"
          >
            <Key className="w-5 h-5" />
          </button>
        </div>
      </nav>
      
      <main className="flex-1 container mx-auto px-4 pt-10 flex flex-col">
        <div className="bg-[#ff00ff]/10 border border-[#ff00ff]/40 text-[#ff00ff] text-center p-3 mb-8 mono text-[10px] md:text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-2">
          <Key className="w-4 h-4" /> 
          BYOK REQUIRED: Inject your own API Key via settings (Top Right) to ignite deployment.
        </div>
        <Wizard onRequestSettings={() => setIsSettingsOpen(true)} />
      </main>

      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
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
