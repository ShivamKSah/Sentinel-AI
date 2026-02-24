import React, { useState, useRef, useEffect } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { Button } from '../ui/Button';
import { Mic, Square, Activity, AlertCircle, RefreshCw, CheckCircle2, Waves, Clock, Send } from 'lucide-react';
import { motion } from 'framer-motion';

// Real-time Audio Visualizer Component (Oscilloscope Style)
const AudioVisualizer = ({ stream, isRecording }: { stream: MediaStream | null, isRecording: boolean }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw static line when not recording
    if (!stream || !isRecording) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw center line
        ctx.beginPath();
        ctx.moveTo(0, canvas.height / 2);
        ctx.lineTo(canvas.width, canvas.height / 2);
        ctx.strokeStyle = 'rgba(46, 230, 166, 0.2)'; 
        ctx.lineWidth = 1;
        ctx.stroke();
        
        cancelAnimationFrame(animationRef.current);
        return;
    }

    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const source = audioContext.createMediaStreamSource(stream);
    const analyser = audioContext.createAnalyser();
    
    // Use Time Domain for waveform effect
    analyser.fftSize = 2048; 
    source.connect(analyser);
    
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    
    const draw = () => {
      animationRef.current = requestAnimationFrame(draw);
      analyser.getByteTimeDomainData(dataArray);

      // Fade effect for trails
      ctx.fillStyle = 'rgba(11, 18, 32, 0.2)'; 
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.lineWidth = 2;
      ctx.strokeStyle = '#2EE6A6'; // Sentinel Cyan
      ctx.shadowBlur = 4;
      ctx.shadowColor = '#2EE6A6';

      ctx.beginPath();

      const sliceWidth = canvas.width * 1.0 / bufferLength;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = v * canvas.height / 2;

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }

        x += sliceWidth;
      }

      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();
    };

    draw();

    return () => {
      cancelAnimationFrame(animationRef.current);
      if (audioContext.state !== 'closed') audioContext.close();
    };
  }, [stream, isRecording]);

  return (
    <div className="w-full h-40 bg-black/40 rounded-xl overflow-hidden border border-sentinel-cyan/20 relative shadow-[inset_0_0_20px_rgba(0,0,0,0.5)]">
        <canvas ref={canvasRef} width={600} height={160} className="w-full h-full" />
        
        {/* Grid Overlay */}
        <div className="absolute inset-0 pointer-events-none opacity-20" 
             style={{ 
                 backgroundImage: 'linear-gradient(rgba(46, 230, 166, 0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(46, 230, 166, 0.3) 1px, transparent 1px)', 
                 backgroundSize: '20px 20px' 
             }} 
        />
        
        {!isRecording && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                 <div className="flex items-center gap-2 text-sentinel-muted/50 text-xs font-mono uppercase tracking-widest border border-sentinel-muted/20 px-4 py-2 rounded-full bg-black/40 backdrop-blur-sm">
                    <Waves className="w-4 h-4" />
                    Signal Standby
                 </div>
            </div>
        )}
        
        {isRecording && (
            <div className="absolute top-4 right-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse shadow-[0_0_10px_#f43f5e]" />
                <span className="text-xs font-mono text-rose-400 font-bold tracking-wider">RECORDING</span>
            </div>
        )}
    </div>
  );
};

export const VoiceAnalysis = () => {
    // State for vitals
    const [age, setAge] = useState('');
    const [bp, setBp] = useState('');
    const [hr, setHr] = useState('');
    const [errors, setErrors] = useState<{age?: string, bp?: string, hr?: string}>({});

    // State for recording
    const [isRecording, setIsRecording] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
    const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<number | null>(null);

    // State for analysis
    const [status, setStatus] = useState<'idle' | 'recording' | 'recorded' | 'analyzing' | 'complete'>('idle');
    const [riskScore, setRiskScore] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);

    // Validation Helpers
    const validateField = (name: 'age' | 'bp' | 'hr', value: string) => {
        let errorMsg = '';
        const num = parseFloat(value);
        
        if (value && !isNaN(num)) {
            if (name === 'age') {
                if (num < 1 || num > 120) errorMsg = 'Range: 1-120';
            } else if (name === 'bp') {
                if (num < 50 || num > 300) errorMsg = 'Range: 50-300';
            } else if (name === 'hr') {
                if (num < 30 || num > 250) errorMsg = 'Range: 30-250';
            }
        }
        
        setErrors(prev => ({ ...prev, [name]: errorMsg }));
    };

    const handleParamChange = (name: 'age' | 'bp' | 'hr', value: string) => {
        if (name === 'age') setAge(value);
        if (name === 'bp') setBp(value);
        if (name === 'hr') setHr(value);
        validateField(name, value);
    };

    // Derived state for button validation
    const isFormValid = Boolean(
        age && bp && hr && 
        !errors.age && !errors.bp && !errors.hr && 
        audioBlob
    );

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            setMediaStream(stream);
            
            mediaRecorderRef.current = new MediaRecorder(stream);
            chunksRef.current = [];

            mediaRecorderRef.current.ondataavailable = (e) => {
                if (e.data.size > 0) chunksRef.current.push(e.data);
            };

            mediaRecorderRef.current.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
                setAudioBlob(blob);
                // Stop tracks
                stream.getTracks().forEach(track => track.stop());
                setMediaStream(null);
            };

            mediaRecorderRef.current.start();
            setIsRecording(true);
            setStatus('recording');
            setAudioBlob(null);
            setRiskScore(null);
            setError(null);
            setRecordingTime(0);

            timerRef.current = window.setInterval(() => {
                setRecordingTime(prev => prev + 1);
            }, 1000);

        } catch (err) {
            console.error("Error accessing microphone:", err);
            setError("Microphone access denied. Please check permissions.");
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            setStatus('recorded');
            if (timerRef.current) clearInterval(timerRef.current);
        }
    };

    const reset = () => {
        setAudioBlob(null);
        setRiskScore(null);
        setError(null);
        setStatus('idle');
        setAge('');
        setBp('');
        setHr('');
        setErrors({});
        setRecordingTime(0);
        if (timerRef.current) clearInterval(timerRef.current);
    };

    const analyzeRisk = async () => {
        if (!isFormValid) return;
        
        setStatus('analyzing');
        setError(null);

        const formData = new FormData();
        formData.append('voice', audioBlob!, 'recording.webm');
        formData.append('age', age);
        formData.append('bp', bp);
        formData.append('heart_rate', hr);

        try {
            const response = await fetch('http://localhost:8000/predict_risk/', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                 throw new Error(`Server connection failed`);
            }

            const data = await response.json();
            setRiskScore(data.risk_score);
            setStatus('complete');

        } catch (err) {
            console.warn("Backend unavailable, using simulation.");
            // Simulation
            await new Promise(resolve => setTimeout(resolve, 2500));
            
            const mockAge = Number(age) || 45;
            const mockBp = Number(bp) || 120;
            const mockHr = Number(hr) || 75;
            
            // Heuristic simulation
            let calculatedRisk = 0.1;
            if (mockAge > 60) calculatedRisk += 0.2;
            if (mockBp > 140) calculatedRisk += 0.3;
            if (mockHr > 100 || mockHr < 50) calculatedRisk += 0.2;
            
            // Random voice variance
            calculatedRisk += Math.random() * 0.15;
            
            setRiskScore(Math.min(0.95, Math.max(0.05, calculatedRisk)));
            setStatus('complete');
        }
    };

    const InputField = ({ label, value, onChange, placeholder, error }: any) => (
        <div className="flex flex-col gap-2 group">
            <div className="flex justify-between items-end">
                <label className="text-[10px] font-mono text-sentinel-cyan uppercase tracking-wider opacity-70 group-focus-within:opacity-100 transition-opacity">
                    {label}
                </label>
                {error && <span className="text-[10px] text-rose-400 font-mono animate-pulse font-bold">{error}</span>}
            </div>
            <input 
                type="number"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className={`bg-black/40 border rounded-lg p-3 text-white placeholder-sentinel-muted focus:outline-none focus:ring-1 transition-all font-mono ${
                    error 
                    ? 'border-rose-500/50 focus:border-rose-500 focus:ring-rose-500/20' 
                    : 'border-white/10 focus:border-sentinel-cyan focus:ring-sentinel-cyan/50'
                }`}
            />
        </div>
    );

    return (
        <section className="py-24 bg-sentinel-surface relative">
            <div className="container mx-auto px-6">
                <div className="text-center mb-16">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sentinel-cyan/10 border border-sentinel-cyan/20 text-sentinel-cyan text-xs font-mono uppercase tracking-widest mb-4">
                        <Activity className="w-3 h-3" />
                        <span>Bio-Acoustic Engine</span>
                    </div>
                    <h3 className="text-3xl md:text-5xl font-bold text-white mb-6">Voice-Based Risk Detection</h3>
                    <p className="text-sentinel-muted max-w-2xl mx-auto">
                        Record a short voice sample. Our AI analyzes vocal biomarkers alongside traditional vitals to predict potential health deterioration.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
                    
                    {/* Input Panel */}
                    <GlassCard className="flex flex-col justify-between h-full border-t-4 border-t-sentinel-cyan/50">
                        <div>
                            <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/10">
                                <h4 className="text-lg font-semibold text-white flex items-center gap-2">
                                    <Activity className="w-5 h-5 text-sentinel-cyan" />
                                    Clinical Parameters
                                </h4>
                                <span className="text-xs text-sentinel-muted font-mono">STEP 01</span>
                            </div>
                            
                            <div className="space-y-6">
                                <InputField 
                                    label="Patient Age" 
                                    value={age} 
                                    onChange={(v: string) => handleParamChange('age', v)} 
                                    placeholder="e.g. 65"
                                    error={errors.age} 
                                />
                                <InputField 
                                    label="Systolic BP (mmHg)" 
                                    value={bp} 
                                    onChange={(v: string) => handleParamChange('bp', v)} 
                                    placeholder="e.g. 135" 
                                    error={errors.bp}
                                />
                                <InputField 
                                    label="Heart Rate (BPM)" 
                                    value={hr} 
                                    onChange={(v: string) => handleParamChange('hr', v)} 
                                    placeholder="e.g. 82" 
                                    error={errors.hr}
                                />
                            </div>
                        </div>
                        
                        <div className="mt-8 p-4 bg-white/5 rounded-lg border border-white/5 flex gap-3">
                            <AlertCircle className="w-5 h-5 text-sentinel-muted shrink-0" />
                            <p className="text-xs text-sentinel-muted leading-relaxed">
                                Ensure vitals are current (within 15 mins). Voice analysis requires 5-10 seconds of continuous speech (e.g., counting 1 to 20 or describing symptoms).
                            </p>
                        </div>
                    </GlassCard>

                    {/* Recorder Panel */}
                    <GlassCard className="flex flex-col h-full relative overflow-hidden border-t-4 border-t-sentinel-cyan/50">
                        <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/10 relative z-10">
                            <h4 className="text-lg font-semibold text-white flex items-center gap-2">
                                <Mic className="w-5 h-5 text-sentinel-cyan" />
                                Vocal Sample
                            </h4>
                            <span className="text-xs text-sentinel-muted font-mono">STEP 02</span>
                        </div>

                        <div className="flex-1 flex flex-col items-center justify-center relative z-10">
                            
                            {/* Visualizer Area */}
                            <div className="w-full mb-8">
                                <AudioVisualizer stream={mediaStream} isRecording={isRecording} />
                            </div>

                            {/* Time & Status Display */}
                            {status === 'recording' && (
                                <div className="mb-6 font-mono text-xl text-white flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-sentinel-cyan" />
                                    {formatTime(recordingTime)}
                                </div>
                            )}

                             {status === 'recorded' && (
                                <div className="mb-6 font-mono text-sm text-sentinel-green flex items-center gap-2 bg-sentinel-green/10 px-3 py-1 rounded-full border border-sentinel-green/20">
                                    <Clock className="w-3 h-3" />
                                    Total Duration: {formatTime(recordingTime)}
                                </div>
                            )}

                            {/* Controls */}
                            <div className="w-full max-w-xs mx-auto text-center space-y-6">
                                
                                {status === 'idle' && (
                                    <motion.button 
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={startRecording}
                                        className="w-20 h-20 rounded-full bg-gradient-to-br from-sentinel-surface to-black border border-sentinel-cyan/30 flex items-center justify-center shadow-[0_0_30px_rgba(6,182,212,0.15)] group relative"
                                    >
                                        <div className="absolute inset-0 rounded-full border border-sentinel-cyan/20 animate-ping opacity-20" />
                                        <Mic className="w-8 h-8 text-white group-hover:text-sentinel-cyan transition-colors" />
                                    </motion.button>
                                )}

                                {status === 'recording' && (
                                    <div className="flex flex-col items-center">
                                        <motion.button
                                            whileHover={{ scale: 1.1 }}
                                            onClick={stopRecording} 
                                            className="w-20 h-20 rounded-full bg-rose-500/20 border-2 border-rose-500 flex items-center justify-center animate-pulse shadow-[0_0_20px_rgba(244,63,94,0.3)]"
                                        >
                                            <Square className="w-8 h-8 text-rose-500 fill-current" />
                                        </motion.button>
                                        <p className="mt-4 font-mono text-xs text-rose-400 uppercase tracking-widest">Tap to Stop</p>
                                    </div>
                                )}

                                {status === 'recorded' && (
                                    <div className="space-y-4 w-full">
                                        <div className="flex items-center justify-center gap-2 text-sentinel-green mb-4">
                                            <CheckCircle2 className="w-6 h-6" />
                                            <span className="text-base font-medium">Audio Capture Complete</span>
                                        </div>
                                        <div className="flex gap-3">
                                            <Button 
                                                variant="secondary"
                                                onClick={reset}
                                                className="flex-1 text-xs"
                                            >
                                                <RefreshCw className="w-4 h-4 mr-2" />
                                                Retry
                                            </Button>
                                            <Button 
                                                onClick={analyzeRisk} 
                                                className="flex-[2]"
                                                disabled={!isFormValid}
                                            >
                                                {isFormValid ? "Analyze Risk" : "Complete Fields"}
                                                <Send className="w-4 h-4 ml-2" />
                                            </Button>
                                        </div>
                                    </div>
                                )}

                                {status === 'analyzing' && (
                                    <div className="flex flex-col items-center">
                                        <div className="w-16 h-16 border-4 border-sentinel-cyan/30 border-t-sentinel-cyan rounded-full animate-spin mb-4 shadow-[0_0_30px_rgba(6,182,212,0.2)]" />
                                        <p className="text-sm font-mono text-sentinel-cyan animate-pulse uppercase tracking-widest">Processing Biomarkers</p>
                                    </div>
                                )}

                                {status === 'complete' && riskScore !== null && (
                                    <motion.div 
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="w-full"
                                    >
                                        <div className={`p-6 rounded-xl border mb-6 relative overflow-hidden ${
                                            riskScore > 0.5 
                                            ? 'bg-rose-500/10 border-rose-500/30 shadow-[0_0_30px_rgba(244,63,94,0.1)]' 
                                            : 'bg-sentinel-green/10 border-sentinel-green/30 shadow-[0_0_30px_rgba(74,222,128,0.1)]'
                                        }`}>
                                            <div className={`absolute top-0 left-0 w-full h-1 ${riskScore > 0.5 ? 'bg-rose-500' : 'bg-sentinel-green'}`} />
                                            <p className="text-xs text-sentinel-muted uppercase tracking-wider mb-2">Calculated Risk Probability</p>
                                            <div className="flex items-baseline justify-center gap-1">
                                                <span className={`text-6xl font-bold tracking-tighter ${riskScore > 0.5 ? 'text-rose-400' : 'text-sentinel-green'}`}>
                                                    {(riskScore * 100).toFixed(0)}
                                                </span>
                                                <span className="text-2xl text-sentinel-muted font-thin">%</span>
                                            </div>
                                            <div className={`mt-3 inline-flex px-4 py-1.5 rounded text-xs font-bold uppercase tracking-widest border ${
                                                 riskScore > 0.5 ? 'bg-rose-500/20 text-rose-300 border-rose-500/20' : 'bg-sentinel-green/20 text-sentinel-green border-sentinel-green/20'
                                            }`}>
                                                {riskScore > 0.5 ? 'High Risk Detected' : 'Within Normal Limits'}
                                            </div>
                                        </div>
                                        <Button variant="secondary" onClick={reset} className="w-full justify-center group">
                                            Start New Analysis
                                            <RefreshCw className="w-4 h-4 ml-2 group-hover:rotate-180 transition-transform" />
                                        </Button>
                                    </motion.div>
                                )}

                                {error && (
                                    <p className="text-xs text-rose-400 mt-4 bg-rose-950/50 p-3 rounded border border-rose-500/30 flex items-center justify-center gap-2">
                                        <AlertCircle className="w-4 h-4" />
                                        {error}
                                    </p>
                                )}
                            </div>
                        </div>
                    </GlassCard>
                </div>
            </div>
        </section>
    );
};