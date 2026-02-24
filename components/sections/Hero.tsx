import React, { useEffect, useState } from 'react';
import { Hero3D } from '../Hero3D';
import { Button } from '../ui/Button';
import { motion, useAnimation } from 'framer-motion';
import { Activity, ShieldCheck, Zap, ArrowRight, Sparkles, Brain, Heart, TrendingUp } from 'lucide-react';

export const Hero = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const controls = useAnimation();

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth) * 20 - 10,
        y: (e.clientY / window.innerHeight) * 20 - 10,
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <section className="relative min-h-screen w-full overflow-hidden flex items-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Animated Background Grid */}
      <div className="absolute inset-0 bg-grid-pattern opacity-10" />

      {/* Gradient Orbs */}
      <motion.div
        className="absolute top-20 -left-40 w-96 h-96 bg-sentinel-cyan/20 rounded-full blur-3xl"
        animate={{
          x: mousePosition.x * 2,
          y: mousePosition.y * 2,
        }}
        transition={{ type: "spring", stiffness: 50, damping: 20 }}
      />
      <motion.div
        className="absolute bottom-20 -right-40 w-96 h-96 bg-sentinel-green/20 rounded-full blur-3xl"
        animate={{
          x: -mousePosition.x * 2,
          y: -mousePosition.y * 2,
        }}
        transition={{ type: "spring", stiffness: 50, damping: 20 }}
      />

      {/* Floating Particles */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-sentinel-cyan/40 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.2, 0.8, 0.2],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      <Hero3D />

      <div className="relative z-20 container mx-auto px-6 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left Column - Main Content */}
          <div className="flex flex-col space-y-8">
            {/* Status Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-sentinel-cyan/10 border border-sentinel-cyan/20 backdrop-blur-sm w-fit"
            >
              <div className="relative">
                <div className="w-2 h-2 rounded-full bg-sentinel-cyan animate-pulse" />
                <div className="absolute inset-0 w-2 h-2 rounded-full bg-sentinel-cyan animate-ping" />
              </div>
              <span className="text-sentinel-cyan font-mono text-xs tracking-widest uppercase">
                AI System Active
              </span>
              <Sparkles className="w-3 h-3 text-sentinel-cyan" />
            </motion.div>

            {/* Main Heading */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
              className="space-y-4"
            >
              <h1 className="text-6xl lg:text-8xl font-black tracking-tight leading-[0.95]">
                <span className="block text-white">
                  Predictive
                </span>
                <span className="block mt-2">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-sentinel-cyan via-sentinel-green to-emerald-400 animate-gradient">
                    Healthcare
                  </span>
                </span>
                <span className="block text-white mt-2">
                  Intelligence
                </span>
              </h1>

              {/* Subtitle with icon */}
              <div className="flex items-center gap-3 text-sentinel-cyan/80">
                <Brain className="w-5 h-5" />
                <span className="font-mono text-sm tracking-wider">Powered by Advanced AI & ML</span>
              </div>
            </motion.div>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
              className="text-xl text-slate-300 max-w-2xl leading-relaxed"
            >
              Transform early health signals into life-saving actions with{' '}
              <span className="text-sentinel-green font-semibold">92% accurate</span>{' '}
              voice biomarker analysis, real-time AI transcription, and intelligent clinical automation.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
              className="flex flex-col sm:flex-row gap-4 pt-4"
            >
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="group relative px-8 py-4 bg-gradient-to-r from-sentinel-cyan to-sentinel-green rounded-xl font-semibold text-white shadow-2xl shadow-sentinel-cyan/20 hover:shadow-sentinel-cyan/40 transition-all duration-300 flex items-center justify-center gap-2"
              >
                <Zap className="w-5 h-5" />
                <span>Try Demo Now</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-8 py-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl font-semibold text-white hover:bg-white/10 hover:border-white/20 transition-all duration-300"
              >
                View Documentation
              </motion.button>
            </motion.div>

            {/* Enhanced Stats */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.5 }}
              className="pt-12 grid grid-cols-3 gap-6"
            >
              <StatCard
                icon={<ShieldCheck className="w-5 h-5" />}
                value="92.31%"
                label="ML Accuracy"
                color="from-green-400 to-emerald-500"
                delay={0.6}
              />
              <StatCard
                icon={<Heart className="w-5 h-5" />}
                value="<30ms"
                label="Response Time"
                color="from-cyan-400 to-blue-500"
                delay={0.7}
              />
              <StatCard
                icon={<TrendingUp className="w-5 h-5" />}
                value="24/7"
                label="AI Monitoring"
                color="from-rose-400 to-pink-500"
                delay={0.8}
              />
            </motion.div>
          </div>

          {/* Right Column - Feature Cards */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="hidden lg:grid grid-cols-2 gap-4"
          >
            <FeatureCard
              icon={<Brain />}
              title="Voice Biomarkers"
              description="22 voice features analyzed in real-time"
              delay={0.5}
            />
            <FeatureCard
              icon={<Activity />}
              title="Real-time Transcription"
              description="Whisper AI-powered accuracy"
              delay={0.6}
            />
            <FeatureCard
              icon={<Heart />}
              title="SOAP Automation"
              description="Instant clinical documentation"
              delay={0.7}
            />
            <FeatureCard
              icon={<ShieldCheck />}
              title="HIPAA Compliant"
              description="Enterprise-grade security"
              delay={0.8}
            />
          </motion.div>
        </div>
      </div>

      {/* Bottom Gradient */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-slate-950 to-transparent" />
    </section>
  );
};

// Stat Card Component
const StatCard = ({ icon, value, label, color, delay }: any) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6, delay }}
    className="relative group"
  >
    <div className="glass border border-white/10 rounded-xl p-4 hover:border-white/20 transition-all duration-300">
      <div className={`inline-flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br ${color} mb-3`}>
        {icon}
      </div>
      <div className="font-mono text-3xl font-bold text-white mb-1">
        {value}
      </div>
      <p className="text-xs text-slate-400 uppercase tracking-wider">
        {label}
      </p>
    </div>
  </motion.div>
);

// Feature Card Component
const FeatureCard = ({ icon, title, description, delay }: any) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: 0.6, delay }}
    whileHover={{ scale: 1.05, y: -5 }}
    className="glass border border-white/10 rounded-2xl p-6 hover:border-sentinel-cyan/30 transition-all duration-300 cursor-pointer group"
  >
    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-sentinel-cyan/20 to-sentinel-green/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
      {React.cloneElement(icon, { className: "w-6 h-6 text-sentinel-cyan" })}
    </div>
    <h3 className="text-white font-bold text-lg mb-2">{title}</h3>
    <p className="text-slate-400 text-sm leading-relaxed">{description}</p>
  </motion.div>
);