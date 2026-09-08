import React from 'react';

interface BrandLogoProps {
  className?: string;
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ 
  className = '', 
  showText = true,
  size = 'md'
}) => {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-8 h-8',
    lg: 'w-10 h-10',
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-xl',
  };

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      {/* Precision Geometric Vector Brand Mark */}
      <div className={`relative flex items-center justify-center shrink-0 ${iconSizes[size]} rounded-xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-1.5 shadow-sm ring-1 ring-white/10 dark:ring-white/20`}>
        <svg 
          viewBox="0 0 32 32" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full text-white"
        >
          {/* Hexagonal Connected Nexus Architecture */}
          <path 
            d="M8 24V8L16 16V24" 
            stroke="currentColor" 
            strokeWidth="2.5" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
          />
          <path 
            d="M16 8V16L24 8V24" 
            stroke="#006c49" 
            strokeWidth="2.5" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            className="text-emerald-400"
          />
          <circle cx="8" cy="8" r="2" fill="#60a5fa" />
          <circle cx="16" cy="16" r="2" fill="#4edea3" />
          <circle cx="24" cy="24" r="2" fill="#38bdf8" />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col leading-none">
          <div className={`font-headline-md tracking-tight ${textSizes[size]} text-on-surface flex items-center`}>
            <span>Nexus</span>
            <span className="text-[#006c49] dark:text-[#4edea3] font-bold ml-0.5">HR</span>
          </div>
          <span className="text-[10px] font-mono tracking-wider uppercase text-on-surface-variant/80 font-medium">
            Enterprise OS
          </span>
        </div>
      )}
    </div>
  );
};
