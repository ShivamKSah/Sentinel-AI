import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Play, Pause, Upload, AlertCircle, CheckCircle, Activity, Volume2, RotateCcw, Radio, Download } from 'lucide-react';
import { predictVoiceRisk, handleAPIError } from '../../services/api';
import { generateVoiceRiskPDF } from '../../utils/pdfExport';

export const PatientPortal = () => {
    const [audioFile, setAudioFile] = useState<File | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState<string>('');

    // Audio playback state
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const audioRef = useRef<HTMLAudioElement>(null);
    const [audioURL, setAudioURL] = useState<string>('');

    // Voice recording state
    const [isRecording, setIsRecording] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const [recordingMode, setRecordingMode] = useState<'upload' | 'record'>('upload');
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    // Create audio URL when file is selected
    useEffect(() => {
        if (audioFile) {
            const url = URL.createObjectURL(audioFile);
            setAudioURL(url);
            return () => URL.revokeObjectURL(url);
        }
    }, [audioFile]);

    // Audio event handlers
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const updateTime = () => setCurrentTime(audio.currentTime);
        const updateDuration = () => setDuration(audio.duration);
        const handleEnded = () => setIsPlaying(false);

        audio.addEventListener('timeupdate', updateTime);
        audio.addEventListener('loadedmetadata', updateDuration);
        audio.addEventListener('ended', handleEnded);

        return () => {
            audio.removeEventListener('timeupdate', updateTime);
            audio.removeEventListener('loadedmetadata', updateDuration);
            audio.removeEventListener('ended', handleEnded);
        };
    }, [audioURL]);

    // Recording timer
    useEffect(() => {
        if (isRecording && !isPaused) {
            timerRef.current = setInterval(() => {
                setRecordingTime(prev => prev + 1);
            }, 1000);
        } else {
            if (timerRef.current) clearInterval(timerRef.current);
        }
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [isRecording, isPaused]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setAudioFile(e.target.files[0]);
            setResult(null);
            setError('');
            setIsPlaying(false);
            setCurrentTime(0);
            setRecordingMode('upload');
        }
    };

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            chunksRef.current = [];

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunksRef.current.push(e.data);
                }
            };

            mediaRecorder.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                const file = new File([blob], `recording-${Date.now()}.webm`, { type: 'audio/webm' });
                setAudioFile(file);
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorder.start();
            setIsRecording(true);
            setRecordingTime(0);
            setRecordingMode('record');
            setResult(null);
            setError('');
        } catch (err) {
            setError('Failed to access microphone. Please grant permission.');
            console.error('Recording error:', err);
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            setIsPaused(false);
        }
    };

    const pauseRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            if (isPaused) {
                mediaRecorderRef.current.resume();
                setIsPaused(false);
            } else {
                mediaRecorderRef.current.pause();
                setIsPaused(true);
            }
        }
    };

    const togglePlayPause = () => {
        const audio = audioRef.current;
        if (!audio) return;

        if (isPlaying) {
            audio.pause();
        } else {
            audio.play();
        }
        setIsPlaying(!isPlaying);
    };

    const restartAudio = () => {
        const audio = audioRef.current;
        if (!audio) return;

        audio.currentTime = 0;
        if (!isPlaying) {
            audio.play();
            setIsPlaying(true);
        }
    };

    const formatTime = (time: number) => {
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    const analyzeVoice = async () => {
        if (!audioFile) {
            setError('Please select an audio file');
            return;
        }

        setIsAnalyzing(true);
        setError('');

        try {
            const data = await predictVoiceRisk(audioFile);
            setResult(data);
        } catch (err) {
            setError(handleAPIError(err));
        } finally {
            setIsAnalyzing(false);
        }
    };

    const getRiskColor = (level: string) => {
        switch (level) {
            case 'Low': return 'text-green-400 bg-green-500/10 border-green-500/30';
            case 'Medium': return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30';
            case 'High': return 'text-red-400 bg-red-500/10 border-red-500/30';
            default: return 'text-gray-400 bg-gray-500/10 border-gray-500/30';
        }
    };

    return (
        <div className="min-h-screen bg-sentinel-dark pt-24 pb-16">
            <div className="container mx-auto px-6 max-w-4xl">
                {/* Header */}
                <div className="text-center mb-12">
                    <div className="inline-flex items-center gap-2 bg-sentinel-cyan/10 border border-sentinel-cyan/30 rounded-full px-4 py-2 mb-4">
                        <Activity className="w-4 h-4 text-sentinel-cyan" />
                        <span className="text-sm text-sentinel-cyan font-medium">Early Risk Screening</span>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
                        Voice Health Analysis
                    </h1>
                    <p className="text-xl text-sentinel-muted max-w-2xl mx-auto">
                        Record or upload a voice sample for early health risk assessment using AI-powered voice biomarkers
                    </p>
                </div>

                {/* Input Method Tabs */}
                <div className="flex gap-4 mb-8">
                    <button
                        onClick={() => setRecordingMode('record')}
                        className={`flex-1 py-3 px-6 rounded-xl font-semibold transition-all ${recordingMode === 'record'
                            ? 'bg-sentinel-cyan text-sentinel-dark'
                            : 'glass border border-white/10 text-white hover:bg-white/5'
                            }`}
                    >
                        <Mic className="w-5 h-5 inline mr-2" />
                        Record Live
                    </button>
                    <button
                        onClick={() => setRecordingMode('upload')}
                        className={`flex-1 py-3 px-6 rounded-xl font-semibold transition-all ${recordingMode === 'upload'
                            ? 'bg-sentinel-cyan text-sentinel-dark'
                            : 'glass border border-white/10 text-white hover:bg-white/5'
                            }`}
                    >
                        <Upload className="w-5 h-5 inline mr-2" />
                        Upload File
                    </button>
                </div>

                {/* Recording Section */}
                {recordingMode === 'record' && (
                    <div className="glass border border-white/10 rounded-2xl p-8 mb-8">
                        <div className="flex flex-col items-center">
                            <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-6 transition-all ${isRecording
                                ? 'bg-red-500/20 animate-pulse'
                                : 'bg-sentinel-cyan/10'
                                }`}>
                                {isRecording ? (
                                    <Radio className="w-10 h-10 text-red-500" />
                                ) : (
                                    <Mic className="w-10 h-10 text-sentinel-cyan" />
                                )}
                            </div>

                            <h2 className="text-2xl font-bold text-white mb-2">
                                {isRecording ? 'Recording in Progress' : 'Record Voice Sample'}
                            </h2>
                            <p className="text-sentinel-muted mb-6 text-center">
                                {isRecording
                                    ? `Recording: ${formatTime(recordingTime)} - Speak clearly for 10-30 seconds`
                                    : 'Click the button below to start recording'
                                }
                            </p>

                            {/* Recording Controls */}
                            <div className="flex gap-4">
                                {!isRecording ? (
                                    <button
                                        onClick={startRecording}
                                        className="bg-gradient-to-r from-sentinel-cyan to-sentinel-green hover:shadow-lg hover:shadow-sentinel-cyan/30 text-sentinel-dark px-8 py-4 rounded-xl font-bold transition-all flex items-center gap-2"
                                    >
                                        <Mic className="w-5 h-5" />
                                        Start Recording
                                    </button>
                                ) : (
                                    <>
                                        <button
                                            onClick={pauseRecording}
                                            className="bg-white/10 hover:bg-white/20 border border-white/20 text-white px-6 py-3 rounded-lg font-semibold transition-all flex items-center gap-2"
                                        >
                                            {isPaused ? (
                                                <>
                                                    <Play className="w-4 h-4" />
                                                    Resume
                                                </>
                                            ) : (
                                                <>
                                                    <Pause className="w-4 h-4" />
                                                    Pause
                                                </>
                                            )}
                                        </button>
                                        <button
                                            onClick={stopRecording}
                                            className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-lg font-semibold transition-all flex items-center gap-2"
                                        >
                                            <Square className="w-4 h-4" />
                                            Stop Recording
                                        </button>
                                    </>
                                )}
                            </div>

                            {/* Recording Tips */}
                            {!isRecording && !audioFile && (
                                <div className="mt-8 glass-high border border-sentinel-cyan/20 rounded-xl p-4 max-w-md">
                                    <p className="text-sm text-sentinel-muted text-center">
                                        <strong className="text-white">Tips:</strong> Find a quiet place, speak naturally for 10-30 seconds,
                                        and ensure your microphone is working properly.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Upload Section */}
                {recordingMode === 'upload' && (
                    <div className="glass border border-white/10 rounded-2xl p-8 mb-8">
                        <div className="flex flex-col items-center">
                            <div className="w-20 h-20 rounded-full bg-sentinel-cyan/10 flex items-center justify-center mb-6">
                                <Upload className="w-10 h-10 text-sentinel-cyan" />
                            </div>

                            <h2 className="text-2xl font-bold text-white mb-2">Upload Voice Sample</h2>
                            <p className="text-sentinel-muted mb-6 text-center">
                                Upload an existing audio file (10-30 seconds recommended)
                            </p>

                            <label className="cursor-pointer">
                                <input
                                    type="file"
                                    accept="audio/*"
                                    onChange={handleFileChange}
                                    className="hidden"
                                />
                                <div className="flex items-center gap-3 bg-white/5 hover:bg-white/10 border border-white/20 rounded-lg px-6 py-3 transition-all">
                                    <Upload className="w-5 h-5 text-sentinel-cyan" />
                                    <span className="text-white font-medium">
                                        {audioFile && recordingMode === 'upload' ? audioFile.name : 'Choose Audio File'}
                                    </span>
                                </div>
                            </label>
                        </div>
                    </div>
                )}

                {/* Audio Player Section (Shown after recording or upload) */}
                {audioFile && (
                    <div className="glass border border-white/10 rounded-2xl p-8 mb-8 animate-fade-in">
                        <div className="space-y-6">
                            {/* Hidden audio element */}
                            <audio ref={audioRef} src={audioURL} />

                            {/* Success Badge */}
                            <div className="flex items-center justify-center gap-2">
                                <CheckCircle className="w-5 h-5 text-sentinel-green" />
                                <span className="text-sentinel-green font-semibold">
                                    {recordingMode === 'record' ? 'Recording Complete!' : 'File Uploaded!'}
                                </span>
                            </div>

                            {/* Audio Player UI */}
                            <div className="glass-high border border-sentinel-cyan/20 rounded-xl p-6">
                                <div className="flex items-center gap-3 mb-4">
                                    <Volume2 className="w-5 h-5 text-sentinel-cyan" />
                                    <h3 className="text-white font-semibold">Audio Preview</h3>
                                </div>

                                {/* Progress Bar */}
                                <div className="mb-4">
                                    <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden cursor-pointer">
                                        <div
                                            className="h-full bg-gradient-to-r from-sentinel-cyan to-sentinel-green transition-all"
                                            style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
                                        />
                                    </div>
                                    <div className="flex justify-between mt-2">
                                        <span className="text-xs text-sentinel-muted font-mono">
                                            {formatTime(currentTime)}
                                        </span>
                                        <span className="text-xs text-sentinel-muted font-mono">
                                            {formatTime(duration)}
                                        </span>
                                    </div>
                                </div>

                                {/* Playback Controls */}
                                <div className="flex items-center justify-center gap-3">
                                    <button
                                        onClick={restartAudio}
                                        className="w-10 h-10 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center transition-all group"
                                        title="Restart"
                                    >
                                        <RotateCcw className="w-4 h-4 text-sentinel-muted group-hover:text-white transition-colors" />
                                    </button>

                                    <button
                                        onClick={togglePlayPause}
                                        className="w-14 h-14 rounded-full bg-gradient-to-r from-sentinel-cyan to-sentinel-green hover:shadow-lg hover:shadow-sentinel-cyan/30 flex items-center justify-center transition-all transform hover:scale-105"
                                        title={isPlaying ? "Pause" : "Play Sample"}
                                    >
                                        {isPlaying ? (
                                            <Pause className="w-6 h-6 text-sentinel-dark" />
                                        ) : (
                                            <Play className="w-6 h-6 text-sentinel-dark ml-1" />
                                        )}
                                    </button>

                                    <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                                        <span className="text-xs text-sentinel-cyan font-mono">
                                            {Math.round((audioFile.size / 1024 / 1024) * 100) / 100}MB
                                        </span>
                                    </div>
                                </div>

                                {/* Waveform Visualization */}
                                <div className="mt-6 flex items-center justify-center gap-1 h-12">
                                    {[...Array(40)].map((_, i) => (
                                        <div
                                            key={i}
                                            className="flex-1 bg-sentinel-cyan/30 rounded-full transition-all"
                                            style={{
                                                height: `${20 + Math.random() * 60}%`,
                                                opacity: currentTime / duration > i / 40 ? 1 : 0.3,
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>

                            {/* Analyze Button */}
                            <button
                                onClick={analyzeVoice}
                                disabled={isAnalyzing}
                                className="w-full bg-sentinel-cyan hover:bg-sentinel-cyan/90 text-sentinel-dark px-8 py-4 rounded-xl font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-sentinel-cyan/20 hover:shadow-sentinel-cyan/40"
                            >
                                {isAnalyzing ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <div className="w-5 h-5 border-2 border-sentinel-dark/30 border-t-sentinel-dark rounded-full animate-spin" />
                                        Analyzing Voice Biomarkers...
                                    </span>
                                ) : (
                                    <span className="flex items-center justify-center gap-2">
                                        <Activity className="w-5 h-5" />
                                        Analyze Voice Sample
                                    </span>
                                )}
                            </button>
                        </div>
                    </div>
                )}

                {/* Error Display */}
                {error && (
                    <div className="glass border border-red-500/30 bg-red-500/10 rounded-xl p-4 mb-8 flex items-start gap-3 animate-fade-in">
                        <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="text-red-400 font-medium">Error</p>
                            <p className="text-red-300/80 text-sm mt-1">{error}</p>
                        </div>
                    </div>
                )}

                {/* Results Display */}
                {result && (
                    <div className="glass border border-white/10 rounded-2xl p-8 animate-fade-in">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <CheckCircle className="w-6 h-6 text-green-400" />
                                <h2 className="text-2xl font-bold text-white">Analysis Complete</h2>
                            </div>
                            <button
                                onClick={() => generateVoiceRiskPDF({
                                    patientName: "Patient #12345",
                                    date: new Date().toLocaleDateString(),
                                    riskScore: result.risk_score,
                                    riskLevel: result.risk_level,
                                    explanation: result.explanation,
                                    recommendations: ["Consult with a healthcare provider", "Monitor symptoms daily", "Schedule a follow-up screening"]
                                })}
                                className="flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white border border-white/20 px-4 py-2 rounded-lg transition-all"
                            >
                                <Download className="w-4 h-4" />
                                Download Report
                            </button>
                        </div>

                        {/* Risk Score Gauge */}
                        <div className="mb-8">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-sentinel-muted text-sm">Risk Score</span>
                                <span className="text-white font-bold text-lg">{(result.risk_score * 100).toFixed(1)}%</span>
                            </div>
                            <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-green-500 via-yellow-500 to-red-500 transition-all duration-1000"
                                    style={{ width: `${result.risk_score * 100}%` }}
                                />
                            </div>
                        </div>

                        {/* Risk Level Badge */}
                        <div className="mb-6">
                            <div className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 border ${getRiskColor(result.risk_level)}`}>
                                <div className="w-2 h-2 rounded-full bg-current" />
                                <span className="font-bold">{result.risk_level} Risk</span>
                            </div>
                        </div>

                        {/* Explanation */}
                        <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                            <p className="text-sentinel-muted text-sm mb-1">Analysis Summary</p>
                            <p className="text-white">{result.explanation}</p>
                        </div>

                        {/* Disclaimer */}
                        <div className="mt-6 pt-6 border-t border-white/10">
                            <p className="text-sentinel-muted text-sm">
                                <strong className="text-white">Disclaimer:</strong> This is a screening tool for early risk detection only.
                                It does not provide medical diagnosis. Please consult a healthcare professional for proper medical evaluation.
                            </p>
                        </div>
                    </div>
                )}

                {/* Info Cards */}
                {!result && (
                    <div className="grid md:grid-cols-3 gap-6 mt-12">
                        <div className="glass border border-white/10 rounded-xl p-6">
                            <div className="w-10 h-10 rounded-lg bg-sentinel-cyan/10 flex items-center justify-center mb-4">
                                <span className="text-sentinel-cyan font-bold">1</span>
                            </div>
                            <h3 className="text-white font-semibold mb-2">Record or Upload</h3>
                            <p className="text-sentinel-muted text-sm">
                                Record live or upload a voice sample (10-30 seconds)
                            </p>
                        </div>

                        <div className="glass border border-white/10 rounded-xl p-6">
                            <div className="w-10 h-10 rounded-lg bg-sentinel-cyan/10 flex items-center justify-center mb-4">
                                <span className="text-sentinel-cyan font-bold">2</span>
                            </div>
                            <h3 className="text-white font-semibold mb-2">Preview & Play</h3>
                            <p className="text-sentinel-muted text-sm">
                                Listen to your recording before analyzing
                            </p>
                        </div>

                        <div className="glass border border-white/10 rounded-xl p-6">
                            <div className="w-10 h-10 rounded-lg bg-sentinel-cyan/10 flex items-center justify-center mb-4">
                                <span className="text-sentinel-cyan font-bold">3</span>
                            </div>
                            <h3 className="text-white font-semibold mb-2">Get Results</h3>
                            <p className="text-sentinel-muted text-sm">
                                Receive AI-powered early risk assessment
                            </p>
                        </div>
                    </div>
                )}
            </div>

            <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
      `}</style>
        </div>
    );
};
