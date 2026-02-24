import React, { useState, useRef, useEffect } from 'react';
import { FileAudio, Stethoscope, FileText, Upload, AlertCircle, CheckCircle, Download, Mic, Square, Loader2 } from 'lucide-react';
import { transcribeAudio, generateSOAPNote, handleAPIError } from '../../services/api';
import { generateSOAPNotePDF } from '../../utils/pdfExport';

export const DoctorDashboard = () => {
    const [audioFile, setAudioFile] = useState<File | null>(null);
    const [isTranscribing, setIsTranscribing] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [soapNote, setSoapNote] = useState<any>(null);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState<'upload' | 'transcript' | 'soap'>('upload');

    // Recording State
    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            chunksRef.current = [];

            mediaRecorderRef.current.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunksRef.current.push(e.data);
                }
            };

            mediaRecorderRef.current.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                const file = new File([blob], `consultation_recording_${new Date().getTime()}.webm`, { type: 'audio/webm' });
                setAudioFile(file);

                // Stop all tracks to release microphone
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorderRef.current.start();
            setIsRecording(true);
            setError('');

            // Start Timer
            setRecordingTime(0);
            timerRef.current = setInterval(() => {
                setRecordingTime(prev => prev + 1);
            }, 1000);

        } catch (err) {
            console.error('Error accessing microphone:', err);
            setError('Could not access microphone. Please check permissions.');
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);

            if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
            }
        }
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
            if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
                mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    const parseSOAPNote = (text: string) => {
        const extractSection = (section: string) => {
            const regex = new RegExp(`${section}\\s*\\([A-Za-z]+\\):\\s*([\\s\\S]*?)(?=\\n\\s*[A-Z]\\s*\\([A-Za-z]+\\):|---|$)`);
            const match = text.match(regex);
            return match ? match[1].trim() : '';
        };

        return {
            subjective: extractSection('S'),
            objective: extractSection('O'),
            assessment: extractSection('A'),
            plan: extractSection('P')
        };
    };

    const handleDownloadPDF = () => {
        if (!soapNote) return;

        const sections = parseSOAPNote(soapNote.soap_note);

        generateSOAPNotePDF({
            subjective: sections.subjective,
            objective: sections.objective,
            assessment: sections.assessment,
            plan: sections.plan,
            icd10_codes: soapNote.icd_suggestions?.map((icd: any) => `${icd.code} - ${icd.description}`),
            follow_up_actions: soapNote.follow_up_actions,
            patientName: "Patient #12345", // Mock data for now
            doctorName: "Dr. Sentinel",
            date: new Date().toLocaleDateString()
        });
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setAudioFile(e.target.files[0]);
            setTranscript('');
            setSoapNote(null);
            setError('');
        }
    };

    const handleTranscribe = async () => {
        if (!audioFile) {
            setError('Please select an audio file or record a consultation');
            return;
        }

        setIsTranscribing(true);
        setError('');

        try {
            const data = await transcribeAudio(audioFile);
            setTranscript(data.transcript);
            setActiveTab('transcript');
        } catch (err) {
            setError(handleAPIError(err));
        } finally {
            setIsTranscribing(false);
        }
    };

    const handleGenerateSOAP = async () => {
        if (!transcript) {
            setError('Please transcribe audio first');
            return;
        }

        setError('');

        try {
            const data = await generateSOAPNote(transcript);
            setSoapNote(data);
            setActiveTab('soap');
        } catch (err) {
            setError(handleAPIError(err));
        }
    };

    return (
        <div className="min-h-screen bg-sentinel-dark pt-24 pb-16">
            <div className="container mx-auto px-6 max-w-6xl">
                {/* Header */}
                <div className="mb-8">
                    <div className="inline-flex items-center gap-2 bg-sentinel-cyan/10 border border-sentinel-cyan/30 rounded-full px-4 py-2 mb-4">
                        <Stethoscope className="w-4 h-4 text-sentinel-cyan" />
                        <span className="text-sm text-sentinel-cyan font-medium">Clinical Copilot</span>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
                        Doctor Dashboard
                    </h1>
                    <p className="text-xl text-sentinel-muted">
                        AI-powered consultation transcription and SOAP note generation
                    </p>
                </div>

                {/* Tab Navigation */}
                <div className="flex gap-2 mb-8 border-b border-white/10">
                    <button
                        onClick={() => setActiveTab('upload')}
                        className={`px-6 py-3 font-medium transition-all border-b-2 ${activeTab === 'upload'
                            ? 'text-sentinel-cyan border-sentinel-cyan'
                            : 'text-sentinel-muted border-transparent hover:text-white'
                            }`}
                    >
                        <div className="flex items-center gap-2">
                            <Upload className="w-4 h-4" />
                            Record / Upload
                        </div>
                    </button>
                    <button
                        onClick={() => setActiveTab('transcript')}
                        disabled={!transcript}
                        className={`px-6 py-3 font-medium transition-all border-b-2 disabled:opacity-50 disabled:cursor-not-allowed ${activeTab === 'transcript'
                            ? 'text-sentinel-cyan border-sentinel-cyan'
                            : 'text-sentinel-muted border-transparent hover:text-white'
                            }`}
                    >
                        <div className="flex items-center gap-2">
                            <FileAudio className="w-4 h-4" />
                            Transcript
                        </div>
                    </button>
                    <button
                        onClick={() => setActiveTab('soap')}
                        disabled={!soapNote}
                        className={`px-6 py-3 font-medium transition-all border-b-2 disabled:opacity-50 disabled:cursor-not-allowed ${activeTab === 'soap'
                            ? 'text-sentinel-cyan border-sentinel-cyan'
                            : 'text-sentinel-muted border-transparent hover:text-white'
                            }`}
                    >
                        <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4" />
                            SOAP Notes
                        </div>
                    </button>
                </div>

                {/* Error Display */}
                {error && (
                    <div className="glass border border-red-500/30 bg-red-500/10 rounded-xl p-4 mb-8 flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="text-red-400 font-medium">Error</p>
                            <p className="text-red-300/80 text-sm mt-1">{error}</p>
                        </div>
                    </div>
                )}

                {/* Upload/Record Tab */}
                {activeTab === 'upload' && (
                    <div className="glass border border-white/10 rounded-2xl p-8">
                        <div className="flex flex-col items-center">
                            <div className="w-20 h-20 rounded-full bg-sentinel-cyan/10 flex items-center justify-center mb-6">
                                <FileAudio className="w-10 h-10 text-sentinel-cyan" />
                            </div>

                            <h2 className="text-2xl font-bold text-white mb-2">Start Consultation</h2>
                            <p className="text-sentinel-muted mb-8 text-center max-w-2xl">
                                Record a live conversation with your patient or upload an existing audio file.
                            </p>

                            {/* Two Options: Record or Upload */}
                            <div className="grid md:grid-cols-2 gap-6 w-full max-w-3xl">
                                {/* Option 1: Live Recording */}
                                <div className={`relative overflow-hidden border rounded-xl p-6 transition-all ${isRecording
                                        ? 'bg-red-500/10 border-red-500/50 shadow-[0_0_30px_rgba(239,68,68,0.2)]'
                                        : 'bg-white/5 border-white/10 hover:bg-white/10'
                                    }`}>
                                    <div className="flex flex-col items-center text-center">
                                        <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-all ${isRecording ? 'bg-red-500/20 text-red-400 scale-110' : 'bg-sentinel-cyan/10 text-sentinel-cyan'
                                            }`}>
                                            {isRecording ? <div className="w-3 h-3 bg-red-500 rounded-full animate-ping" /> : <Mic className="w-8 h-8" />}
                                        </div>

                                        <h3 className="text-lg font-bold text-white mb-1">Live Recording</h3>

                                        {isRecording ? (
                                            <div className="mb-4">
                                                <p className="text-red-400 font-mono text-xl font-bold mb-1">{formatTime(recordingTime)}</p>
                                                <p className="text-red-300/70 text-sm">Listening...</p>
                                            </div>
                                        ) : (
                                            <p className="text-sentinel-muted text-sm mb-6">Use microphone to record consultation directly</p>
                                        )}

                                        {!isRecording ? (
                                            <button
                                                onClick={startRecording}
                                                className="w-full bg-sentinel-cyan text-sentinel-dark font-bold py-3 px-6 rounded-lg hover:bg-sentinel-cyan/90 transition-all flex items-center justify-center gap-2"
                                            >
                                                <Mic className="w-4 h-4" />
                                                Start Listening
                                            </button>
                                        ) : (
                                            <button
                                                onClick={stopRecording}
                                                className="w-full bg-red-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-red-600 transition-all flex items-center justify-center gap-2"
                                            >
                                                <Square className="w-4 h-4 fill-current" />
                                                Stop Recording
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Option 2: File Upload */}
                                <div className="border border-white/10 bg-white/5 rounded-xl p-6 hover:bg-white/10 transition-all flex flex-col items-center justify-center text-center">
                                    <div className="w-16 h-16 rounded-full bg-blue-500/10 text-blue-400 flex items-center justify-center mb-4">
                                        <Upload className="w-8 h-8" />
                                    </div>
                                    <h3 className="text-lg font-bold text-white mb-1">Upload Audio</h3>
                                    <p className="text-sentinel-muted text-sm mb-6">Supported formats: MP3, WAV, M4A</p>

                                    <label className="w-full">
                                        <input
                                            type="file"
                                            accept="audio/*"
                                            onChange={handleFileChange}
                                            className="hidden"
                                        />
                                        <div className="w-full bg-white/10 text-white font-bold py-3 px-6 rounded-lg hover:bg-white/20 transition-all cursor-pointer flex items-center justify-center gap-2 border border-white/10">
                                            <Upload className="w-4 h-4" />
                                            Choose File
                                        </div>
                                    </label>
                                </div>
                            </div>

                            {/* Selected File & Transcribe Button */}
                            {audioFile && (
                                <div className="mt-8 p-4 bg-sentinel-cyan/5 border border-sentinel-cyan/20 rounded-xl w-full max-w-2xl animate-fade-in">
                                    <div className="flex items-center justify-between gap-4 mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-sentinel-cyan/20 p-2 rounded-lg text-sentinel-cyan">
                                                <FileAudio className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <p className="text-white font-medium">{audioFile.name}</p>
                                                <p className="text-sentinel-muted text-sm">{(audioFile.size / 1024 / 1024).toFixed(2)} MB</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => setAudioFile(null)}
                                            className="text-sentinel-muted hover:text-white"
                                        >
                                            Change
                                        </button>
                                    </div>

                                    <button
                                        onClick={handleTranscribe}
                                        disabled={isTranscribing}
                                        className="w-full bg-sentinel-cyan hover:bg-sentinel-cyan/90 text-sentinel-dark py-4 rounded-xl font-bold text-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(46,230,166,0.3)] hover:shadow-[0_0_30px_rgba(46,230,166,0.5)]"
                                    >
                                        {isTranscribing ? (
                                            <span className="flex items-center justify-center gap-3">
                                                <Loader2 className="w-6 h-6 animate-spin" />
                                                Processing Audio...
                                            </span>
                                        ) : (
                                            'Transcribe Consultation'
                                        )}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Transcript Tab */}
                {activeTab === 'transcript' && transcript && (
                    <div className="glass border border-white/10 rounded-2xl p-8">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <CheckCircle className="w-6 h-6 text-green-400" />
                                <h2 className="text-2xl font-bold text-white">Transcription Complete</h2>
                            </div>
                            <button
                                onClick={handleGenerateSOAP}
                                className="bg-sentinel-cyan hover:bg-sentinel-cyan/90 text-sentinel-dark px-6 py-2 rounded-lg font-bold transition-all"
                            >
                                Generate SOAP Notes
                            </button>
                        </div>

                        <div className="bg-white/5 rounded-lg p-6 border border-white/10">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-white font-semibold">Consultation Transcript</h3>
                                <button className="text-sentinel-cyan text-sm hover:underline">
                                    Edit
                                </button>
                            </div>
                            <div className="text-sentinel-muted whitespace-pre-wrap leading-relaxed">
                                {transcript}
                            </div>
                        </div>
                    </div>
                )}

                {/* SOAP Notes Tab */}
                {activeTab === 'soap' && soapNote && (
                    <div className="space-y-6">
                        {/* SOAP Note */}
                        <div className="glass border border-white/10 rounded-2xl p-8">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-bold text-white">SOAP Note</h2>
                                <div className="flex gap-2">
                                    <button
                                        onClick={handleDownloadPDF}
                                        className="flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white border border-white/20 px-4 py-2 rounded-lg transition-all"
                                    >
                                        <Download className="w-4 h-4" />
                                        Download PDF
                                    </button>
                                    <button className="bg-sentinel-cyan hover:bg-sentinel-cyan/90 text-sentinel-dark px-6 py-2 rounded-lg font-bold transition-all">
                                        Save & Confirm
                                    </button>
                                </div>
                            </div>

                            <div className="bg-white/5 rounded-lg p-6 border border-white/10">
                                <pre className="text-sentinel-muted whitespace-pre-wrap font-mono text-sm leading-relaxed">
                                    {soapNote.soap_note}
                                </pre>
                            </div>
                        </div>

                        {/* ICD Suggestions */}
                        {soapNote.icd_suggestions && soapNote.icd_suggestions.length > 0 && (
                            <div className="glass border border-white/10 rounded-2xl p-8">
                                <h3 className="text-xl font-bold text-white mb-4">ICD-10 Code Suggestions</h3>
                                <div className="space-y-3">
                                    {soapNote.icd_suggestions.map((icd: any, index: number) => (
                                        <div
                                            key={index}
                                            className="bg-white/5 rounded-lg p-4 border border-white/10 flex justify-between items-center hover:bg-white/10 transition-all cursor-pointer"
                                        >
                                            <div>
                                                <div className="text-sentinel-cyan font-bold mb-1">{icd.code}</div>
                                                <div className="text-sentinel-muted text-sm">{icd.description}</div>
                                            </div>
                                            <button className="text-white text-sm px-4 py-2 border border-white/20 rounded hover:bg-white/5 transition-all">
                                                Add
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Follow-up Actions */}
                        {soapNote.follow_up_actions && soapNote.follow_up_actions.length > 0 && (
                            <div className="glass border border-white/10 rounded-2xl p-8">
                                <h3 className="text-xl font-bold text-white mb-4">Follow-up Checklist</h3>
                                <div className="space-y-3">
                                    {soapNote.follow_up_actions.map((action: string, index: number) => (
                                        <label
                                            key={index}
                                            className="flex items-center gap-3 bg-white/5 rounded-lg p-4 border border-white/10 hover:bg-white/10 transition-all cursor-pointer"
                                        >
                                            <input type="checkbox" className="w-5 h-5 rounded border-white/20" />
                                            <span className="text-white">{action}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Disclaimer */}
                        <div className="glass border border-yellow-500/30 bg-yellow-500/10 rounded-xl p-6">
                            <p className="text-yellow-200 text-sm">
                                <strong className="text-yellow-100">Important:</strong> AI-generated draft. Doctor must review,
                                verify, and approve all information before finalizing the consultation record.
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
