import React from 'react';
import { Shield } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="py-12 bg-[#020617] border-t border-white/5 text-sm">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center gap-2 mb-4 md:mb-0">
            <Shield className="w-6 h-6 text-sentinel-cyan" />
            <span className="font-bold text-white text-lg">Sentinel Health AI</span>
          </div>
          <div className="flex gap-8 text-sentinel-muted">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors">Compliance</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
        </div>
        <div className="mt-8 text-center md:text-left text-sentinel-muted text-xs">
          © {new Date().getFullYear()} Sentinel Health AI. All rights reserved. Medical visualisations are simulated.
        </div>
      </div>
    </footer>
  );
};