import React, { useState } from 'react';
import { useLearning } from '../context/LearningContext';
import { SUPPORTED_LANGUAGES } from '../constants/languages';
import { ACADEMIC_LEVELS } from '../constants/levels';
import {
  Mic, Globe, BookOpen, Award, BarChart3,
  Flame, ChevronDown, Check, Sparkles, User
} from 'lucide-react';

export const Header = () => {
  const {
    currentScreen,
    setCurrentScreen,
    student,
    selectedLanguage,
    switchLanguage,
    selectedLevel,
    switchLevel,
    setIsOnboardingOpen
  } = useLearning();

  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const [isLevelDropdownOpen, setIsLevelDropdownOpen] = useState(false);

  const currentLangObj = SUPPORTED_LANGUAGES.find(l => l.code === selectedLanguage) || SUPPORTED_LANGUAGES[0];
  const currentLevelObj = ACADEMIC_LEVELS.find(lvl => lvl.id === selectedLevel) || ACADEMIC_LEVELS[1];

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-indigo-100/60 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Tagline */}
          <div
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => setCurrentScreen(student?.name ? 'dashboard' : 'landing')}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-md shadow-indigo-200 group-hover:scale-105 transition-transform">
              <Mic className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-indigo-700 via-purple-700 to-indigo-600 bg-clip-text text-transparent">
                  LearnLingo
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 text-xs font-semibold uppercase tracking-wider bg-indigo-50 text-indigo-700 rounded-full border border-indigo-200/60">
                  Bharat AI
                </span>
              </div>
              <p className="text-[11px] text-gray-500 hidden md:block">
                Your Language. Your Voice. Your Learning Journey.
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 bg-gray-50/80 p-1.5 rounded-2xl border border-gray-200/60">
            <button
              onClick={() => setCurrentScreen('dashboard')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-sm font-medium transition-all ${
                currentScreen === 'dashboard'
                  ? 'bg-white text-indigo-700 shadow-sm font-semibold'
                  : 'text-gray-600 hover:text-indigo-600 hover:bg-white/50'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              Dashboard
            </button>
            <button
              onClick={() => setCurrentScreen('workspace')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-sm font-medium transition-all ${
                currentScreen === 'workspace'
                  ? 'bg-white text-indigo-700 shadow-sm font-semibold'
                  : 'text-gray-600 hover:text-indigo-600 hover:bg-white/50'
              }`}
            >
              <Mic className="w-4 h-4 text-purple-600" />
              Voice Assistant
            </button>
            <button
              onClick={() => setCurrentScreen('quiz')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-sm font-medium transition-all ${
                currentScreen === 'quiz'
                  ? 'bg-white text-indigo-700 shadow-sm font-semibold'
                  : 'text-gray-600 hover:text-indigo-600 hover:bg-white/50'
              }`}
            >
              <Award className="w-4 h-4 text-emerald-600" />
              Spoken Quiz
            </button>
            <button
              onClick={() => setCurrentScreen('progress')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-sm font-medium transition-all ${
                currentScreen === 'progress'
                  ? 'bg-white text-indigo-700 shadow-sm font-semibold'
                  : 'text-gray-600 hover:text-indigo-600 hover:bg-white/50'
              }`}
            >
              <BarChart3 className="w-4 h-4 text-amber-600" />
              Progress
            </button>
          </nav>

          {/* Controls: Language Switcher, Academic Level, Profile */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Language Switcher Pill */}
            <div className="relative">
              <button
                onClick={() => {
                  setIsLangDropdownOpen(!isLangDropdownOpen);
                  setIsLevelDropdownOpen(false);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold bg-indigo-50/80 hover:bg-indigo-100 text-indigo-800 border border-indigo-200/70 transition-colors shadow-xs"
                title="Switch Language"
              >
                <Globe className="w-4 h-4 text-indigo-600" />
                <span className="font-bold">{currentLangObj.nativeName}</span>
                <ChevronDown className="w-3.5 h-3.5 text-indigo-500 opacity-80" />
              </button>

              {/* Language Dropdown Menu */}
              {isLangDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 max-h-80 overflow-y-auto bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                  <div className="px-3 py-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                    Select Your Language (12 Indian Languages)
                  </div>
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        switchLanguage(lang.code);
                        setIsLangDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2 text-sm text-left hover:bg-indigo-50/70 transition-colors ${
                        selectedLanguage === lang.code ? 'bg-indigo-50 font-bold text-indigo-700' : 'text-gray-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-6 text-center text-xs font-mono bg-gray-100 rounded px-1 text-gray-500">
                          {lang.badge}
                        </span>
                        <span>{lang.nativeName}</span>
                        <span className="text-xs text-gray-400">({lang.name})</span>
                      </div>
                      {selectedLanguage === lang.code && (
                        <Check className="w-4 h-4 text-indigo-600" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Academic Level Pill */}
            <div className="relative hidden sm:block">
              <button
                onClick={() => {
                  setIsLevelDropdownOpen(!isLevelDropdownOpen);
                  setIsLangDropdownOpen(false);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-gray-700 bg-gray-100/90 hover:bg-gray-200 border border-gray-200/80 transition-colors"
                title="Change Academic Level"
              >
                <span>{currentLevelObj.icon}</span>
                <span className="hidden lg:inline">{currentLevelObj.title}</span>
                <span className="lg:hidden">{currentLevelObj.badge}</span>
                <ChevronDown className="w-3 h-3 text-gray-400" />
              </button>

              {isLevelDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50">
                  <div className="px-3 py-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                    Explain Concepts At My Level
                  </div>
                  {ACADEMIC_LEVELS.map((lvl) => (
                    <button
                      key={lvl.id}
                      onClick={() => {
                        switchLevel(lvl.id);
                        setIsLevelDropdownOpen(false);
                      }}
                      className={`w-full flex items-start gap-2.5 px-3.5 py-2.5 text-left hover:bg-indigo-50/60 transition-colors ${
                        selectedLevel === lvl.id ? 'bg-indigo-50/80 text-indigo-700' : 'text-gray-700'
                      }`}
                    >
                      <span className="text-lg">{lvl.icon}</span>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold">{lvl.title}</span>
                          <span className="text-[10px] font-mono text-gray-400">{lvl.grades}</span>
                        </div>
                        <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-1">{lvl.description}</p>
                      </div>
                      {selectedLevel === lvl.id && (
                        <Check className="w-4 h-4 text-indigo-600 mt-1" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Streak Counter */}
            <div
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50 text-amber-700 border border-amber-200/60 text-xs font-bold"
              title="Daily Learning Streak"
            >
              <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span>{student?.streak_days || 3}d</span>
            </div>

            {/* Profile Avatar Button */}
            <button
              onClick={() => setIsOnboardingOpen(true)}
              className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-sm hover:ring-2 hover:ring-indigo-300 transition-all"
              title="Edit Profile & Preferences"
            >
              {student?.name ? student.name.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
            </button>

          </div>
        </div>
      </div>
    </header>
  );
};
