import React, { useState } from 'react';
import { useLearning } from '../context/LearningContext';
import { SUPPORTED_LANGUAGES } from '../constants/languages';
import { ACADEMIC_LEVELS } from '../constants/levels';
import {
  X, Check, Sparkles, BookOpen, User,
  Globe, ArrowRight, Compass
} from 'lucide-react';

const SUBJECT_OPTIONS = [
  'Physics', 'Biology', 'Chemistry', 'Mathematics',
  'Space & Astronomy', 'Computer Science', 'Environmental Science', 'History & Civics'
];

export const OnboardingModal = () => {
  const {
    isOnboardingOpen,
    setIsOnboardingOpen,
    student,
    updateProfile,
    setCurrentScreen,
    switchLanguage,
    switchLevel
  } = useLearning();

  const [step, setStep] = useState(1);
  const [name, setName] = useState(student?.name || 'Aarav Sharma');
  const [level, setLevel] = useState(student?.academic_level || 'middle_school');
  const [language, setLanguage] = useState(student?.preferred_language || 'en');
  const [selectedInterests, setSelectedInterests] = useState(
    student?.interests || ['Physics', 'Biology', 'Mathematics']
  );
  const [isSaving, setIsSaving] = useState(false);

  if (!isOnboardingOpen) return null;

  const toggleInterest = (sub) => {
    if (selectedInterests.includes(sub)) {
      setSelectedInterests(selectedInterests.filter(s => s !== sub));
    } else {
      setSelectedInterests([...selectedInterests, sub]);
    }
  };

  const handleFinish = async () => {
    setIsSaving(true);
    try {
      await updateProfile({
        name,
        academic_level: level,
        preferred_language: language,
        interests: selectedInterests
      });
      switchLanguage(language);
      switchLevel(level);
      setIsOnboardingOpen(false);
      setCurrentScreen('dashboard');
    } catch (err) {
      console.error('Failed to complete onboarding:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-xl w-full border border-gray-100 shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-700 p-6 text-white relative">
          <button
            onClick={() => setIsOnboardingOpen(false)}
            className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-200 mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            Personalize Your Voice Learning
          </div>
          <h2 className="text-2xl font-extrabold">Welcome to LearnLingo!</h2>
          <p className="text-indigo-100 text-sm mt-1">
            Step {step} of 3: {step === 1 ? 'Your Identity & Level' : step === 2 ? 'Your Mother Tongue' : 'Your Subject Interests'}
          </p>

          {/* Progress Indicators */}
          <div className="flex items-center gap-2 mt-4">
            <div className={`h-1.5 flex-1 rounded-full ${step >= 1 ? 'bg-white' : 'bg-white/30'}`} />
            <div className={`h-1.5 flex-1 rounded-full ${step >= 2 ? 'bg-white' : 'bg-white/30'}`} />
            <div className={`h-1.5 flex-1 rounded-full ${step >= 3 ? 'bg-white' : 'bg-white/30'}`} />
          </div>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-7 max-h-[70vh] overflow-y-auto">
          
          {/* Step 1: Name & Academic Level */}
          {step === 1 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                  What should LearnLingo call you?
                </label>
                <div className="relative">
                  <User className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full pl-11 pr-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-semibold text-gray-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2.5">
                  Select your Academic Level
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ACADEMIC_LEVELS.map((lvl) => (
                    <button
                      key={lvl.id}
                      onClick={() => setLevel(lvl.id)}
                      className={`p-3.5 rounded-2xl border text-left transition-all ${
                        level === lvl.id
                          ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-200'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xl">{lvl.icon}</span>
                        {level === lvl.id && <Check className="w-4 h-4 text-indigo-600" />}
                      </div>
                      <h4 className="font-bold text-gray-900 text-sm mt-2">{lvl.title}</h4>
                      <p className="text-[11px] text-gray-500 mt-0.5">{lvl.grades}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Language Selection */}
          {step === 2 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500">
                Choose your Preferred Indian Language
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-72 overflow-y-auto pr-1">
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => setLanguage(lang.code)}
                    className={`p-3 rounded-2xl border text-left transition-all flex items-center justify-between ${
                      language === lang.code
                        ? 'border-indigo-600 bg-indigo-50/80 font-bold text-indigo-700 ring-2 ring-indigo-200'
                        : 'border-gray-200 hover:border-gray-300 text-gray-700'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold">{lang.nativeName}</div>
                      <div className="text-xs text-gray-400">({lang.name})</div>
                    </div>
                    {language === lang.code && <Check className="w-4 h-4 text-indigo-600" />}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-500 bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                💡 You can change languages at any time during your voice learning session without losing progress.
              </p>
            </div>
          )}

          {/* Step 3: Interests */}
          {step === 3 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500">
                Select subjects you want to explore with voice
              </label>
              <div className="flex flex-wrap gap-2.5">
                {SUBJECT_OPTIONS.map((sub) => {
                  const isSelected = selectedInterests.includes(sub);
                  return (
                    <button
                      key={sub}
                      onClick={() => toggleInterest(sub)}
                      className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
                        isSelected
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {sub}
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

        </div>

        {/* Footer Navigation */}
        <div className="p-4 sm:p-6 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-200 transition-colors"
            >
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              onClick={() => setStep(step + 1)}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-md shadow-indigo-200 transition-all"
            >
              <span>Next</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleFinish}
              disabled={isSaving}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-sm font-bold shadow-md shadow-indigo-200 transition-all disabled:opacity-50"
            >
              <span>{isSaving ? 'Saving...' : 'Start Learning'}</span>
              <Sparkles className="w-4 h-4" />
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
