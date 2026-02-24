import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Check, Edit3, FileText, Calendar, Pill, Activity, AlertTriangle, Save, ArrowRight, Printer } from 'lucide-react';
import { GlassCard } from '../ui/GlassCard';

interface NoteApprovalProps {
    transcript: string;
    onApprove: (reportData: any) => void;
}

export const NoteApproval: React.FC<NoteApprovalProps> = ({ transcript, onApprove }) => {
    const [isLoading, setIsLoading] = useState(true);
    const [soapNote, setSoapNote] = useState('');
    const [icdSuggestions, setIcdSuggestions] = useState<any[]>([]);
    const [prescription, setPrescription] = useState([
        { name: 'Amoxicillin', dose: '500mg', freq: 'Twice daily', duration: '5 days' }
    ]);
    const [followUpDate, setFollowUpDate] = useState('2024-02-05');
    const [patientName, setPatientName] = useState('James Anderson'); // Mock context

    // Simulation of AI Generation
    useEffect(() => {
        const generateAI = async () => {
            setIsLoading(true);
            try {
                // Call Backend
                const response = await fetch('http://localhost:8000/generate-soap', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ transcript })
                });

                if (response.ok) {
                    const data = await response.json();
                    setSoapNote(data.soap_note);
                    setIcdSuggestions(data.icd_suggestions);
                    if (data.suggested_rx && data.suggested_rx.length > 0) {
                        setPrescription(data.suggested_rx);
                    }
                } else {
                    // Fallback
                    setSoapNote("SOAP Note generation failed. Please fill manually.");
                }
            } catch (e) {
                console.error(e);
                setSoapNote("Error connecting to AI engine.");
            } finally {
                setIsLoading(false);
            }
        };

        if (transcript) {
            generateAI();
        } else {
            // Demo mode if no transcript passed
            setSoapNote(`SOAP NOTE (DRAFT)
S: Patient reports chest pain...
O: BP 145/92...
A: Hypertension...
P: Monitor...`);
            setPrescription([
                { name: 'Amlodipine', dose: '5mg', freq: 'Once daily', duration: '30 days' }
            ]);
            setIsLoading(false);
        }
    }, [transcript]);

    const handleApprove = async () => {
        const reportData = {
            patientId: 'SENT-1024',
            patientName,
            doctorName: 'Dr. Sarah Smith',
            transcript,
            soapNote,
            diagnosis: icdSuggestions[0]?.description || 'General Checkup',
            prescription,
            labTests: ['Chest X-Ray', 'CBC'],
            followUpDate
        };

        // Call generate report API
        try {
            const res = await fetch('http://localhost:8000/generate-report', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(reportData)
            });
            const data = await res.json();
            if (data.success) {
                onApprove(data);
            }
        } catch (e) {
            alert("Failed to generate report");
        }
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-screen text-sentinel-cyan">
                <div className="w-16 h-16 border-4 border-sentinel-cyan border-t-transparent rounded-full animate-spin mb-4" />
                <h2 className="text-xl font-mono animate-pulse">Analysing Clinical Data...</h2>
                <p className="text-sm text-sentinel-muted mt-2">Extracting Symptoms • Structuring SOAP • Checking Interactions</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen pt-24 pb-12 px-6 container mx-auto max-w-6xl">
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                        <Edit3 className="w-8 h-8 text-sentinel-yellow" />
                        Doctor Approval Dashboard
                    </h1>
                    <p className="text-sentinel-muted">Review, Edit and Finalize AI-Generated Clinical Notes.</p>
                </div>
                <div className="flex gap-4">
                    <button className="px-6 py-2 border border-white/10 rounded-lg text-sentinel-muted hover:text-white transition-colors">
                        Save Draft
                    </button>
                    <button
                        onClick={handleApprove}
                        className="px-8 py-3 bg-sentinel-cyan hover:bg-emerald-400 text-sentinel-dark font-bold rounded-lg shadow-lg hover:shadow-sentinel-cyan/20 flex items-center gap-2 transition-all"
                    >
                        <Check className="w-5 h-5" />
                        Approve & Generate Final Report
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                {/* LEFT: SOAP Note Editor */}
                <div className="lg:col-span-7 space-y-6">
                    <GlassCard className="p-0 overflow-hidden flex flex-col h-full min-h-[600px]">
                        <div className="bg-white/5 p-4 border-b border-white/10 flex justify-between items-center">
                            <h3 className="font-bold text-white flex items-center gap-2">
                                <FileText className="w-4 h-4 text-sentinel-cyan" />
                                SOAP Note (AI Draft)
                            </h3>
                            <span className="text-xs text-sentinel-yellow bg-sentinel-yellow/10 px-2 py-1 rounded border border-sentinel-yellow/20">
                                Review Required
                            </span>
                        </div>
                        <textarea
                            value={soapNote}
                            onChange={(e) => setSoapNote(e.target.value)}
                            className="flex-1 w-full bg-transparent p-6 text-slate-300 font-mono text-sm leading-relaxed focus:outline-none resize-none"
                        />
                    </GlassCard>
                </div>

                {/* RIGHT: Structured Data */}
                <div className="lg:col-span-5 space-y-6">

                    {/* Diagnosis / ICD */}
                    <GlassCard className="p-6">
                        <h3 className="font-bold text-white flex items-center gap-2 mb-4">
                            <Activity className="w-4 h-4 text-sentinel-cyan" />
                            Suggested Diagnosis (ICD-10)
                        </h3>
                        <div className="space-y-2">
                            {icdSuggestions.map((icd, idx) => (
                                <div key={idx} className="flex justify-between items-center p-3 rounded-lg bg-white/5 border border-white/10 hover:border-sentinel-cyan/50 cursor-pointer group transition-all">
                                    <div>
                                        <div className="font-mono text-sentinel-cyan text-sm font-bold">{icd.code}</div>
                                        <div className="text-xs text-slate-400">{icd.description}</div>
                                    </div>
                                    <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Check className="w-4 h-4 text-sentinel-cyan" />
                                    </div>
                                </div>
                            ))}
                            {icdSuggestions.length === 0 && <p className="text-sm text-sentinel-muted italic">No specific ICD codes detected.</p>}
                        </div>
                    </GlassCard>

                    {/* Prescriptions */}
                    <GlassCard className="p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-white flex items-center gap-2">
                                <Pill className="w-4 h-4 text-purple-400" />
                                Rx Recommendations
                            </h3>
                            <button className="text-xs text-sentinel-cyan hover:underline">+ Add Med</button>
                        </div>

                        <div className="space-y-3">
                            {prescription.map((med, idx) => (
                                <div key={idx} className="p-3 rounded-lg bg-white/5 border border-white/10 flex flex-col gap-2">
                                    <div className="flex justify-between">
                                        <input className="bg-transparent font-bold text-white focus:outline-none w-full" value={med.name} onChange={() => { }} />
                                        <button className="text-xs text-red-400 hover:text-red-300">Remove</button>
                                    </div>
                                    <div className="grid grid-cols-3 gap-2 text-xs">
                                        <input className="bg-white/5 rounded px-2 py-1 text-slate-300" value={med.dose} onChange={() => { }} />
                                        <input className="bg-white/5 rounded px-2 py-1 text-slate-300" value={med.freq} onChange={() => { }} />
                                        <input className="bg-white/5 rounded px-2 py-1 text-slate-300" value={med.duration} onChange={() => { }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </GlassCard>

                    {/* Warning */}
                    <div className="p-4 rounded-xl bg-sentinel-red/10 border border-sentinel-red/30 flex gap-3 items-start">
                        <AlertTriangle className="w-5 h-5 text-sentinel-red shrink-0" />
                        <div>
                            <h4 className="text-sm font-bold text-sentinel-red mb-1">Doctor Verification Required</h4>
                            <p className="text-xs text-sentinel-red/80 leading-relaxed">
                                AI suggestions are based on voice patterns and clinical guidelines but may contain errors. Please verify all dosages and diagnoses before finalizing.
                            </p>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};
