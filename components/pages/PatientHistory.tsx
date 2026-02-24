import React, { useState, useEffect } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { FileText, Calendar, Download, ChevronRight, Activity } from 'lucide-react';

export const PatientHistory = () => {
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const patientId = 'SENT-1024'; // Mock

    useEffect(() => {
        fetch(`http://localhost:8000/patient-history/${patientId}`)
            .then(res => res.json())
            .then(data => {
                setHistory(data.history || []);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    return (
        <div className="min-h-screen pt-24 pb-12 px-6 container mx-auto max-w-5xl">
            <h1 className="text-3xl font-bold text-white mb-2">My Health Records</h1>
            <p className="text-sentinel-muted mb-8">Access your consultation history, reports, and prescriptions.</p>

            <div className="space-y-4">
                {loading ? (
                    <div className="text-center py-20 text-sentinel-muted">Loading history...</div>
                ) : history.length === 0 ? (
                    <GlassCard className="p-8 text-center">
                        <p className="text-slate-400">No records found yet.</p>
                    </GlassCard>
                ) : (
                    history.map((report: any) => (
                        <GlassCard key={report.id} className="p-0 overflow-hidden group hover:border-sentinel-cyan/50 transition-all">
                            <div className="p-6 flex flex-col md:flex-row justify-between gap-6 items-center">
                                {/* Left: Info */}
                                <div className="flex gap-4 items-start w-full md:w-auto">
                                    <div className="w-12 h-12 rounded-xl bg-sentinel-cyan/10 flex items-center justify-center shrink-0">
                                        <FileText className="w-6 h-6 text-sentinel-cyan" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-white text-lg">{report.summary}</h3>
                                        <div className="flex items-center gap-3 text-sm text-sentinel-muted mt-1">
                                            <span className="flex items-center gap-1">
                                                <Calendar className="w-3 h-3" />
                                                {new Date(report.created_at).toLocaleDateString()}
                                            </span>
                                            <span>•</span>
                                            <span>Dr. {report.doctor_name}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Right: Actions */}
                                <div className="flex items-center gap-4 w-full md:w-auto justify-end">
                                    <div className="hidden md:block text-right mr-4">
                                        <div className="text-xs text-sentinel-muted uppercase tracking-wider mb-1">Status</div>
                                        <span className="px-2 py-1 rounded-full bg-sentinel-green/10 text-sentinel-green text-xs font-bold border border-sentinel-green/20">
                                            {report.status}
                                        </span>
                                    </div>

                                    <button className="p-3 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-white transition-colors" title="Download PDF">
                                        <Download className="w-5 h-5" />
                                    </button>
                                    <button className="px-4 py-2 rounded-lg bg-sentinel-cyan/10 text-sentinel-cyan text-sm font-bold hover:bg-sentinel-cyan/20 transition-all flex items-center gap-2">
                                        View Details <ChevronRight className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </GlassCard>
                    ))
                )}
            </div>
        </div>
    );
};
