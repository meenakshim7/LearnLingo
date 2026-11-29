import React, { useState } from 'react';
import { useLearning } from '../context/LearningContext';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { api } from '../api';
import { SUPPORTED_LANGUAGES } from '../constants/languages';
import {
  Mic, Volume2, Sparkles, Award, Globe, ArrowRight,
  ShieldCheck, Brain, Play, Pause, Compass, CheckCircle2
} from 'lucide-react';

export const LandingPage = () => {
  const { setCurrentScreen, setIsOnboardingOpen, switchLanguage } = useLearning();
  const { isPlaying, playAudio, pauseAudio, currentAudioUrl } = useAudioPlayer();
  const [playingLang, setPlayingLang] = useState(null);

  // Play audio greeting for demo
  const handlePlayGreeting = async (langCode) => {
    if (playingLang === langCode && isPlaying) {
      pauseAudio();
      setPlayingLang(null);
      return;
    }

    try {
      setPlayingLang(langCode);
      const lang = SUPPORTED_LANGUAGES.find(l => l.code === langCode);
      const res = await api.getTTSAudioUrl(lang.greeting, langCode);
      if (res.audio_url) {
        playAudio(res.audio_url);
      }
    } catch (err) {
      console.error('Greeting audio failed:', err);
      setPlayingLang(null);
    }
  };

  const handleStartLearning = () => {
    setIsOnboardingOpen(true);
  };

  return (
    <div className="relative overflow-hidden">
      {/* Background Glow Orbs */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-tr from-indigo-200/40 via-purple-100/30 to-blue-200/20 blur-3xl -z-10 pointer-events-none" />

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20 sm:pt-16 sm:pb-28 text-center">
        
        {/* Pill Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-xs sm:text-sm font-bold shadow-xs mb-6 animate-in fade-in slide-in-from-bottom-2">
          <Sparkles className="w-4 h-4 text-purple-600 animate-spin-slow" />
          <span>India’s First Voice-First AI Education Companion</span>
        </div>

        {/* Brand Headline */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-gray-900 leading-[1.15]">
          Master Any Concept In{' '}
          <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            Your Mother Tongue
          </span>
        </h1>

        {/* Official Tagline */}
        <p className="mt-5 text-xl sm:text-2xl font-semibold text-indigo-800/90 tracking-wide">
          Your Language. Your Voice. Your Learning Journey.
        </p>

        {/* Description */}
        <p className="mt-4 max-w-2xl mx-auto text-base sm:text-lg text-gray-600 leading-relaxed">
          Ask questions naturally using your microphone, listen to simplified spoken explanations with relatable Indian examples, and test your understanding with oral quizzes in 12 major Indian languages.
        </p>

        {/* CTA Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={handleStartLearning}
            className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-700 hover:from-indigo-700 hover:to-purple-800 text-white font-extrabold text-base shadow-lg shadow-indigo-300/50 hover:scale-105 active:scale-95 transition-all"
          >
            <Mic className="w-5 h-5 animate-pulse" />
            <span>Start Learning with Voice</span>
            <ArrowRight className="w-5 h-5" />
          </button>

          <button
            onClick={() => setCurrentScreen('workspace')}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-4 rounded-2xl bg-white hover:bg-gray-50 text-gray-800 font-bold text-base border border-gray-200/90 shadow-sm hover:border-indigo-300 transition-all"
          >
            <span>Try Voice Demo</span>
          </button>
        </div>

        {/* Interactive Spoken Voice Showcase */}
        <div className="mt-14 max-w-4xl mx-auto bg-white/80 backdrop-blur-md rounded-3xl border border-indigo-100 p-6 sm:p-8 shadow-xl shadow-indigo-100/30">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
            <div className="text-left">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Volume2 className="w-5 h-5 text-indigo-600" />
                Listen to Spoken Indian Greetings
              </h3>
              <p className="text-xs sm:text-sm text-gray-500">
                Click any language below to hear how LearnLingo speaks directly to students.
              </p>
            </div>
            <span className="text-xs font-semibold px-3 py-1 bg-purple-50 text-purple-700 rounded-full border border-purple-200">
              12 Indian Languages Supported
            </span>
          </div>

          {/* Sample Voice Chips */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { code: 'hi', label: 'हिन्दी (Hindi)', icon: '🇮🇳' },
              { code: 'ta', label: 'தமிழ் (Tamil)', icon: '🇮🇳' },
              { code: 'te', label: 'తెలుగు (Telugu)', icon: '🇮🇳' },
              { code: 'en', label: 'English (India)', icon: '🇮🇳' }
            ].map((item) => (
              <button
                key={item.code}
                onClick={() => handlePlayGreeting(item.code)}
                className={`flex items-center justify-between p-3.5 rounded-2xl border text-sm font-bold transition-all ${
                  playingLang === item.code && isPlaying
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-200 scale-102'
                    : 'bg-gray-50/90 text-gray-800 border-gray-200/80 hover:bg-indigo-50/70 hover:border-indigo-200'
                }`}
              >
                <span>{item.label}</span>
                <span className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                  {playingLang === item.code && isPlaying ? (
                    <Pause className="w-3.5 h-3.5 fill-white" />
                  ) : (
                    <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                  )}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* 4 Feature Pillars */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
          
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
              <Mic className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-lg text-gray-900 mb-2">Voice-First Learning</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              No tedious typing needed. Simply speak your academic doubts naturally and receive crystal-clear spoken explanations.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4">
              <Globe className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-lg text-gray-900 mb-2">12 Indian Languages</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Tamil, Hindi, Telugu, Malayalam, Kannada, Bengali, Marathi, Gujarati, Punjabi, Odia, Assamese and Indian English.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
              <Brain className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-lg text-gray-900 mb-2">Explain at My Level</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              From Primary storytelling to College rigor. Uses relatable Indian analogies like cricket, cooking, and monsoons.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-lg text-gray-900 mb-2">Interactive Voice Quiz</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Answer questions using your voice. The AI evaluates conceptual understanding and provides patient constructive feedback.
            </p>
          </div>

        </div>

      </div>
    </div>
  );
};
