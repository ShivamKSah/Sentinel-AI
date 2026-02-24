import React from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '../ui/GlassCard';
import { Globe, Users, Building2 } from 'lucide-react';

const GlowingMap = () => {
  return (
    <div className="relative w-full aspect-[2/1] opacity-60 mix-blend-screen">
      <svg viewBox="0 0 1000 500" className="w-full h-full">
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        
        {/* Abstract World Map Dots */}
        {Array.from({ length: 100 }).map((_, i) => (
          <motion.circle
            key={i}
            cx={Math.random() * 900 + 50}
            cy={Math.random() * 400 + 50}
            r={Math.random() * 2 + 1}
            fill="#06B6D4"
            initial={{ opacity: 0.2 }}
            animate={{ opacity: [0.2, 0.8, 0.2] }}
            transition={{ duration: Math.random() * 3 + 2, repeat: Infinity }}
          />
        ))}

        {/* Hotspots */}
        <motion.g filter="url(#glow)">
           <circle cx="280" cy="180" r="4" fill="#10B981" /> {/* US East */}
           <circle cx="230" cy="190" r="4" fill="#10B981" /> {/* US West */}
           <circle cx="480" cy="140" r="4" fill="#10B981" /> {/* Europe */}
           <circle cx="750" cy="200" r="4" fill="#10B981" /> {/* Asia */}
        </motion.g>

        {/* Connection Arcs */}
        <motion.path 
          d="M 280 180 Q 380 50 480 140" 
          fill="none" 
          stroke="url(#gradientLine)" 
          strokeWidth="1"
          strokeDasharray="5 5"
          initial={{ pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 0.3 }}
          transition={{ duration: 2 }}
        />
        <motion.path 
          d="M 480 140 Q 615 50 750 200" 
          fill="none" 
          stroke="url(#gradientLine)" 
          strokeWidth="1"
          strokeDasharray="5 5"
          initial={{ pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 0.3 }}
          transition={{ duration: 2, delay: 0.5 }}
        />

        <linearGradient id="gradientLine" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#06B6D4" stopOpacity="0" />
          <stop offset="50%" stopColor="#06B6D4" stopOpacity="1" />
          <stop offset="100%" stopColor="#06B6D4" stopOpacity="0" />
        </linearGradient>
      </svg>
    </div>
  );
};

export const Impact = () => {
  return (
    <section className="py-24 bg-gradient-to-b from-sentinel-surface to-sentinel-dark relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 mix-blend-overlay" />
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-sentinel-cyan font-mono text-sm tracking-widest uppercase mb-4">Global Impact</h2>
          <h3 className="text-3xl md:text-5xl font-bold text-white mb-6">Trusted Reliability</h3>
          <p className="text-sentinel-muted max-w-2xl mx-auto">
            Deployed across premier healthcare institutions, securing data and saving lives at scale.
          </p>
        </div>

        {/* Map Visualization */}
        <div className="w-full mb-16 relative">
          <GlowingMap />
          <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-sentinel-dark to-transparent" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: Globe,
              title: "Telemedicine",
              desc: "Seamless integration with remote care platforms for continuous home monitoring."
            },
            {
              icon: Building2,
              title: "Hospital Systems",
              desc: "Enterprise-grade deployment for ICUs, general wards, and ER triage."
            },
            {
              icon: Users,
              title: "Public Health",
              desc: "Population-level risk stratification and early epidemic signal detection."
            }
          ].map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.6 }}
            >
              <GlassCard className="h-full hover:bg-white/5 transition-colors group">
                <div className="flex items-center gap-4 mb-4">
                  <div className="p-3 rounded-lg bg-white/5 group-hover:bg-sentinel-cyan/10 transition-colors">
                    <item.icon className="w-6 h-6 text-sentinel-cyan" />
                  </div>
                  <h4 className="text-lg font-bold text-white">{item.title}</h4>
                </div>
                <p className="text-sentinel-muted leading-relaxed text-sm">
                  {item.desc}
                </p>
              </GlassCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};