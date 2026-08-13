import { useState } from 'react';
import { motion } from 'motion/react';
import { Copy, Printer, RefreshCcw, Check } from 'lucide-react';
import { cn } from '../lib/utils';

export interface PlanTask {
  task: string;
  channel: string;
}

export interface PlanDay {
  day: number;
  mission: string;
  kpi: string;
  actions: PlanTask[];
  contentIdea?: string;
}

export function PlanDisplay({
  plan,
  productName,
  niche,
  pricingModel,
  channelsCount,
  budget,
  onRestart
}: {
  plan: PlanDay[];
  productName: string;
  niche: string;
  pricingModel: string;
  channelsCount: number;
  budget: number;
  onRestart: () => void;
}) {
  const [copiedDay, setCopiedDay] = useState<number | null>(null);
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set());
  const [copiedFull, setCopiedFull] = useState(false);

  const handleCopy = async (text: string, dayNum: number) => {
    await navigator.clipboard.writeText(text);
    setCopiedDay(dayNum);
    setTimeout(() => setCopiedDay(null), 2000);
  };

  const handleCopyFullPlan = async () => {
    const text = plan.map(d => `DAY ${d.day}: ${d.mission}\nTARGET: ${d.kpi}\n${d.actions.map(t => `- [${t.channel}] ${t.task}`).join('\n')}`).join('\n\n');
    await navigator.clipboard.writeText(text);
    setCopiedFull(true);
    setTimeout(() => setCopiedFull(false), 2000);
  };

  const toggleTask = (dayNum: number, taskIndex: number) => {
    const key = `${dayNum}-${taskIndex}`;
    const next = new Set(completedTasks);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    setCompletedTasks(next);
  };

  const getChannelColor = (channel: string) => {
    const ch = channel.toLowerCase();
    if (ch.includes('reddit')) return 'bg-amber-500/10 text-amber-500 border-amber-500/30';
    if (ch.includes('email')) return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
    if (ch.includes('product') || ch.includes('ph')) return 'bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/30';
    if (ch.includes('discord')) return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
    if (ch.includes('twitter') || ch.includes('x')) return 'bg-white/10 text-white border-white/30';
    return 'bg-white/5 text-gray-300 border-white/20';
  };

  return (
    <div className="w-full max-w-5xl mx-auto pb-24 text-white p-4">
      
      {/* HEADER BLOCK */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative glass-card p-6 md:p-10 mb-10 border border-[#00ffff]/30 shadow-[inset_0_0_20px_rgba(0,255,255,0.03)] bg-[#050505] print:opacity-100 print:transform-none"
      >
        <div className="hud-corner hud-corner-tl !w-6 !h-6 pointer-events-none" style={{ borderColor: '#00ffff' }} />
        <div className="hud-corner hud-corner-tr !w-6 !h-6 pointer-events-none" style={{ borderColor: '#00ffff' }} />
        <div className="hud-corner hud-corner-bl !w-6 !h-6 pointer-events-none" style={{ borderColor: '#00ffff' }} />
        <div className="hud-corner hud-corner-br !w-6 !h-6 pointer-events-none" style={{ borderColor: '#00ffff' }} />
        
        <h2 className="glow-heading mb-2 text-3xl md:text-5xl uppercase truncate print:whitespace-normal print:overflow-visible print:text-wrap">
          LAUNCH PROTOCOL: <span className="text-[#00ffff]">{productName}</span>
        </h2>
        <div className="mono text-xs opacity-60 mb-8 tracking-[0.1em] font-bold">
          7-DAY DEPLOYMENT SEQUENCE — INITIATED {new Date().toLocaleDateString()}
        </div>
        
        <div className="flex flex-wrap gap-3 mono text-[10px] uppercase font-bold">
          <div className="bg-[#00ffff]/10 border border-[#00ffff]/30 px-3 py-1 text-[#00ffff]">
            NICHE: {niche}
          </div>
          <div className="bg-white/5 border border-white/20 px-3 py-1 text-gray-300">
            MODEL: {pricingModel}
          </div>
          <div className="bg-white/5 border border-white/20 px-3 py-1 text-gray-300">
            VECTORS: {channelsCount}
          </div>
          <div className="bg-[#ff00ff]/10 border border-[#ff00ff]/30 px-3 py-1 text-[#ff00ff]">
            BUDGET: ${budget}
          </div>
        </div>
      </motion.div>

      {/* DAY CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        {plan.map((day, i) => (
          <motion.div 
            key={day.day}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-[#050505] p-6 flex flex-col justify-between group relative border border-white/10 transition-all duration-300 hover:bg-[#080808] hover:border-[#00ffff]/40 hover:shadow-[0_0_25px_rgba(0,255,255,0.08),inset_0_0_15px_rgba(0,255,255,0.02)] print:break-inside-avoid print:opacity-100 print:transform-none"
          >
            <div className="hud-corner hud-corner-tl !w-3 !h-3 pointer-events-none" style={{ borderColor: '#00ffff', opacity: 0.4 }} />
            <div className="hud-corner hud-corner-tr !w-3 !h-3 pointer-events-none" style={{ borderColor: '#00ffff', opacity: 0.4 }} />
            <div className="hud-corner hud-corner-bl !w-3 !h-3 pointer-events-none" style={{ borderColor: '#00ffff', opacity: 0.4 }} />
            <div className="hud-corner hud-corner-br !w-3 !h-3 pointer-events-none" style={{ borderColor: '#00ffff', opacity: 0.4 }} />
            
            <header className="mb-6 relative z-10">
              <div className="mono text-lg md:text-xl text-white font-bold uppercase mb-2">
                <span className="text-[#00ffff] mr-2">DAY 0{day.day}</span> <span className="opacity-40">//</span> {day.mission}
              </div>
              <div className="mono text-[11px] bg-white/5 border border-white/10 px-3 py-2 text-gray-400 uppercase inline-block font-bold">
                TARGET → <span className="text-[#00ffff] ml-1">{day.kpi}</span>
              </div>
            </header>
            
            <div className="space-y-4 mb-6 relative z-10 flex-1">
              {day.actions.map((act, j) => {
                const isChecked = completedTasks.has(`${day.day}-${j}`);
                return (
                  <label key={j} className="flex items-start gap-4 group/task cursor-pointer select-none">
                    <div className="relative mt-0.5 shrink-0">
                      <input 
                        type="checkbox" 
                        checked={isChecked}
                        onChange={() => toggleTask(day.day, j)}
                        className="appearance-none w-[16px] h-[16px] border-2 border-gray-600 bg-black checked:bg-[#00ffff] checked:border-[#00ffff] transition-colors shadow-inner flex items-center justify-center rounded-none cursor-pointer" 
                      />
                      {isChecked && (
                        <Check className="absolute inset-0 w-full h-full p-0.5 text-black pointer-events-none" strokeWidth={5} />
                      )}
                    </div>
                    <div className={cn("text-sm transition-all duration-300 leading-relaxed font-sans", isChecked ? "text-gray-600 line-through" : "text-gray-300")}>
                      <span className={cn("mono text-[9px] px-1.5 py-0.5 border mr-3 align-middle inline-block font-bold", getChannelColor(act.channel), isChecked ? "opacity-30" : "")}>
                        [{act.channel.toUpperCase()}]
                      </span>
                      {act.task}
                    </div>
                  </label>
                );
              })}
            </div>
            
            {day.contentIdea && (
              <div className="bg-black border border-white/10 p-4 mt-auto relative z-10">
                <div className="flex justify-between items-center mb-2 print:hidden">
                  <span className="mono text-[9px] text-gray-500 uppercase font-bold tracking-widest">CONTENT ANGLE</span>
                  <button 
                    onClick={() => handleCopy(day.contentIdea!, day.day)}
                    className="text-gray-500 hover:text-[#00ffff] transition-colors cursor-pointer focus:outline-none"
                    title="Copy content idea"
                  >
                    {copiedDay === day.day ? <Check className="w-3.5 h-3.5 text-[#00ffff]" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <div className="font-mono text-[11px] text-gray-400 leading-relaxed line-clamp-3 hover:line-clamp-none transition-all">
                  {day.contentIdea}
                </div>
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* ACTION BAR */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-center pt-8 border-t border-white/10 relative z-50 print:hidden">
        <button 
          onClick={handleCopyFullPlan}
          className="w-full sm:w-auto bg-[#00ffff]/10 border border-[#00ffff]/50 text-[#00ffff] text-sm mono py-3 px-8 hover:bg-[#00ffff] hover:text-black transition-all flex items-center justify-center gap-3 uppercase font-black shadow-[0_0_15px_rgba(0,255,255,0.1)] hover:shadow-[0_0_20px_rgba(0,255,255,0.4)] cursor-pointer"
        >
          {copiedFull ? (
            <>COPIED TO CLIPBOARD <Check className="w-4 h-4" /></>
          ) : (
            <>COPY FULL PLAN <Copy className="w-4 h-4" /></>
          )}
        </button>
        
        <button 
          onClick={() => window.print()} 
          className="w-full sm:w-auto bg-white/5 border border-white/20 text-white text-sm mono py-3 px-8 hover:bg-white hover:text-black transition-all flex items-center justify-center gap-3 uppercase font-black cursor-pointer"
        >
          PRINT / SAVE AS PDF <Printer className="w-4 h-4" />
        </button>
        
        <button 
          onClick={onRestart}
          className="w-full sm:w-auto mt-4 sm:mt-0 sm:ml-auto mono text-xs text-gray-500 hover:text-white transition-colors flex items-center justify-center gap-2 uppercase tracking-widest p-2 cursor-pointer focus:outline-none"
        >
          <RefreshCcw className="w-3.5 h-3.5" /> RESTART SEQUENCE
        </button>
      </div>

    </div>
  );
}
