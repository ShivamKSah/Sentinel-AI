import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import { Clock, FileWarning, Network, Activity, FileText } from 'lucide-react';
import { GlassCard } from '../ui/GlassCard';

const StoryStep = ({ 
  title, 
  subtitle, 
  children, 
  isActive 
}: { 
  title: string; 
  subtitle: string; 
  children?: React.ReactNode; 
  isActive: boolean 
}) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: isActive ? 1 : 0.2, y: isActive ? 0 : 20 }}
      transition={{ duration: 0.6 }}
      className={`min-h-[60vh] flex flex-col justify-center max-w-xl transition-all duration-500 ${isActive ? 'blur-none' : 'blur-sm'}`}
    >
      <h3 className="text-sentinel-cyan font-mono text-sm tracking-widest uppercase mb-4">{subtitle}</h3>
      <h2 className="text-4xl font-bold text-white mb-6 leading-tight">{title}</h2>
      <div className="text-lg text-sentinel-muted leading-relaxed">
        {children}
      </div>
    </motion.div>
  );
};

export const Problem = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  // Transform scroll progress into active state indices
  // We have 3 steps, so we map the progress roughly to thirds
  const step1Opacity = useTransform(scrollYProgress, [0, 0.25, 0.35], [1, 1, 0]);
  const step2Opacity = useTransform(scrollYProgress, [0.3, 0.4, 0.6, 0.7], [0, 1, 1, 0]);
  const step3Opacity = useTransform(scrollYProgress, [0.65, 0.75, 1], [0, 1, 1]);

  return (
    <section ref={containerRef} className="relative h-[300vh] bg-sentinel-dark border-t border-white/5">
      <div className="sticky top-0 h-screen w-full overflow-hidden flex">
        {/* Left Side: Visuals */}
        <div className="absolute inset-0 w-full h-full lg:w-1/2 bg-[#050A14] flex items-center justify-center p-12 border-r border-white/5">
          <div className="relative w-full h-full max-w-lg max-h-[600px] flex items-center justify-center">
            
            {/* Visual 1: The Problem (Hospital) */}
            <motion.div style={{ opacity: step1Opacity }} className="absolute inset-0 flex flex-col items-center justify-center">
               <div className="relative w-full aspect-square max-w-md">
                 <div className="absolute inset-0 bg-rose-500/10 rounded-full blur-[100px]" />
                 <div className="relative z-10 grid grid-cols-2 gap-4">
                    <GlassCard className="flex flex-col items-center justify-center p-8 border-rose-500/20">
                      <Clock className="w-10 h-10 text-rose-400 mb-4" />
                      <span className="text-rose-100 font-mono text-sm">Delayed Response</span>
                    </GlassCard>
                    <GlassCard className="flex flex-col items-center justify-center p-8 border-rose-500/20 translate-y-8">
                      <FileWarning className="w-10 h-10 text-rose-400 mb-4" />
                      <span className="text-rose-100 font-mono text-sm">Manual Data</span>
                    </GlassCard>
                 </div>
                 <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-64 h-[1px] bg-rose-500/30 rotate-45" />
                    <div className="w-64 h-[1px] bg-rose-500/30 -rotate-45" />
                 </div>
               </div>
            </motion.div>

            {/* Visual 2: Early Detection (Waveform) */}
            <motion.div style={{ opacity: step2Opacity }} className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="relative w-full aspect-video bg-black/40 rounded-xl border border-sentinel-cyan/20 overflow-hidden shadow-[0_0_50px_rgba(6,182,212,0.1)]">
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-sentinel-cyan/5" />
                <div className="absolute top-1/2 left-0 right-0 h-1 bg-sentinel-cyan/20" />
                
                {/* Simulated moving waveform */}
                <div className="flex items-center justify-center h-full">
                   <div className="flex gap-1 items-end h-32">
                      {[...Array(20)].map((_, i) => (
                        <motion.div
                          key={i}
                          animate={{ height: ["20%", "80%", "30%"] }}
                          transition={{ 
                            duration: 1.5, 
                            repeat: Infinity, 
                            delay: i * 0.1,
                            ease: "easeInOut"
                          }}
                          className="w-2 bg-sentinel-cyan/60 rounded-t-sm"
                        />
                      ))}
                   </div>
                </div>

                <div className="absolute top-4 right-4 flex gap-2">
                   <span className="w-2 h-2 rounded-full bg-sentinel-green animate-pulse" />
                   <span className="text-xs font-mono text-sentinel-green">LIVE ANALYSIS</span>
                </div>
              </div>
            </motion.div>

            {/* Visual 3: Unified Platform (Network) */}
            <motion.div style={{ opacity: step3Opacity }} className="absolute inset-0 flex flex-col items-center justify-center">
               <div className="relative w-full max-w-md">
                 <div className="absolute inset-0 bg-sentinel-green/10 rounded-full blur-[80px]" />
                 <div className="relative z-10 flex justify-center items-center gap-8">
                    {/* Node 1 */}
                    <div className="flex flex-col items-center gap-4">
                       <div className="w-16 h-16 rounded-2xl glass flex items-center justify-center border-sentinel-cyan/30">
                          <Activity className="w-8 h-8 text-sentinel-cyan" />
                       </div>
                       <span className="text-xs font-mono text-sentinel-muted uppercase">Vitals</span>
                    </div>
                    {/* Central Brain */}
                    <div className="flex flex-col items-center gap-4 -translate-y-8">
                       <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-sentinel-cyan to-sentinel-green flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.3)]">
                          <Network className="w-12 h-12 text-[#050A14]" />
                       </div>
                       <span className="text-xs font-mono text-white font-bold uppercase tracking-widest">Sentinel Core</span>
                    </div>
                    {/* Node 2 */}
                    <div className="flex flex-col items-center gap-4">
                       <div className="w-16 h-16 rounded-2xl glass flex items-center justify-center border-sentinel-cyan/30">
                          <FileText className="w-8 h-8 text-sentinel-cyan" />
                       </div>
                       <span className="text-xs font-mono text-sentinel-muted uppercase">Records</span>
                    </div>
                 </div>
                 {/* Connection Lines (Simulated with SVGs) */}
                 <svg className="absolute inset-0 w-full h-full pointer-events-none -z-10" overflow="visible">
                    <line x1="20%" y1="50%" x2="50%" y2="35%" stroke="#06B6D4" strokeWidth="2" strokeDasharray="4 4" opacity="0.5" />
                    <line x1="80%" y1="50%" x2="50%" y2="35%" stroke="#06B6D4" strokeWidth="2" strokeDasharray="4 4" opacity="0.5" />
                 </svg>
               </div>
            </motion.div>

          </div>
        </div>

        {/* Right Side: Narrative */}
        <div className="w-full lg:w-1/2 ml-auto px-6 lg:px-24 pt-24 pb-24 relative z-10 pointer-events-none lg:pointer-events-auto">
           <div className="lg:h-full flex flex-col justify-center space-y-[40vh]">
              <div className="relative">
                 {/* We duplicate content logic via style opacity if we want exact scroll matching, 
                     or we just space them out with margin and use IntersectionObserver to fade.
                     Given the sticky setup, spacing them out in the flow works best.
                 */}
                 <StoryStep 
                   isActive={true} // Controlled by scroll position if using intersection, simplified here for demo flow
                   subtitle="The Problem" 
                   title="Reactive Healthcare is Too Late."
                 >
                   <p className="mb-4">
                     Traditional systems rely on symptoms appearing before action is taken.
                     Clinicians are buried in manual documentation, missing subtle deterioration signals until it's critical.
                   </p>
                   <ul className="space-y-2 text-sm text-rose-300/80">
                     <li className="flex items-center">• Late Detection</li>
                     <li className="flex items-center">• Fragmented Data</li>
                     <li className="flex items-center">• Burnout-Inducing Workflows</li>
                   </ul>
                 </StoryStep>
              </div>

              <div className="relative">
                 <StoryStep 
                   isActive={true} 
                   subtitle="Early Risk Detection" 
                   title="Sensing the Invisible."
                 >
                   <p className="mb-4">
                     Sentinel continuously monitors multimodal inputs—voice, vitals, and movement.
                     Our AI detects micro-deviations in health status days before clinical symptoms manifest.
                   </p>
                   <p>
                     Shift from <span className="text-rose-400">Reactive</span> to <span className="text-sentinel-green">Predictive</span> care.
                   </p>
                 </StoryStep>
              </div>

              <div className="relative">
                 <StoryStep 
                   isActive={true} 
                   subtitle="Unified Platform" 
                   title="Intelligence + Automation."
                 >
                   <p>
                     A single ecosystem that connects patient data with clinical workflows.
                     While the AI watches for risks, it also automates your notes, coding, and follow-ups.
                   </p>
                 </StoryStep>
              </div>
           </div>
        </div>
      </div>
    </section>
  );
};