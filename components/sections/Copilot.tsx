import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '../ui/GlassCard';
import { Button } from '../ui/Button';
import { 
  Mic, FileText, CheckCircle, BrainCircuit, Loader2, 
  Edit2, User, Stethoscope, AlertTriangle, Pill, Send, FileCheck 
} from 'lucide-react';
import { generateClinicalNote, SoapNote } from '../../services/geminiService';

// Simulated Diarized Transcript Data
const MOCK_TRANSCRIPT = [
  { speaker: 'Doctor', text: "Good morning, James. I see you've been having some trouble breathing?" },
  { speaker: 'Patient', text: "Yes, doctor. It's been about two days now. It feels heavy, mostly when I lie down to sleep." },
  { speaker: 'Doctor', text: "Any sharp pain in the chest or radiating to your arm?" },
  { speaker: 'Patient', text: "No sharp pain, just a tightness. But I do feel really tired." },
  { speaker: 'Doctor', text: "I see you have a history of high blood pressure. Have you been taking your meds?" },
  { speaker: 'Patient', text: "I missed a few doses last week when I ran out." },
];

export const Copilot = () => {
  const [step, setStep] = useState<'listening' | 'analyzing' | 'review' | 'finalized'>('listening');
  const [note, setNote] = useState<SoapNote | null>(null);
  const [transcriptIndex, setTranscriptIndex] = useState(0);

  // Simulate typing effect for transcript
  useEffect(() => {
    if (step === 'listening' && transcriptIndex < MOCK_TRANSCRIPT.length) {
      const timeout = setTimeout(() => {
        setTranscriptIndex(prev => prev + 1);
      }, 1500); // Speed of conversation simulation
      return () => clearTimeout(timeout);
    }
  }, [step, transcriptIndex]);

  const handleAnalyze = async () => {
    setStep('analyzing');
    const fullText = MOCK_TRANSCRIPT.map(t => `${t.speaker}: ${t.text}`).join("\n");
    const result = await generateClinicalNote(fullText);
    setTimeout(() => {
      setNote(result);
      setStep('review');
    }, 2000); // Fake processing time for effect
  };

  const handleFinalize = () => {
    setStep('finalized');
  };

  return (
    <section className="py-24 bg-sentinel-surface relative">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sentinel-cyan/10 border border-sentinel-cyan/20 text-sentinel-cyan text-xs font-mono uppercase tracking-widest mb-4">
            <BrainCircuit className="w-3 h-3" />
            <span>Physician Copilot</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Clinical Documentation <br /><span className="text-sentinel-cyan">Reimagined</span></h2>
          <p className="text-sentinel-muted max-w-2xl mx-auto">
            Real-time diarization, AI-drafted SOAP notes, and automated safety checks. <br />
            <span className="text-white font-medium">Always verified by you.</span>
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start h-auto lg:h-[700px]">
          
          {/* Left: Live Transcript (Diarized) */}
          <div className="lg:col-span-5 h-full flex flex-col">
            <GlassCard className="h-full flex flex-col relative overflow-hidden">
               <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10 z-10">
                 <div className="flex items-center gap-3">
                   <div className="p-2 bg-sentinel-cyan/10 rounded-lg">
                     <Mic className="w-5 h-5 text-sentinel-cyan" />
                   </div>
                   <div>
                     <h4 className="text-sm font-semibold text-white">Live Consultation</h4>
                     <p className="text-xs text-sentinel-muted">Audio Stream Active</p>
                   </div>
                 </div>
                 {step === 'listening' && (
                    <span className="flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-rose-500 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
                    </span>
                 )}
               </div>
               
               <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar z-10">
                 {MOCK_TRANSCRIPT.slice(0, transcriptIndex).map((line, idx) => (
                   <motion.div 
                    initial={{ opacity: 0, x: line.speaker === 'Doctor' ? 20 : -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    key={idx} 
                    className={`flex ${line.speaker === 'Doctor' ? 'justify-end' : 'justify-start'}`}
                   >
                     <div className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed ${
                       line.speaker === 'Doctor' 
                         ? 'bg-sentinel-cyan/10 text-white rounded-tr-none border border-sentinel-cyan/20' 
                         : 'bg-white/5 text-sentinel-muted rounded-tl-none border border-white/10'
                     }`}>
                       <div className="flex items-center gap-2 mb-1 opacity-50 text-xs font-mono uppercase">
                         {line.speaker === 'Doctor' ? <Stethoscope className="w-3 h-3" /> : <User className="w-3 h-3" />}
                         {line.speaker}
                       </div>
                       {line.text}
                     </div>
                   </motion.div>
                 ))}
                 {step === 'listening' && transcriptIndex < MOCK_TRANSCRIPT.length && (
                   <div className="flex items-center gap-2 text-xs text-sentinel-muted animate-pulse">
                     <span className="w-1 h-1 bg-sentinel-muted rounded-full"/>
                     <span className="w-1 h-1 bg-sentinel-muted rounded-full"/>
                     <span className="w-1 h-1 bg-sentinel-muted rounded-full"/>
                   </div>
                 )}
               </div>

               {/* Action Area */}
               <div className="mt-6 pt-4 border-t border-white/10 z-10">
                 {step === 'listening' ? (
                   <Button 
                     onClick={() => { setTranscriptIndex(MOCK_TRANSCRIPT.length); handleAnalyze(); }}
                     className="w-full"
                     disabled={transcriptIndex < 2} // Force user to wait a bit
                   >
                     {transcriptIndex < MOCK_TRANSCRIPT.length ? 'Listening...' : 'End & Generate Note'}
                   </Button>
                 ) : (
                   <div className="flex items-center justify-center text-sentinel-green gap-2 text-sm font-medium">
                     <CheckCircle className="w-4 h-4" />
                     Transcript Secured
                   </div>
                 )}
               </div>
            </GlassCard>
          </div>

          {/* Right: AI Output / Doctor Verification */}
          <div className="lg:col-span-7 h-full flex flex-col">
            <GlassCard className="h-full bg-white/[0.02] relative flex flex-col">
              
              {/* Header */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg transition-colors duration-500 ${step === 'finalized' ? 'bg-sentinel-green/20' : 'bg-sentinel-cyan/10'}`}>
                    {step === 'finalized' ? <FileCheck className="w-5 h-5 text-sentinel-green" /> : <FileText className="w-5 h-5 text-sentinel-cyan" />}
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white">
                      {step === 'listening' ? 'Awaiting Input' : 
                       step === 'analyzing' ? 'Processing...' : 
                       step === 'review' ? 'Review Draft' : 'Finalized Note'}
                    </h4>
                    <p className="text-xs text-sentinel-muted">
                      {step === 'review' ? 'Verify and approve AI suggestions' : 'Integrated EMR Record'}
                    </p>
                  </div>
                </div>
                {step === 'review' && (
                  <span className="px-2 py-1 bg-sentinel-yellow/10 border border-sentinel-yellow/20 text-sentinel-yellow text-xs rounded font-medium flex items-center gap-1">
                    <Edit2 className="w-3 h-3" /> Draft Mode
                  </span>
                )}
              </div>

              {/* Content Area */}
              <div className="flex-1 overflow-y-auto custom-scrollbar relative pr-2">
                {!note && !isAnalyzing(step) && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-sentinel-muted opacity-30">
                    <BrainCircuit className="w-16 h-16 mb-4" />
                    <p className="font-mono text-sm">AI Scribe Idle</p>
                  </div>
                )}
                
                {isAnalyzing(step) && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                     <Loader2 className="w-12 h-12 text-sentinel-cyan animate-spin mb-4" />
                     <p className="text-sentinel-cyan font-mono text-sm animate-pulse">Structuring Clinical Data...</p>
                  </div>
                )}

                <AnimatePresence>
                  {note && (step === 'review' || step === 'finalized') && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-6"
                    >
                      {/* Risk Badge */}
                      <div className={`flex items-start gap-4 p-4 rounded-lg border ${
                        note.riskLevel === 'High' ? 'bg-sentinel-red/10 border-sentinel-red/30' : 
                        note.riskLevel === 'Moderate' ? 'bg-sentinel-yellow/10 border-sentinel-yellow/30' : 
                        'bg-sentinel-green/10 border-sentinel-green/30'
                      }`}>
                         <AlertTriangle className={`w-5 h-5 shrink-0 ${
                            note.riskLevel === 'High' ? 'text-sentinel-red' : 
                            note.riskLevel === 'Moderate' ? 'text-sentinel-yellow' : 'text-sentinel-green'
                         }`} />
                         <div>
                           <h5 className="text-sm font-bold text-white mb-1">AI Risk Assessment: {note.riskLevel}</h5>
                           <p className="text-xs text-sentinel-muted opacity-80">{note.assessment}</p>
                         </div>
                      </div>

                      {/* SOAP Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Section title="Subjective" items={note.subjective} color="cyan" />
                        <Section title="Objective" items={note.objective} color="cyan" />
                      </div>

                      <div className="space-y-2">
                         <h5 className="text-xs font-bold text-sentinel-muted uppercase tracking-wider">Assessment & Plan</h5>
                         <div className="p-3 bg-white/5 rounded-lg border border-white/10 text-sm text-sentinel-text">
                            {note.assessment}
                         </div>
                         <ul className="space-y-2 mt-2">
                           {note.plan.map((p, i) => (
                             <li key={i} className="flex items-start text-sm text-sentinel-text pl-2 border-l-2 border-sentinel-cyan/30">
                               {p}
                             </li>
                           ))}
                         </ul>
                      </div>

                      {/* Prescriptions Section */}
                      <div>
                        <h5 className="text-xs font-bold text-sentinel-cyan uppercase tracking-wider mb-2 flex items-center gap-2">
                          <Pill className="w-3 h-3" /> Suggested Prescriptions
                        </h5>
                        <div className="grid grid-cols-1 gap-2">
                          {note.suggestedPrescriptions.map((med, i) => (
                            <div key={i} className="flex items-center justify-between p-3 bg-white/5 rounded border border-white/10 hover:border-sentinel-cyan/50 transition-colors group cursor-pointer">
                               <span className="text-sm text-white">{med}</span>
                               <div className="w-4 h-4 rounded-full border border-sentinel-muted group-hover:bg-sentinel-cyan group-hover:border-sentinel-cyan transition-all" />
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Patient Summary (Only visible in finalized or as preview) */}
                      {step === 'finalized' && (
                         <div className="p-4 bg-sentinel-green/10 border border-sentinel-green/20 rounded-lg">
                           <h5 className="text-xs font-bold text-sentinel-green uppercase tracking-wider mb-2 flex items-center gap-2">
                             <User className="w-3 h-3" /> Patient Handoff Summary
                           </h5>
                           <p className="text-sm text-white leading-relaxed">
                             "{note.patientSummary}"
                           </p>
                         </div>
                      )}

                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Footer Actions */}
              <div className="mt-6 pt-4 border-t border-white/10">
                {step === 'review' && (
                  <div className="flex gap-4">
                     <Button variant="outline" className="flex-1 text-xs">Edit Note</Button>
                     <Button 
                       onClick={handleFinalize} 
                       className="flex-[2]"
                       icon
                     >
                       Approve & Sign
                     </Button>
                  </div>
                )}
                {step === 'finalized' && (
                   <div className="flex items-center justify-between text-sentinel-green text-sm">
                      <span className="flex items-center gap-2"><CheckCircle className="w-4 h-4" /> Signed by Dr. AI Assistant</span>
                      <Button variant="secondary" className="text-xs py-2 h-auto" onClick={() => setStep('listening')}>New Patient</Button>
                   </div>
                )}
              </div>

            </GlassCard>
          </div>

        </div>
      </div>
    </section>
  );
};

const isAnalyzing = (step: string) => step === 'analyzing';

const Section = ({ title, items, color }: any) => (
  <div>
    <h5 className={`text-xs font-bold text-sentinel-${color} uppercase tracking-wider mb-2`}>{title}</h5>
    <ul className="space-y-2">
      {items.map((item: string, i: number) => (
        <li key={i} className="flex items-start text-sm text-sentinel-muted">
          <span className="mr-2 mt-1.5 w-1 h-1 rounded-full bg-white/30 shrink-0" />
          {item}
        </li>
      ))}
    </ul>
  </div>
);