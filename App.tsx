import React, { useState } from 'react';
import { Hero } from './components/sections/Hero';
import { Problem } from './components/sections/Problem';
import { Detection } from './components/sections/Detection';
import { VoiceAnalysis } from './components/sections/VoiceAnalysis';
import { Copilot } from './components/sections/Copilot';
import { Dashboard } from './components/sections/Dashboard';
import { Impact } from './components/sections/Impact';
import { Footer } from './components/Footer';
import { PatientPortal } from './components/pages/PatientPortal';
import { DoctorDashboard } from './components/pages/DoctorDashboard';
import { Analytics } from './components/pages/Analytics';
import { LiveConsultation } from './components/pages/LiveConsultation';
import { NoteApproval } from './components/pages/NoteApproval';
import { PatientHistory } from './components/pages/PatientHistory'; // Import History
import { DoctorDrafts } from './components/pages/DoctorDrafts'; // Import Drafts
import { ChatBot, ChatButton } from './components/ChatBot';
import { Activity, Stethoscope, BarChart3, Mic, ClipboardCheck, History } from 'lucide-react';

type Page = 'home' | 'patient' | 'doctor' | 'analytics' | 'live' | 'approval' | 'history' | 'drafts';

// Navbar Component
const Navbar = ({ currentPage, onNavigate }: { currentPage: Page; onNavigate: (page: Page) => void }) => (
  <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5 h-16 flex items-center">
    <div className="container mx-auto px-6 flex justify-between items-center">
      <button
        onClick={() => onNavigate('home')}
        className="text-xl font-bold tracking-tight text-white flex items-center gap-2 hover:opacity-80 transition-opacity"
      >
        <div className="w-3 h-3 bg-sentinel-cyan rounded-sm rotate-45" />
        Sentinel
      </button>
      <div className="hidden md:flex space-x-6 text-sm font-medium text-sentinel-muted">
        <button
          onClick={() => onNavigate('home')}
          className={`hover:text-sentinel-cyan transition-colors ${currentPage === 'home' ? 'text-sentinel-cyan' : ''}`}
        >
          Platform
        </button>
        <button
          onClick={() => onNavigate('patient')}
          className={`hover:text-sentinel-cyan transition-colors ${currentPage === 'patient' ? 'text-sentinel-cyan' : ''}`}
        >
          Patient Portal
        </button>
        <button
          onClick={() => onNavigate('doctor')}
          className={`hover:text-sentinel-cyan transition-colors ${['doctor', 'live', 'approval', 'drafts'].includes(currentPage) ? 'text-sentinel-cyan' : ''}`}
        >
          Doctor Dashboard
        </button>
        <button
          onClick={() => onNavigate('analytics')}
          className={`hover:text-sentinel-cyan transition-colors ${currentPage === 'analytics' ? 'text-sentinel-cyan' : ''}`}
        >
          Analytics
        </button>
      </div>
      <button className="text-sm font-medium text-white border border-white/20 px-4 py-2 rounded hover:bg-white/5 transition-all">
        Login
      </button>
    </div>
  </nav>
);

// Landing Page Component
const LandingPage = ({ onNavigate }: { onNavigate: (page: Page) => void }) => (
  <>
    <Hero />
    <Problem />
    <Detection />
    <VoiceAnalysis />
    <Copilot />
    <Dashboard />
    <Impact />

    {/* Portal Access Section */}
    <section className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-radial from-sentinel-cyan/10 to-transparent opacity-50 pointer-events-none" />
      <div className="container mx-auto px-6 relative z-10">
        <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 text-center">
          Access the Platform
        </h2>
        <p className="text-xl text-sentinel-muted mb-12 max-w-2xl mx-auto text-center">
          Choose your portal to get started with Sentinel Health AI
        </p>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Patient Portal Card */}
          <button
            onClick={() => onNavigate('history')}
            className="glass border border-white/10 rounded-2xl p-8 text-left hover:border-sentinel-cyan/50 transition-all group"
          >
            <div className="w-16 h-16 rounded-xl bg-sentinel-cyan/10 flex items-center justify-center mb-6 group-hover:bg-sentinel-cyan/20 transition-all">
              <History className="w-8 h-8 text-sentinel-cyan" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">Patient History</h3>
            <p className="text-sentinel-muted mb-6">
              View your automated reports, prescriptions, and timeline.
            </p>
            <div className="text-sentinel-cyan font-medium flex items-center gap-2">
              View Records
              <span className="transform group-hover:translate-x-2 transition-transform">→</span>
            </div>
          </button>

          {/* Doctor Dashboard Card */}
          <button
            onClick={() => onNavigate('doctor')}
            className="glass border border-white/10 rounded-2xl p-8 text-left hover:border-sentinel-cyan/50 transition-all group"
          >
            <div className="w-16 h-16 rounded-xl bg-sentinel-cyan/10 flex items-center justify-center mb-6 group-hover:bg-sentinel-cyan/20 transition-all">
              <Stethoscope className="w-8 h-8 text-sentinel-cyan" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">Doctor Copilot</h3>
            <p className="text-sentinel-muted mb-6">
              Start live consultations, review AI transcripts, and finalize notes.
            </p>
            <div className="text-sentinel-cyan font-medium flex items-center gap-2">
              Launch Dashboard
              <span className="transform group-hover:translate-x-2 transition-transform">→</span>
            </div>
          </button>

          {/* Analytics Card */}
          <button
            onClick={() => onNavigate('analytics')}
            className="glass border border-white/10 rounded-2xl p-8 text-left hover:border-sentinel-cyan/50 transition-all group"
          >
            <div className="w-16 h-16 rounded-xl bg-sentinel-cyan/10 flex items-center justify-center mb-6 group-hover:bg-sentinel-cyan/20 transition-all">
              <BarChart3 className="w-8 h-8 text-sentinel-cyan" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">Analytics</h3>
            <p className="text-sentinel-muted mb-6">
              View platform metrics, trends, and impact dashboard
            </p>
            <div className="text-sentinel-cyan font-medium flex items-center gap-2">
              View Analytics
              <span className="transform group-hover:translate-x-2 transition-transform">→</span>
            </div>
          </button>
        </div>
      </div>
    </section>

    <Footer />
  </>
);

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeTranscript, setActiveTranscript] = useState('');

  const renderPage = () => {
    switch (currentPage) {
      case 'patient':
        return <PatientPortal />;
      case 'history':
        return <PatientHistory />;
      case 'doctor':
        return (
          <div className="pt-24 container mx-auto px-6 text-center">
            <h1 className="text-3xl font-bold text-white mb-8">Doctor Workspace</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <button onClick={() => setCurrentPage('live')} className="p-12 glass rounded-2xl border-sentinel-cyan/30 border-2 hover:bg-sentinel-cyan/10 transition-all flex flex-col items-center gap-4">
                <Mic className="w-16 h-16 text-sentinel-cyan" />
                <span className="text-2xl font-bold text-white">Start Live Consultation</span>
                <span className="text-sentinel-muted">AI Voice Transcription & Notes</span>
              </button>
              <button onClick={() => setCurrentPage('drafts')} className="p-12 glass rounded-2xl border-white/10 border hover:bg-white/5 transition-all flex flex-col items-center gap-4 group">
                <ClipboardCheck className="w-16 h-16 text-slate-500 group-hover:text-sentinel-cyan transition-colors" />
                <span className="text-2xl font-bold text-slate-400 group-hover:text-white transition-colors">Review Past Records</span>
                <span className="text-slate-600 group-hover:text-sentinel-muted transition-colors">Access Patient History & Drafts</span>
              </button>
            </div>
          </div>
        );
      case 'live':
        return <LiveConsultation onEndConsultation={(t) => {
          setActiveTranscript(t);
          setCurrentPage('approval');
        }} />;
      case 'approval':
        return <NoteApproval transcript={activeTranscript} onApprove={() => setCurrentPage('history')} />;
      case 'drafts':
        return <DoctorDrafts />;
      case 'analytics':
        return <Analytics />;
      case 'home':
      default:
        return <LandingPage onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen bg-sentinel-dark text-white selection:bg-sentinel-cyan/30 selection:text-white">
      <Navbar currentPage={currentPage} onNavigate={setCurrentPage} />
      {renderPage()}

      {/* Global Chat Button & ChatBot */}
      <ChatButton onClick={() => setIsChatOpen(true)} />
      <ChatBot
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
      />
    </div>
  );
}

export default App;