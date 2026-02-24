import React, { useState, useEffect } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { FileText, Calendar, Download, ChevronRight, User, Search, Filter } from 'lucide-react';

export const DoctorDrafts = () => {
    const [reports, setReports] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetch('http://localhost:8000/doctor/all-reports')
            .then(res => res.json())
            .then(data => {
                setReports(data.reports || []);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    const filteredReports = reports.filter(r =>
        r.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.summary.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="min-h-screen pt-24 pb-12 px-6 container mx-auto max-w-6xl">
            <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Patient Records & Drafts</h1>
                    <p className="text-sentinel-muted">Review all past consultations and finalized reports.</p>
                </div>

                <div className="flex gap-3 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sentinel-muted" />
                        <input
                            type="text"
                            placeholder="Search patient..."
                            className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-sentinel-cyan/50"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button className="p-2 bg-white/5 border border-white/10 rounded-lg text-sentinel-muted hover:text-white transition-colors">
                        <Filter className="w-5 h-5" />
                    </button>
                </div>
            </div>

            <div className="space-y-4">
                {loading ? (
                    <div className="text-center py-20 text-sentinel-muted">Loading records...</div>
                ) : filteredReports.length === 0 ? (
                    <GlassCard className="p-12 text-center flex flex-col items-center justify-center opacity-50">
                        <FileText className="w-12 h-12 mb-4 text-sentinel-muted" />
                        <p className="text-lg font-bold text-white">No records found</p>
                        <p className="text-sentinel-muted">Start a consultation to generate new reports.</p>
                    </GlassCard>
                ) : (
                    filteredReports.map((report: any) => (
                        <GlassCard key={report.id} className="p-0 overflow-hidden group hover:border-sentinel-cyan/50 transition-all">
                            <div className="p-6 flex flex-col md:flex-row justify-between gap-6 items-center">
                                {/* Left: Info */}
                                <div className="flex gap-4 items-center w-full md:w-auto">
                                    <div className="w-12 h-12 rounded-full bg-sentinel-cyan/10 flex items-center justify-center shrink-0 border border-sentinel-cyan/20">
                                        <User className="w-5 h-5 text-sentinel-cyan" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-white text-lg">{report.patient_name} <span className="text-xs text-sentinel-muted font-normal ml-2">ID: {report.patient_id}</span></h3>
                                        <div className="flex items-center gap-3 text-sm text-sentinel-muted mt-1">
                                            <span className="flex items-center gap-1">
                                                <Calendar className="w-3 h-3" />
                                                {new Date(report.created_at).toLocaleDateString()}
                                            </span>
                                            <span className="w-1 h-1 rounded-full bg-white/20" />
                                            <span className="text-sentinel-cyan">{report.summary}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Right: Actions */}
                                <div className="flex items-center gap-4 w-full md:w-auto justify-end">
                                    <div className="hidden md:block text-right mr-4">
                                        <span className="px-2 py-1 rounded-full bg-sentinel-green/10 text-sentinel-green text-xs font-bold border border-sentinel-green/20">
                                            {report.status}
                                        </span>
                                    </div>

                                    <a
                                        href={report.pdf_url}
                                        target="_blank"
                                        className="p-3 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-white transition-colors"
                                        title="Download PDF"
                                    >
                                        <Download className="w-5 h-5" />
                                    </a>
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
