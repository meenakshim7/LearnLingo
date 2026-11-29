import React, { useEffect, useState } from 'react';
import { useLearning } from '../context/LearningContext';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { api } from '../api';
import { SUPPORTED_LANGUAGES } from '../constants/languages';
import {
  Mic, BookOpen, Award, Flame, ArrowRight,
  Sparkles, CheckCircle2, RotateCcw, Volume2, Compass
} from 'lucide-react';

export const Dashboard = () => {
  const {
    student,
    selectedLanguage,
    selectedLevel,
    setCurrentScreen,
    startTopicExploration,
    startVoiceQuiz,
    stats,
    refreshStats
  } = useLearning();

  const { playAudio } = useAudioPlayer();
  const [curatedTopics, setCuratedTopics] = useState([]);

  useEffect(() => {
    refreshStats();
    const fetchTopics = async () => {
      try {
        const topics = await api.getCuratedTopics(selectedLevel);
        setCuratedTopics(topics);
      } catch (err) {
        console.warn('Failed to load curated topics:', err);
      }
    };
    fetchTopics();
  }, [selectedLevel]);

  const currentLang = SUPPORTED_LANGUAGES.find(l => l.code === selectedLanguage) || SUPPORTED_LANGUAGES[0];

  const handlePlayGreeting = async () => {
    try {
      const res = await api.getTTSAudioUrl(currentLang.greeting, selectedLanguage);
      if (res.audio_url) playAudio(res.audio_url);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-purple-900 rounded-3xl p-6 sm:p-9 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-full bg-gradient-to-l from-purple-500/10 to-transparent pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/10 text-indigo-200 border border-white/10">
                {currentLang.nativeName} Mode
              </span>
              <button
                onClick={handlePlayGreeting}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-500/30 hover:bg-indigo-500/50 text-indigo-100 transition-colors"
                title="Hear Greeting in Your Language"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Audio Greeting</span>
              </button>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Namaste, {student?.name || 'Aarav'}! 🇮🇳
            </h1>
            <p className="text-indigo-200 text-sm sm:text-base max-w-xl">
              Ready to learn today? Tap the microphone button to ask any question or revise a concept through spoken dialogue.
            </p>
          </div>

          {/* Big Voice CTA */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={() => setCurrentScreen('workspace')}
              className="flex items-center justify-center gap-3 px-6 py-4 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:to-pink-600 text-white font-extrabold text-base shadow-lg shadow-purple-900/40 hover:scale-105 active:scale-95 transition-all"
            >
              <Mic className="w-5 h-5 animate-pulse" />
              <span>Ask a Voice Question</span>
            </button>
            
            <button
              onClick={() => startVoiceQuiz('Photosynthesis')}
              className="flex items-center justify-center gap-2 px-5 py-4 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm border border-white/20 transition-all"
            >
              <Award className="w-4 h-4 text-emerald-400" />
              <span>Daily Voice Quiz</span>
            </button>
          </div>
        </div>
      </div>

      {/* Learning Stats Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-gray-900">
              {stats?.total_questions_asked || 3}
            </div>
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Questions Explored
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-gray-900">
              {stats?.average_quiz_score || 85}%
            </div>
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Quiz Accuracy
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <Flame className="w-6 h-6 text-amber-500" />
          </div>
          <div>
            <div className="text-2xl font-black text-gray-900">
              {student?.streak_days || 4} Days
            </div>
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Daily Streak
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-gray-900">
              {stats?.mastered_topics_count || 2}
            </div>
            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Mastered Topics
            </div>
          </div>
        </div>

      </div>

      {/* Main Grid: Recent Learning & Curated Topics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left: Recent Learning Sessions */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Compass className="w-5 h-5 text-indigo-600" />
              Recent Voice Learning Sessions
            </h2>
            <button
              onClick={() => setCurrentScreen('progress')}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
            >
              View Full History <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {stats?.recent_topics?.length > 0 ? (
              stats.recent_topics.map((session) => (
                <div
                  key={session.id}
                  className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm hover:border-indigo-200 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-indigo-50 text-indigo-700">
                        {session.subject || 'Science'}
                      </span>
                      <span className="text-xs text-gray-400">{session.timestamp}</span>
                    </div>
                    <h3 className="font-extrabold text-base text-gray-900">
                      {session.topic}
                    </h3>
                    <p className="text-xs text-gray-600 line-clamp-1 italic">
                      "{session.question}"
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => startTopicExploration(session.topic, session.question)}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 transition-colors flex items-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Re-listen
                    </button>
                    <button
                      onClick={() => startVoiceQuiz(session.topic)}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition-colors flex items-center gap-1.5"
                    >
                      <Award className="w-3.5 h-3.5" />
                      Take Quiz
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white p-8 rounded-3xl border border-gray-100 text-center text-gray-500">
                No learning sessions recorded yet. Ask your first question!
              </div>
            )}
          </div>
        </div>

        {/* Right: Recommended Curriculum Topics */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-600" />
              Recommended for You
            </h2>
          </div>

          <div className="space-y-3">
            {curatedTopics.map((topic) => (
              <div
                key={topic.id}
                onClick={() => startTopicExploration(topic.topic, topic.starterQuestion)}
                className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm hover:border-purple-300 hover:shadow-md transition-all cursor-pointer group"
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl p-2 rounded-2xl bg-gray-50 group-hover:scale-110 transition-transform">
                    {topic.icon || '📚'}
                  </span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-purple-600 uppercase tracking-wide">
                        {topic.subject}
                      </span>
                      <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-purple-600 group-hover:translate-x-1 transition-all" />
                    </div>
                    <h3 className="font-bold text-sm text-gray-900 mt-0.5">
                      {topic.topic}
                    </h3>
                    <p className="text-xs text-gray-500 line-clamp-1 mt-1">
                      {topic.starterQuestion}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
