import { useRef } from 'react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

export function WheelPicker({
  options,
  value,
  onChange,
  multiple = false,
  max = 1
}: {
  options: string[];
  value: string[];
  onChange: (val: string[]) => void;
  multiple?: boolean;
  max?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  const toggleOption = (opt: string) => {
    if (multiple) {
      if (value.includes(opt)) {
        onChange(value.filter(v => v !== opt));
      } else {
        if (value.length < max) {
          onChange([...value, opt]);
        } else {
          // replace oldest
          onChange([...value.slice(1), opt]);
        }
      }
    } else {
      onChange([opt]);
    }
  };

  return (
    <div className="relative w-full overflow-hidden py-10" aria-label="Selection Wheel">
      {/* Center Reticle */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[220px] h-14 border border-[#00ffff] rounded-sm shadow-[inset_0_0_15px_rgba(0,255,255,0.1),0_0_15px_rgba(0,255,255,0.2)] pointer-events-none z-0 bg-[#00ffff]/[0.03]" />
      
      {/* Gradient Mask */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-dark-bg via-transparent to-dark-bg z-10" />

      <div 
        ref={containerRef}
        className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar px-[50%] items-center relative z-20"
      >
        {options.map((opt, i) => {
          const isSelected = value.includes(opt);
          return (
            <button
              key={opt}
              type="button"
              onClick={(e) => {
                toggleOption(opt);
                // Scroll into view
                e.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
              }}
              className={cn(
                "snap-center shrink-0 flex items-center justify-center h-14 w-[220px] transition-all duration-300 font-bold select-none cursor-pointer focus:outline-none",
                isSelected 
                  ? "text-neon-cyan neon-glow-cyan scale-110" 
                  : "text-gray-500 hover:text-gray-300 scale-[0.95]"
              )}
            >
              <div className={cn("px-4 text-center line-clamp-1 mono text-sm font-bold", isSelected && "glitch-hover")} data-text={opt}>
                {opt}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  );
}
