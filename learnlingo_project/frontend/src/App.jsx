import React from 'react';
import { LearningProvider, useLearning } from './context/LearningContext';
import { Header } from './components/Header';
import { LandingPage } from './components/LandingPage';
import { Dashboard } from './components/Dashboard';
import { VoiceWorkspace } from './components/VoiceWorkspace';
import { VoiceQuiz } from './components/VoiceQuiz';
import { ProgressPage } from './components/ProgressPage';
import { OnboardingModal } from './components/OnboardingModal';

const AppContent = () => {
  const { currentScreen } = useLearning();

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col font-sans selection:bg-indigo-100 selection:text-indigo-800">
      <Header />
      
      <main className="flex-1 pb-16">
        {currentScreen === 'landing' && <LandingPage />}
        {currentScreen === 'dashboard' && <Dashboard />}
        {currentScreen === 'workspace' && <VoiceWorkspace />}
        {currentScreen === 'quiz' && <VoiceQuiz />}
        {currentScreen === 'progress' && <ProgressPage />}
      </main>

      <OnboardingModal />

      {/* Footer */}
      <footer className="border-t border-slate-200/60 bg-white/60 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-bold text-slate-700">
            <span>LearnLingo</span>
            <span className="text-[10px] font-normal text-slate-400">| Bharat EdTech Initiative</span>
          </div>
          <p>
            Your Language. Your Voice. Your Learning Journey. Supporting 12 Indian Languages.
          </p>
          <div className="text-[11px] text-slate-400">
            Powered by Voice AI & Multilingual TTS
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <LearningProvider>
      <AppContent />
    </LearningProvider>
  );
}
