import React, { useState } from 'react';
import { useLearning } from '../context/LearningContext';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { api } from '../api';
import {
  Volume2, VolumeX, Play, Pause, RotateCcw,
  Sparkles, BookOpen, Lightbulb, ChevronRight,
  HelpCircle, ArrowRight, Award, Zap, Compass
} from 'lucide-react';

export const ExplanationCard = ({ explanation, onAskFollowUp }) => {
  const { selectedLanguage, selectedLevel, startVoiceQuiz } = useLearning();
  const { isPlaying, currentTime, duration, playbackSpeed, playAudio, pauseAudio, togglePlay, setSpeed, seek } = useAudioPlayer();

  const [activeTab, setActiveTab] = useState('summary'); // 'summary' | 'steps' | 'example' | 'terms'
  const [simplifiedVersion, setSimplifiedVersion] = useState(null);
  const [isSimplifying, setIsSimplifying] = useState(false);

  if (!explanation) return null;

  const currentSummary = simplifiedVersion ? simplifiedVersion.simplified_text : explanation.simple_summary;
  const currentExample = simplifiedVersion ? simplifiedVersion.analogy : explanation.indian_real_world_example;

  const handleSimplify = async (aspect) => {
    setIsSimplifying(true);
    try {
      const res = await api.simplifyConcept({
        topic: explanation.topic,
        originalText: explanation.simple_summary,
        language: selectedLanguage,
        academicLevel: 'primary',
        requestedAspect: aspect
      });
      setSimplifiedVersion(res);
      if (res.audio_url) {
        playAudio(res.audio_url);
      }
    } catch (err) {
      console.error('Failed to simplify:', err);
    } finally {
      setIsSimplifying(false);
    }
  };

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const rem = Math.floor(secs % 60);
    return `${mins}:${rem < 10 ? '0' : ''}${rem}`;
  };

  return (
    <div className="bg-white rounded-3xl border border-indigo-100/80 shadow-lg shadow-indigo-100/40 overflow-hidden transition-all duration-300">
      
      {/* Top Banner: Topic & Spoken Audio Player */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-purple-900 text-white p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider rounded-full bg-indigo-500/30 text-indigo-200 border border-indigo-400/20">
                Voice Explanation
              </span>
              <span className="text-xs text-indigo-300">
                Level: <span className="font-semibold text-white capitalize">{explanation.academic_level?.replace('_', ' ')}</span>
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {explanation.topic}
            </h2>
            <p className="text-indigo-200 text-sm mt-1 flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-indigo-300" />
              "{explanation.question}"
            </p>
          </div>

          {/* Quick Quiz CTA */}
          <button
            onClick={() => startVoiceQuiz(explanation.topic)}
            className="self-start sm:self-center flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-bold text-sm shadow-md shadow-emerald-900/30 hover:scale-105 active:scale-95 transition-all"
          >
            <Award className="w-4 h-4" />
            <span>Take Voice Quiz</span>
          </button>
        </div>

        {/* Audio Player Bar */}
        {explanation.audio_url && (
          <div className="mt-5 pt-4 border-t border-indigo-700/50 flex flex-col sm:flex-row items-center justify-between gap-3 bg-indigo-950/40 px-4 py-3 rounded-2xl">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                onClick={() => togglePlay(explanation.audio_url)}
                className="w-11 h-11 rounded-full bg-white text-indigo-900 flex items-center justify-center shadow-md hover:scale-105 active:scale-95 transition-all"
                title={isPlaying ? 'Pause Audio' : 'Play Audio'}
              >
                {isPlaying ? <Pause className="w-5 h-5 fill-indigo-900" /> : <Play className="w-5 h-5 fill-indigo-900 ml-0.5" />}
              </button>

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white tracking-wide">
                    {isPlaying ? 'Speaking explanation...' : 'Listen to Explanation'}
                  </span>
                  {isPlaying && (
                    <span className="flex h-2 w-2 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-indigo-300">
                  {formatTime(currentTime)} / {formatTime(duration || 0)}
                </span>
              </div>
            </div>

            {/* Scrub Slider & Speed Controls */}
            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <input
                type="range"
                min="0"
                max={duration || 100}
                value={currentTime}
                onChange={(e) => seek(parseFloat(e.target.value))}
                className="w-32 sm:w-48 h-1.5 bg-indigo-800 rounded-lg appearance-none cursor-pointer accent-indigo-400"
              />

              {/* Speed Switcher */}
              <div className="flex items-center gap-1 bg-indigo-900/80 rounded-xl p-1 text-xs">
                {[0.8, 1.0, 1.25].map((speed) => (
                  <button
                    key={speed}
                    onClick={() => setSpeed(speed)}
                    className={`px-2 py-0.5 rounded-lg font-bold transition-colors ${
                      playbackSpeed === speed
                        ? 'bg-indigo-600 text-white'
                        : 'text-indigo-300 hover:text-white'
                    }`}
                  >
                    {speed}x
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-gray-100 bg-gray-50/70 px-4 sm:px-6 gap-2 sm:gap-4 overflow-x-auto">
        <button
          onClick={() => setActiveTab('summary')}
          className={`flex items-center gap-2 py-3.5 px-3 border-b-2 text-sm font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'summary'
              ? 'border-indigo-600 text-indigo-700 bg-white/60'
              : 'border-transparent text-gray-500 hover:text-indigo-600'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          Concept Summary
        </button>
        <button
          onClick={() => setActiveTab('steps')}
          className={`flex items-center gap-2 py-3.5 px-3 border-b-2 text-sm font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'steps'
              ? 'border-indigo-600 text-indigo-700 bg-white/60'
              : 'border-transparent text-gray-500 hover:text-indigo-600'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          Step-by-Step Breakdown
        </button>
        <button
          onClick={() => setActiveTab('example')}
          className={`flex items-center gap-2 py-3.5 px-3 border-b-2 text-sm font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'example'
              ? 'border-indigo-600 text-indigo-700 bg-white/60'
              : 'border-transparent text-gray-500 hover:text-indigo-600'
          }`}
        >
          <Lightbulb className="w-4 h-4 text-amber-500" />
          Indian Real-World Analogy
        </button>
        <button
          onClick={() => setActiveTab('terms')}
          className={`flex items-center gap-2 py-3.5 px-3 border-b-2 text-sm font-semibold transition-colors whitespace-nowrap ${
            activeTab === 'terms'
              ? 'border-indigo-600 text-indigo-700 bg-white/60'
              : 'border-transparent text-gray-500 hover:text-indigo-600'
          }`}
        >
          <Zap className="w-4 h-4 text-purple-500" />
          Key Terminology ({explanation.key_terms?.length || 0})
        </button>
      </div>

      {/* Tab Content Area */}
      <div className="p-6 sm:p-7">
        
        {/* Tab 1: Summary */}
        {activeTab === 'summary' && (
          <div className="space-y-5 animate-in fade-in duration-200">
            <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-2 flex items-center gap-1.5">
                <Compass className="w-4 h-4" />
                Core Understanding
              </h3>
              <p className="text-gray-800 text-base sm:text-lg leading-relaxed font-medium">
                {currentSummary}
              </p>
            </div>

            {/* Read-along Text Preview */}
            {explanation.read_along_text && (
              <div className="bg-purple-50/40 border border-purple-100 rounded-2xl p-5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-purple-600 mb-2 flex items-center gap-1.5">
                  <Volume2 className="w-4 h-4" />
                  Spoken Teacher Voice
                </h4>
                <p className="text-gray-700 text-sm sm:text-base leading-relaxed italic">
                  "{explanation.read_along_text}"
                </p>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Step-by-Step */}
        {activeTab === 'steps' && (
          <div className="space-y-3.5 animate-in fade-in duration-200">
            {explanation.step_by_step?.map((step, idx) => (
              <div
                key={idx}
                className="flex items-start gap-4 p-4 rounded-2xl bg-gray-50/80 border border-gray-100 hover:bg-indigo-50/40 hover:border-indigo-200 transition-all"
              >
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white font-extrabold flex items-center justify-center shrink-0 shadow-sm text-sm">
                  {idx + 1}
                </div>
                <div className="flex-1 pt-1">
                  <p className="text-gray-800 text-sm sm:text-base font-medium leading-relaxed">
                    {step}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Indian Real-World Analogy */}
        {activeTab === 'example' && (
          <div className="animate-in fade-in duration-200">
            <div className="bg-gradient-to-br from-amber-50/80 via-orange-50/40 to-yellow-50/60 border border-amber-200/70 rounded-2xl p-6 relative overflow-hidden">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-2xl">🏏</span>
                <h3 className="text-base font-bold text-amber-900">
                  Relatable Indian Real-Life Connection
                </h3>
              </div>
              <p className="text-gray-800 text-base sm:text-lg leading-relaxed">
                {currentExample}
              </p>
              <div className="mt-4 pt-3 border-t border-amber-200/50 flex items-center gap-2 text-xs font-semibold text-amber-700">
                <span>💡 Why this works:</span>
                <span className="text-gray-600 font-normal">
                  Real-world Indian analogies connect textbook formulas to everyday intuition.
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Key Terminology */}
        {activeTab === 'terms' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 animate-in fade-in duration-200">
            {explanation.key_terms?.map((termObj, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-purple-50/40 border border-purple-100/80 hover:border-purple-200 transition-all"
              >
                <span className="px-2 py-0.5 text-[11px] font-bold text-purple-700 bg-purple-100 rounded-md">
                  Scientific Term
                </span>
                <h4 className="font-bold text-gray-900 text-base mt-1.5 mb-1">
                  {termObj.term}
                </h4>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {termObj.meaning}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* "Explain at My Level" Quick Refinement Actions */}
        <div className="mt-7 pt-5 border-t border-gray-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-400">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              Explain at My Level Tools
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => handleSimplify('even_simpler')}
                disabled={isSimplifying}
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-gray-100 hover:bg-indigo-50 hover:text-indigo-700 border border-gray-200 transition-colors disabled:opacity-50"
              >
                {isSimplifying ? 'Simplifying...' : '🐣 Explain Even Simpler'}
              </button>
              <button
                onClick={() => handleSimplify('cricket_analogy')}
                disabled={isSimplifying}
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-gray-100 hover:bg-amber-50 hover:text-amber-800 border border-gray-200 transition-colors disabled:opacity-50"
              >
                🏏 Cricket Analogy
              </button>
              <button
                onClick={() => handleSimplify('kitchen_analogy')}
                disabled={isSimplifying}
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-gray-100 hover:bg-emerald-50 hover:text-emerald-800 border border-gray-200 transition-colors disabled:opacity-50"
              >
                🍳 Kitchen Analogy
              </button>
            </div>
          </div>
        </div>

        {/* Follow-up Questions Section */}
        {explanation.follow_up_questions?.length > 0 && (
          <div className="mt-6 p-4 rounded-2xl bg-indigo-50/40 border border-indigo-100/60">
            <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-700 mb-2.5 flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5" />
              Teacher's Check Questions:
            </h4>
            <div className="space-y-2">
              {explanation.follow_up_questions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => onAskFollowUp && onAskFollowUp(q)}
                  className="w-full text-left p-2.5 rounded-xl bg-white border border-indigo-100/80 hover:border-indigo-300 hover:bg-indigo-50/50 transition-all text-xs sm:text-sm text-gray-700 font-medium flex items-center justify-between group"
                >
                  <span>"{q}"</span>
                  <ChevronRight className="w-4 h-4 text-indigo-400 group-hover:text-indigo-600 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
