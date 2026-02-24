import React from 'react';
import clsx from 'clsx';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hoverEffect?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, className, hoverEffect = false }) => {
  return (
    <div
      className={clsx(
        "glass-high rounded-xl p-6 transition-all duration-500 relative",
        hoverEffect && "hover:bg-white/5 hover:border-white/20 hover:shadow-[0_0_30px_rgba(6,182,212,0.1)]",
        className
      )}
    >
      {children}
    </div>
  );
};