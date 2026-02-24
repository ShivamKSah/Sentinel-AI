import React from 'react';
import clsx from 'clsx';
import { ArrowRight } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline';
  icon?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  className, 
  icon,
  ...props 
}) => {
  const baseStyles = "inline-flex items-center justify-center px-6 py-3 rounded-lg font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0B1220] disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    // Updated primary to use new sentinel-cyan (Teal)
    primary: "bg-sentinel-cyan text-[#0B1220] hover:bg-[#5FFad2] hover:shadow-[0_0_30px_rgba(46,230,166,0.4)] border border-transparent",
    secondary: "bg-sentinel-surface text-sentinel-text hover:bg-white/10 border border-white/10 focus:ring-white/20",
    outline: "bg-transparent border border-sentinel-cyan/50 text-sentinel-cyan hover:bg-sentinel-cyan/10"
  };

  return (
    <button className={clsx(baseStyles, variants[variant], className)} {...props}>
      {children}
      {icon && <ArrowRight className="ml-2 w-4 h-4" />}
    </button>
  );
};