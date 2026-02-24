import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Square, Save, User, Stethoscope, FileText, Activity, Brain } from 'lucide-react';
import { GlassCard } from '../ui/GlassCard';

// Types
interface Message {
    id: string;
    sender: 'doctor' | 'patient';
    text: string;
    timestamp: Date;
}

interface LiveConsultationProps {
    onEndConsultation: (transcript: string) => void;
}

export const LiveConsultation: React.FC<LiveConsultationProps> = ({ onEndConsultation }) => {
    const [isRecording, setIsRecording] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [recordingDuration, setRecordingDuration] = useState(0);

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<number | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Scroll to bottom on new message
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Start Recording
    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);

            mediaRecorderRef.current = mediaRecorder;
            chunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    chunksRef.current.push(event.data);
                }
            };

            mediaRecorder.start(1000);
            setIsRecording(true);

            timerRef.current = window.setInterval(() => {
                setRecordingDuration(prev => prev + 1);
            }, 1000);

        } catch (error) {
            console.error("Error accessing microphone:", error);
            alert("Could not access microphone. Please check permissions.");
        }
    };

    // Stop Recording
    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());

            if (timerRef.current) clearInterval(timerRef.current);
            setIsRecording(false);

            // Generate full transcript from messages for the demo flow
            const fullTranscript = messages.map(m => `${m.sender.toUpperCase()}: ${m.text}`).join('\n');
            onEndConsultation(fullTranscript);
        }
    };

    // Simulate Live Diarized Conversation (Timeline matching the screenshot)
    useEffect(() => {
        let timeoutIds: number[] = [];

        if (isRecording && messages.length === 0) {
            const script = [
                { sender: 'doctor', text: "Good morning, James. I see you've been having some trouble breathing?", delay: 1000 },
                { sender: 'patient', text: "Yes, doctor. It's been about two days now. It feels heavy, mostly when I lie down to sleep.", delay: 4000 },
                { sender: 'doctor', text: "Any sharp pain in the chest or radiating to your arm?", delay: 8000 },
                { sender: 'patient', text: "No sharp pain, just a tightness. But I do feel really tired.", delay: 12000 },
                { sender: 'doctor', text: "I see you have a history of high blood pressure. Have you been taking your meds?", delay: 16000 },
                { sender: 'patient', text: "I missed a few doses last week when I ran out.", delay: 20000 },
                { sender: 'doctor', text: "Okay, let's check your lungs and get your pressure measured.", delay: 24000 },
            ] as const;

            script.forEach(({ sender, text, delay }) => {
                const id = window.setTimeout(() => {
                    setMessages(prev => [...prev, {
                        id: Date.now().toString() + Math.random(),
                        sender: sender as 'doctor' | 'patient',
                        text,
                        timestamp: new Date()
                    }]);
                }, delay);
                timeoutIds.push(id);
            });
        }

        return () => timeoutIds.forEach(window.clearTimeout);
    }, [isRecording]);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="min-h-screen pt-24 pb-12 px-6 container mx-auto max-w-7xl">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[calc(100vh-140px)]">

                {/* LEFT PANEL: Live Consultation Chat */}
                <div className="flex flex-col h-full bg-[#0B1221] border border-white/10 rounded-2xl overflow-hidden shadow-2xl relative">

                    {/* Header */}
                    <div className="p-4 border-b border-white/5 flex justify-between items-center bg-[#0f172a]/50">
                        <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isRecording ? 'bg-sentinel-cyan/20 animate-pulse' : 'bg-white/5'}`}>
                                <Mic className={`w-5 h-5 ${isRecording ? 'text-sentinel-cyan' : 'text-slate-400'}`} />
                            </div>
                            <div>
                                <h2 className="text-white font-bold text-sm">Live Consultation</h2>
                                <p className="text-xs text-sentinel-cyan flex items-center gap-2">
                                    {isRecording ? 'Audio Stream Active' : 'Microphone Ready'}
                                </p>
                            </div>
                        </div>
                        {isRecording && (
                            <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
                        )}
                    </div>

                    {/* Chat Stream */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gradient-to-b from-[#0B1221] to-[#0f172a]">
                        {messages.length === 0 && !isRecording && (
                            <div className="flex flex-col items-center justify-center h-full text-slate-500 opacity-50">
                                <Mic className="w-16 h-16 mb-4" />
                                <p className="text-sm">Press "Start Consultation" to begin</p>
                            </div>
                        )}

                        {messages.map((msg) => (
                            <motion.div
                                key={msg.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="flex flex-col gap-1 max-w-[90%]"
                            >
                                <div className="flex items-center gap-2 text-[10px] font-bold tracking-widest uppercase opacity-50 mb-1 ml-1">
                                    {msg.sender === 'doctor' ? (
                                        <>
                                            <Stethoscope className="w-3 h-3 text-sentinel-cyan" />
                                            <span className="text-sentinel-cyan">Doctor</span>
                                        </>
                                    ) : (
                                        <>
                                            <User className="w-3 h-3 text-slate-400" />
                                            <span className="text-slate-400">Patient</span>
                                        </>
                                    )}
                                </div>

                                <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-lg backdrop-blur-sm border ${msg.sender === 'doctor'
                                        ? 'bg-[#1e293b] border-sentinel-cyan/20 text-white rounded-tl-none'
                                        : 'bg-[#0f172a] border-white/5 text-slate-300 rounded-tr-none'
                                    }`}>
                                    {msg.text}
                                </div>
                            </motion.div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Footer Controls */}
                    <div className="p-4 border-t border-white/5 bg-[#0f172a]/80 backdrop-blur-md">
                        {!isRecording ? (
                            <button
                                onClick={startRecording}
                                className="w-full py-4 bg-sentinel-cyan hover:bg-emerald-400 text-sentinel-dark font-bold rounded-xl transition-all shadow-lg hover:shadow-sentinel-cyan/20 flex items-center justify-center gap-2"
                            >
                                <Mic className="w-5 h-5" />
                                Start Live Consultation
                            </button>
                        ) : (
                            <button
                                onClick={stopRecording}
                                className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-sentinel-dark font-bold rounded-xl transition-all shadow-lg hover:shadow-emerald-500/20 flex items-center justify-center gap-2"
                            >
                                <Square className="w-5 h-5 fill-current" />
                                End & Generate Note
                            </button>
                        )}
                    </div>
                </div>

                {/* RIGHT PANEL: AI Analysis / EMR Placeholder */}
                <div className="flex flex-col h-full bg-[#0B1221] border border-white/10 rounded-2xl overflow-hidden relative opacity-80">
                    <div className="p-4 border-b border-white/5 flex items-center gap-3 bg-[#0f172a]/50">
                        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                            <FileText className="w-5 h-5 text-sentinel-cyan" />
                        </div>
                        <div>
                            <h2 className="text-white font-bold text-sm">Awaiting Input</h2>
                            <p className="text-xs text-slate-500">Integrated EMR Record</p>
                        </div>
                    </div>

                    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
                        {/* Background Grid */}
                        <div className="absolute inset-0 bg-grid-pattern opacity-5" />

                        {isRecording ? (
                            <div className="relative z-10 flex flex-col items-center">
                                <div className="w-24 h-24 rounded-full bg-sentinel-cyan/5 border border-sentinel-cyan/20 flex items-center justify-center mb-6 relative">
                                    <Brain className="w-10 h-10 text-sentinel-cyan opacity-50" />
                                    <div className="absolute inset-0 border border-sentinel-cyan/30 rounded-full animate-ping opacity-20" />
                                </div>
                                <h3 className="text-xl font-bold text-white mb-2">AI Scribe Active</h3>
                                <p className="text-slate-500 text-sm max-w-xs leading-relaxed">
                                    Processing voice patterns and extracting clinical entities in real-time...
                                </p>

                                {/* Fake Streaming Entities */}
                                <div className="mt-8 space-y-3 w-full max-w-xs">
                                    <AnimatePresence>
                                        {messages.length > 1 && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className="bg-white/5 border border-white/10 p-3 rounded-lg flex items-center gap-3"
                                            >
                                                <Activity className="w-4 h-4 text-sentinel-yellow" />
                                                <div className="text-left">
                                                    <div className="text-[10px] text-slate-500 uppercase tracking-wider">Symptom Detected</div>
                                                    <div className="text-sm text-white font-mono">Shortness of Breath</div>
                                                </div>
                                            </motion.div>
                                        )}
                                        {messages.length > 5 && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className="bg-white/5 border border-white/10 p-3 rounded-lg flex items-center gap-3"
                                            >
                                                <Activity className="w-4 h-4 text-sentinel-red" />
                                                <div className="text-left">
                                                    <div className="text-[10px] text-slate-500 uppercase tracking-wider">Risk Factor</div>
                                                    <div className="text-sm text-white font-mono">Hypertension (Non-compliance)</div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center relative z-10 opacity-30">
                                <Brain className="w-20 h-20 text-slate-500 mb-4" />
                                <h3 className="font-mono text-slate-500 uppercase tracking-widest">AI Scribe Idle</h3>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
