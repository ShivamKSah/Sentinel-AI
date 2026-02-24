import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { GlassCard } from '../ui/GlassCard';
import { Activity } from 'lucide-react';

const Waveform = ({ active }: { active: boolean }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let time = 0;

    const render = () => {
      time += 0.05;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const width = canvas.width;
      const height = canvas.height;
      const centerY = height / 2;

      // Draw Gradient Line
      const gradient = ctx.createLinearGradient(0, 0, width, 0);
      gradient.addColorStop(0, "rgba(6, 182, 212, 0)");
      gradient.addColorStop(0.2, "rgba(6, 182, 212, 0.5)");
      gradient.addColorStop(0.5, "rgba(16, 185, 129, 1)"); // Green in middle (safe)
      gradient.addColorStop(0.8, "rgba(6, 182, 212, 0.5)");
      gradient.addColorStop(1, "rgba(6, 182, 212, 0)");

      ctx.lineWidth = 3;
      ctx.strokeStyle = gradient;
      ctx.lineCap = 'round';
      
      ctx.beginPath();

      for (let x = 0; x < width; x++) {
        // Compose multiple sine waves for realism
        const amp1 = active ? 30 : 5;
        const amp2 = active ? 15 : 2;
        
        const y = centerY + 
          Math.sin(x * 0.02 + time) * amp1 * Math.exp(-(Math.pow(x - width/2, 2)) / 10000) +
          Math.sin(x * 0.05 - time * 2) * amp2 * Math.exp(-(Math.pow(x - width/2, 2)) / 5000);
        
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      
      ctx.stroke();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animationFrameId);
  }, [active]);

  return <canvas ref={canvasRef} width={800} height={200} className="w-full h-full" />;
};

export const Detection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { margin: "-20% 0px -20% 0px" });
  const [riskState, setRiskState] = useState<'analyzing' | 'safe' | 'warning'>('analyzing');

  useEffect(() => {
    if (isInView) {
      const t1 = setTimeout(() => setRiskState('safe'), 2000);
      const t2 = setTimeout(() => setRiskState('warning'), 5000); // Simulate change
      return () => { clearTimeout(t1); clearTimeout(t2); };
    } else {
      setRiskState('analyzing');
    }
  }, [isInView]);

  return (
    <section ref={ref} className="py-32 bg-sentinel-dark relative overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

      <div className="container mx-auto px-6 relative z-10 flex flex-col md:flex-row items-center gap-16">
        <div className="w-full md:w-1/2">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-sentinel-cyan font-mono text-sm tracking-widest uppercase mb-4">Continuous Monitoring</h2>
            <h3 className="text-4xl font-bold text-white mb-6 leading-tight">
              Detecting invisible signals <br />
              <span className="text-sentinel-muted">before symptoms manifest.</span>
            </h3>
            <p className="text-sentinel-muted text-lg mb-8">
              Our Sentinel Engine processes multi-modal inputs—voice prosody, heart rate variability, and movement patterns—to identify risk probability scores in real-time.
            </p>
            
            <ul className="space-y-4">
              {['Acoustic Biomarkers', 'Semantic Analysis', 'Physiological Vitals'].map((item, i) => (
                <li key={i} className="flex items-center text-sentinel-text">
                  <div className="w-1.5 h-1.5 rounded-full bg-sentinel-cyan mr-3" />
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        <div className="w-full md:w-1/2">
          <GlassCard className="relative overflow-hidden h-[400px] flex flex-col justify-between">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-sentinel-cyan" />
                <span className="font-mono text-sm text-sentinel-cyan">LIVE STREAM</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${riskState === 'warning' ? 'bg-rose-500 animate-pulse' : 'bg-sentinel-green'}`} />
                <span className="font-mono text-xs text-sentinel-muted uppercase">{riskState === 'warning' ? 'Anomaly Detected' : 'Stable'}</span>
              </div>
            </div>

            <div className="flex-1 flex items-center justify-center relative">
               <Waveform active={isInView} />
               {/* Overlay Scan Line */}
               <motion.div 
                 animate={{ left: ['0%', '100%'] }}
                 transition={{ repeat: Infinity, duration: 3, ease: 'linear' }}
                 className="absolute top-0 bottom-0 w-[1px] bg-sentinel-cyan/50 shadow-[0_0_15px_rgba(6,182,212,0.5)]"
               />
            </div>

            <div className="mt-4 grid grid-cols-3 gap-4">
              <div className="bg-white/5 rounded p-3">
                <p className="text-xs text-sentinel-muted uppercase mb-1">HRV Score</p>
                <p className="font-mono text-lg text-white">42ms</p>
              </div>
              <div className="bg-white/5 rounded p-3">
                <p className="text-xs text-sentinel-muted uppercase mb-1">Stress Idx</p>
                <p className={`font-mono text-lg transition-colors duration-500 ${riskState === 'warning' ? 'text-rose-400' : 'text-sentinel-green'}`}>
                  {riskState === 'warning' ? 'HIGH' : 'LOW'}
                </p>
              </div>
              <div className="bg-white/5 rounded p-3">
                <p className="text-xs text-sentinel-muted uppercase mb-1">Confidence</p>
                <p className="font-mono text-lg text-sentinel-cyan">98.2%</p>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>
    </section>
  );
};