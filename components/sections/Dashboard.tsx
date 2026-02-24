import React, { useState, useEffect, useRef } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from 'recharts';
import {
   Heart, Wind, Thermometer, Activity, Droplets, Users,
   AlertTriangle, CheckCircle2, Search, ArrowUpRight, ArrowDownRight,
   Brain, FileText, Bell
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// --- Types & Mock Data ---

interface Patient {
   id: string;
   name: string;
   age: number;
   gender: string;
   condition: string;
   risk: 'High' | 'Moderate' | 'Low';
   admitted: string;
}

const PATIENTS: Patient[] = [
   { id: 'SENT-1024', name: 'James Anderson', age: 64, gender: 'M', condition: 'Post-Op Cardiac', risk: 'High', admitted: '2h ago' },
   { id: 'SENT-1025', name: 'Sarah Chen', age: 42, gender: 'F', condition: 'Acute Pneumonia', risk: 'Moderate', admitted: '1d ago' },
   { id: 'SENT-1026', name: 'Michael Ross', age: 29, gender: 'M', condition: 'Arrhythmia Obs', risk: 'Low', admitted: '4h ago' },
   { id: 'SENT-1027', name: 'Elena Rodriguez', age: 71, gender: 'F', condition: 'Hypertension', risk: 'Moderate', admitted: '3d ago' },
];

// --- Components ---

const ECGMonitor = ({ riskLevel }: { riskLevel: string }) => {
   const canvasRef = useRef<HTMLCanvasElement>(null);

   useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let animationId: number;
      let x = 0;
      let lastY = canvas.height / 2;

      // Clear background
      ctx.fillStyle = '#0B1220'; // Match card bg or transparent
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const draw = () => {
         // Speed depends on risk?
         const speed = 2;

         // Draw standard ECG PQRST complex simulation
         // We'll use a simple erratic wave generator for visual effect

         const height = canvas.height;
         const centerY = height / 2;

         // Erase leading edge
         ctx.clearRect(x, 0, 10, height);

         ctx.beginPath();
         ctx.strokeStyle = riskLevel === 'High' ? '#F43F5E' : '#2EE6A6'; // Red or Cyan
         ctx.lineWidth = 2;
         ctx.lineJoin = 'round';
         ctx.moveTo(x - speed, lastY);

         // Generate Y based on simple procedural ECG logic
         // Random baseline noise
         let nextY = centerY + (Math.random() - 0.5) * 5;

         // Inject heartbeat every ~60-100 frames
         const time = Date.now();
         const beatInterval = riskLevel === 'High' ? 600 : 800; // Faster if high risk
         const phase = time % beatInterval;

         if (phase < 100) {
            // QRS Complex approximation
            if (phase < 20) nextY -= 10; // P
            else if (phase < 40) nextY += 5; // Q
            else if (phase < 60) nextY -= 60; // R (Spike)
            else if (phase < 80) nextY += 20; // S
            else nextY -= 15; // T
         }

         // High risk: add jitter
         if (riskLevel === 'High') {
            nextY += (Math.random() - 0.5) * 15;
         }

         ctx.lineTo(x, nextY);
         ctx.stroke();

         lastY = nextY;
         x += speed;
         if (x > canvas.width) {
            x = 0;
            ctx.moveTo(0, centerY);
         }

         animationId = requestAnimationFrame(draw);
      };

      draw();
      return () => cancelAnimationFrame(animationId);
   }, [riskLevel]);

   return (
      <div className="relative w-full h-32 bg-black/40 rounded-lg border border-white/5 overflow-hidden">
         <canvas ref={canvasRef} width={600} height={128} className="w-full h-full" />
         {/* Grid overlay */}
         <div className="absolute inset-0 pointer-events-none opacity-10"
            style={{
               backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
               backgroundSize: '20px 20px'
            }}
         />
         <div className="absolute top-2 left-3 flex items-center gap-2">
            <Activity className="w-3 h-3 text-white/50 animate-pulse" />
            <span className="text-[10px] font-mono text-white/50">ECG LEAD II</span>
         </div>
      </div>
   );
};

const MetricCard = ({ icon: Icon, label, value, unit, trend, status, colorClass }: any) => (
   <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex flex-col justify-between relative overflow-hidden group hover:border-white/20 transition-all">
      <div className="flex justify-between items-start mb-2">
         <div className={`p-2 rounded-lg bg-opacity-10 ${colorClass.replace('text-', 'bg-')}`}>
            <Icon className={`w-5 h-5 ${colorClass}`} />
         </div>
         {trend && (
            <div className={`flex items-center text-xs font-bold ${trend > 0 ? 'text-rose-400' : 'text-sentinel-green'}`}>
               {trend > 0 ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
               {Math.abs(trend)}%
            </div>
         )}
      </div>
      <div>
         <p className="text-xs text-sentinel-muted uppercase tracking-wider mb-1">{label}</p>
         <div className="flex items-baseline gap-1">
            <span className="text-2xl font-mono font-bold text-white tracking-tight">{value}</span>
            <span className="text-xs text-white/40 font-mono">{unit}</span>
         </div>
      </div>
      {/* Status Indicator Bar */}
      <div className={`absolute bottom-0 left-0 right-0 h-1 ${status === 'critical' ? 'bg-rose-500' :
         status === 'warning' ? 'bg-sentinel-yellow' : 'bg-sentinel-green'
         }`} />
   </div>
);

export const Dashboard = () => {
   const [selectedId, setSelectedId] = useState(PATIENTS[0].id);
   const [currentTime, setCurrentTime] = useState(new Date());

   // Simulated Real-time Vitals State
   const [vitals, setVitals] = useState({
      hr: 80,
      sp02: 98,
      bpSys: 120,
      bpDia: 80,
      resp: 16,
      temp: 36.8
   });

   const selectedPatient = PATIENTS.find(p => p.id === selectedId) || PATIENTS[0];

   // Clock
   useEffect(() => {
      const timer = setInterval(() => setCurrentTime(new Date()), 1000);
      return () => clearInterval(timer);
   }, []);

   // Vitals Simulation Engine
   useEffect(() => {
      // Initial random offset based on risk
      const baseHr = selectedPatient.risk === 'High' ? 100 : 75;

      const simInterval = setInterval(() => {
         setVitals(prev => {
            // Random walk
            const hrNoise = (Math.random() - 0.5) * 2;
            const newHr = Math.max(50, Math.min(160, prev.hr + hrNoise));

            // Correlate BP with HR slightly
            const newBpSys = 110 + (newHr - 60) * 0.5 + (Math.random() - 0.5) * 2;

            return {
               hr: Number(newHr.toFixed(0)),
               sp02: Math.max(90, Math.min(100, prev.sp02 + (Math.random() > 0.8 ? (Math.random() - 0.5) : 0))),
               bpSys: Number(newBpSys.toFixed(0)),
               bpDia: Number((newBpSys * 0.65).toFixed(0)),
               resp: Math.max(12, Math.min(30, prev.resp + (Math.random() - 0.5) * 0.5)),
               temp: 36.8 + (Math.random() - 0.5) * 0.1
            };
         });
      }, 1000);

      return () => clearInterval(simInterval);
   }, [selectedId, selectedPatient]);

   return (
      <section className="py-24 bg-sentinel-dark relative min-h-screen">
         <div className="container mx-auto px-6 h-full">

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 pb-8 border-b border-white/5">
               <div>
                  <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                     <Activity className="w-8 h-8 text-sentinel-cyan" />
                     Clinician Command Center
                  </h2>
                  <p className="text-sentinel-muted">Live population health monitoring and triage.</p>
               </div>
               <div className="text-right mt-4 md:mt-0">
                  <div className="font-mono text-2xl text-white">{currentTime.toLocaleTimeString()}</div>
                  <div className="text-sm text-sentinel-muted">{currentTime.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</div>
               </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">

               {/* Sidebar: Patient List */}
               <div className="lg:col-span-1 space-y-4">
                  <div className="flex items-center justify-between mb-2">
                     <h3 className="text-sm font-bold text-white uppercase tracking-wider">Active Ward</h3>
                     <span className="text-xs bg-white/10 px-2 py-0.5 rounded text-white/60">{PATIENTS.length} Active</span>
                  </div>

                  <div className="space-y-3 relative">
                     {PATIENTS.map(patient => (
                        <button
                           key={patient.id}
                           onClick={() => setSelectedId(patient.id)}
                           className={`w-full text-left p-4 rounded-xl border transition-all duration-200 group relative overflow-hidden ${selectedId === patient.id
                              ? 'bg-sentinel-cyan/10 border-sentinel-cyan/50 shadow-[0_0_20px_rgba(6,182,212,0.1)]'
                              : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/20'
                              }`}
                        >
                           <div className="flex justify-between items-start mb-2">
                              <span className={`font-mono text-xs ${selectedId === patient.id ? 'text-sentinel-cyan' : 'text-sentinel-muted'}`}>
                                 {patient.id}
                              </span>
                              <span className={`text-[10px] px-1.5 py-0.5 rounded border uppercase font-bold ${patient.risk === 'High' ? 'text-rose-400 border-rose-500/30 bg-rose-500/10' :
                                 patient.risk === 'Moderate' ? 'text-sentinel-yellow border-sentinel-yellow/30 bg-sentinel-yellow/10' :
                                    'text-sentinel-green border-sentinel-green/30 bg-sentinel-green/10'
                                 }`}>
                                 {patient.risk}
                              </span>
                           </div>
                           <div className="font-bold text-white text-sm mb-1">{patient.name}</div>
                           <div className="text-xs text-white/50 truncate">{patient.condition}</div>

                           {selectedId === patient.id && (
                              <motion.div
                                 layoutId="active-bar"
                                 className="absolute left-0 top-0 bottom-0 w-1 bg-sentinel-cyan"
                              />
                           )}
                        </button>
                     ))}
                  </div>

                  <button className="w-full py-3 border border-dashed border-white/10 rounded-xl text-xs text-sentinel-muted hover:text-white hover:border-white/30 transition-colors flex items-center justify-center gap-2">
                     <Search className="w-3 h-3" /> Find Patient
                  </button>
               </div>

               {/* Main Content: Selected Patient Detail */}
               <div className="lg:col-span-3 space-y-6">

                  {/* Patient Header Card */}
                  <GlassCard className="p-6">
                     <div className="flex flex-wrap justify-between items-start gap-4">
                        <div className="flex gap-4">
                           <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center border-2 border-white/10 text-xl font-bold text-white">
                              {selectedPatient.name.split(' ').map(n => n[0]).join('')}
                           </div>
                           <div>
                              <h2 className="text-2xl font-bold text-white">{selectedPatient.name}</h2>
                              <div className="flex items-center gap-4 text-sm text-sentinel-muted mt-1">
                                 <span className="font-mono">ID: {selectedPatient.id}</span>
                                 <span>•</span>
                                 <span>{selectedPatient.gender}, {selectedPatient.age}y</span>
                                 <span>•</span>
                                 <span className="text-white/80">{selectedPatient.condition}</span>
                              </div>
                           </div>
                        </div>
                        <div className="flex gap-3">
                           <button className="p-2 rounded-lg bg-white/5 border border-white/10 text-sentinel-muted hover:text-white hover:bg-white/10 transition-colors">
                              <FileText className="w-5 h-5" />
                           </button>
                           <button className="p-2 rounded-lg bg-white/5 border border-white/10 text-sentinel-muted hover:text-white hover:bg-white/10 transition-colors relative">
                              <Bell className="w-5 h-5" />
                              <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full" />
                           </button>
                           <div className={`px-4 py-2 rounded-lg border flex items-center gap-2 ${selectedPatient.risk === 'High' ? 'bg-rose-500/10 border-rose-500/30 text-rose-400' :
                              selectedPatient.risk === 'Moderate' ? 'bg-sentinel-yellow/10 border-sentinel-yellow/30 text-sentinel-yellow' :
                                 'bg-sentinel-green/10 border-sentinel-green/30 text-sentinel-green'
                              }`}>
                              <Brain className="w-5 h-5" />
                              <span className="font-bold uppercase text-sm">AI Risk: {selectedPatient.risk}</span>
                           </div>
                        </div>
                     </div>
                  </GlassCard>

                  {/* Live ECG Strip */}
                  <div className="relative">
                     <div className="absolute top-0 left-0 bg-sentinel-cyan text-[10px] font-bold text-black px-2 py-0.5 rounded-br z-10">LIVE TELEMETRY</div>
                     <ECGMonitor riskLevel={selectedPatient.risk} />
                  </div>

                  {/* Vitals Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                     <MetricCard
                        icon={Heart}
                        label="Heart Rate"
                        value={vitals.hr.toFixed(0)}
                        unit="BPM"
                        colorClass="text-sentinel-cyan"
                        trend={selectedPatient.risk === 'High' ? 12 : -2}
                        status={vitals.hr > 100 || vitals.hr < 50 ? 'warning' : 'stable'}
                     />
                     <MetricCard
                        icon={Activity}
                        label="Blood Pressure"
                        value={`${vitals.bpSys}/${vitals.bpDia}`}
                        unit="mmHg"
                        colorClass="text-purple-400"
                        trend={selectedPatient.risk === 'High' ? 5 : 0}
                        status={vitals.bpSys > 140 ? 'warning' : 'stable'}
                     />
                     <MetricCard
                        icon={Droplets}
                        label="SpO2"
                        value={vitals.sp02.toFixed(0)}
                        unit="%"
                        colorClass="text-blue-400"
                        trend={0}
                        status={vitals.sp02 < 95 ? 'critical' : 'stable'}
                     />
                     <MetricCard
                        icon={Wind}
                        label="Resp Rate"
                        value={vitals.resp.toFixed(0)}
                        unit="RPM"
                        colorClass="text-emerald-400"
                        trend={0}
                        status={vitals.resp > 24 ? 'warning' : 'stable'}
                     />
                  </div>

                  {/* Chart Area */}
                  <GlassCard className="p-6 h-[300px] flex flex-col">
                     <div className="flex justify-between items-center mb-4">
                        <h4 className="text-sm font-semibold text-white">HRV & Stress Trends (24h)</h4>
                        <select className="bg-black/20 border border-white/10 rounded text-xs text-white p-1 focus:outline-none">
                           <option>Last 24 Hours</option>
                           <option>Last 7 Days</option>
                        </select>
                     </div>
                     <div className="w-full h-[220px] relative">
                        <ResponsiveContainer width="100%" height="100%">
                           <AreaChart data={[
                              { time: '00:00', val: 65, stress: 20 },
                              { time: '04:00', val: 58, stress: 15 },
                              { time: '08:00', val: 72, stress: 40 },
                              { time: '12:00', val: 85, stress: 60 },
                              { time: '16:00', val: 92, stress: 55 },
                              { time: '20:00', val: 80, stress: 45 },
                              { time: 'Now', val: vitals.hr, stress: 50 },
                           ]}>
                              <defs>
                                 <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                                 </linearGradient>
                              </defs>
                              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                              <XAxis dataKey="time" stroke="#ffffff40" fontSize={10} tickLine={false} axisLine={false} />
                              <YAxis stroke="#ffffff40" fontSize={10} tickLine={false} axisLine={false} />
                              <Tooltip
                                 contentStyle={{ backgroundColor: '#0F1C2E', borderColor: '#ffffff20', color: '#fff' }}
                                 itemStyle={{ color: '#fff' }}
                              />
                              <Area type="monotone" dataKey="val" stroke="#06B6D4" strokeWidth={2} fillOpacity={1} fill="url(#colorVal)" />
                              <Area type="monotone" dataKey="stress" stroke="#F43F5E" strokeWidth={2} fill="transparent" strokeDasharray="5 5" />
                           </AreaChart>
                        </ResponsiveContainer>
                     </div>
                  </GlassCard>

               </div>
            </div>
         </div>
      </section>
   );
};