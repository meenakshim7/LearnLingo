import React, { useState, useEffect } from 'react';
import { useLearning } from '../context/LearningContext';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';
import { api } from '../api';
import { AudioVisualizer } from './AudioVisualizer';
import { ExplanationCard } from './ExplanationCard';
import { SUPPORTED_LANGUAGES } from '../constants/languages';
import {
  Mic, MicOff, Sparkles, Send, Globe,
  HelpCircle, RefreshCw, AlertCircle, ArrowRight, Award
} from 'lucide-react';

export const VoiceWorkspace = () => {
  const {
    activeTopic,
    setActiveTopic,
    activeQuestion,
    setActiveQuestion,
    selectedLanguage,
    switchLanguage,
    selectedLevel,
    startVoiceQuiz
  } = useLearning();

  const {
    isRecording,
    transcript,
    setTranscript,
    audioVolume,
    permissionError,
    startRecording,
    stopRecording,
    resetRecording
  } = useVoiceRecorder(selectedLanguage);

  const [questionInput, setQuestionInput] = useState(activeQuestion || '');
  const [explanation, setExplanation] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [conversationHistory, setConversationHistory] = useState([]);

  // Auto-fetch if starter activeQuestion is set
  useEffect(() => {
    if (activeQuestion && !explanation) {
      setQuestionInput(activeQuestion);
      handleAskQuestion(activeQuestion);
    }
  }, [activeQuestion]);

  // Synchronize live transcript with question input
  useEffect(() => {
    if (transcript) {
      setQuestionInput(transcript);
    }
  }, [transcript]);

  const handleMicToggle = async () => {
    if (isRecording) {
      const finalRecordedText = await stopRecording();
      const textToAsk = finalRecordedText || transcript || questionInput;
      if (textToAsk && textToAsk.trim().length > 3) {
        handleAskQuestion(textToAsk.trim());
      }
    } else {
      resetRecording();
      await startRecording();
    }
  };

  const handleAskQuestion = async (customQuery) => {
    const query = customQuery || questionInput;
    if (!query || query.trim().length === 0) return;

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const res = await api.explainConcept({
        question: query,
        language: selectedLanguage,
        academicLevel: selectedLevel,
        subject: 'General Science',
        previousContext: conversationHistory
      });

      setExplanation(res);
      setActiveTopic(res.topic);
      setConversationHistory(prev => [
        ...prev,
        { role: 'student', text: query },
        { role: 'guru', text: res.simple_summary }
      ]);
    } catch (err) {
      console.error('Failed to get explanation:', err);
      setErrorMsg('Could not fetch explanation. Please check your network or try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const currentLangObj = SUPPORTED_LANGUAGES.find(l => l.code === selectedLanguage) || SUPPORTED_LANGUAGES[0];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      
      {/* Workspace Header / Instructions */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-50 border border-indigo-200/80 text-xs font-bold text-indigo-700">
          <Sparkles className="w-3.5 h-3.5 text-purple-600" />
          <span>Interactive Voice Learning Workspace</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
          Ask Any Academic Question in{' '}
          <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            {currentLangObj.nativeName}
          </span>
        </h1>
        <p className="text-sm sm:text-base text-gray-600 max-w-xl mx-auto">
          Press the microphone, speak your doubt naturally, and your AI Guru will explain it with real-world Indian examples.
        </p>
      </div>

      {/* Permission Warning if applicable */}
      {permissionError && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
          <span>{permissionError} (You can also type your question below).</span>
        </div>
      )}

      {/* Flagship Voice Interaction Orb Card */}
      <div className="bg-gradient-to-b from-white to-indigo-50/40 rounded-3xl border border-indigo-100 p-8 shadow-xl shadow-indigo-100/40 text-center relative overflow-hidden">
        
        {/* Animated Soundwave Visualizer */}
        <AudioVisualizer isRecording={isRecording} isPlaying={false} volume={audioVolume} />

        {/* Big Animated Microphone Button */}
        <div className="my-6 relative inline-block">
          {/* Pulsing Ripple Rings */}
          {isRecording && (
            <>
              <div className="absolute inset-0 rounded-full bg-pink-500/20 animate-ping pointer-events-none scale-150" />
              <div className="absolute inset-0 rounded-full bg-purple-500/30 animate-pulse pointer-events-none scale-125" />
            </>
          )}

          <button
            onClick={handleMicToggle}
            className={`relative z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-full flex items-center justify-center transition-all duration-300 shadow-2xl active:scale-95 ${
              isRecording
                ? 'bg-gradient-to-tr from-pink-600 via-rose-500 to-red-500 text-white shadow-pink-500/50 scale-105'
                : 'bg-gradient-to-tr from-indigo-600 via-purple-600 to-indigo-700 text-white shadow-indigo-400/40 hover:scale-105'
            }`}
            title={isRecording ? 'Tap to finish speaking' : 'Tap to speak your question'}
          >
            {isRecording ? (
              <MicOff className="w-10 h-10 sm:w-12 sm:h-12 animate-pulse" />
            ) : (
              <Mic className="w-10 h-10 sm:w-12 sm:h-12" />
            )}
          </button>
        </div>

        {/* Live Speech Feedback Text */}
        <div className="max-w-xl mx-auto space-y-2">
          <p className="text-sm font-bold text-gray-700">
            {isRecording ? (
              <span className="text-pink-600 animate-pulse flex items-center justify-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-pink-500 animate-ping" />
                Listening to your voice in {currentLangObj.nativeName}... (Tap mic when done)
              </span>
            ) : (
              <span>Tap microphone to start speaking your question</span>
            )}
          </p>

          {/* Live Transcription Box */}
          <div className="relative">
            <input
              type="text"
              value={questionInput}
              onChange={(e) => setQuestionInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAskQuestion()}
              placeholder={`E.g. "What is Photosynthesis?" or speak in ${currentLangObj.name}...`}
              className="w-full px-5 py-3.5 pr-14 rounded-2xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-gray-800 text-sm sm:text-base shadow-sm"
            />
            <button
              onClick={() => handleAskQuestion()}
              disabled={isLoading || !questionInput.trim()}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white flex items-center justify-center transition-colors shadow-sm"
              title="Send Question"
            >
              {isLoading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4 ml-0.5" />
              )}
            </button>
          </div>
        </div>

        {/* Quick Starter Sample Prompts */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider mr-1">
            Try asking:
          </span>
          {[
            'What is Photosynthesis in plants?',
            "Why does a rowing boat push backward?",
            'How do Chandrayaan satellites stay in orbit?',
            'How does the human heart pump blood?'
          ].map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => {
                setQuestionInput(prompt);
                handleAskQuestion(prompt);
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50/50 text-gray-700 transition-colors"
            >
              "{prompt}"
            </button>
          ))}
        </div>

      </div>

      {/* Loading Indicator */}
      {isLoading && (
        <div className="p-8 text-center bg-white rounded-3xl border border-indigo-100 shadow-sm space-y-3">
          <div className="w-12 h-12 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto animate-spin">
            <RefreshCw className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-gray-800 text-lg">
            Thinking & Synthesizing Voice Explanation...
          </h3>
          <p className="text-xs text-gray-500">
            Translating into {currentLangObj.nativeName} and structuring Indian real-life examples at your level.
          </p>
        </div>
      )}

      {/* Error Message */}
      {errorMsg && (
        <div className="p-5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center justify-between">
          <span>{errorMsg}</span>
          <button
            onClick={() => handleAskQuestion()}
            className="px-3 py-1 bg-red-100 rounded-lg font-bold text-xs"
          >
            Retry
          </button>
        </div>
      )}

      {/* Formatted Explanation Card */}
      {explanation && !isLoading && (
        <div className="space-y-6">
          <ExplanationCard
            explanation={explanation}
            onAskFollowUp={(q) => {
              setQuestionInput(q);
              handleAskQuestion(q);
            }}
          />

          {/* Action Row: Next Quiz Step */}
          <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-3xl p-6 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg shadow-emerald-900/20">
            <div className="space-y-1 text-center sm:text-left">
              <h3 className="font-extrabold text-lg flex items-center gap-2 justify-center sm:justify-start">
                <Award className="w-5 h-5" />
                Ready to test what you just understood?
              </h3>
              <p className="text-xs sm:text-sm text-emerald-100">
                Answer spoken questions in your own voice and receive immediate conceptual feedback.
              </p>
            </div>
            <button
              onClick={() => startVoiceQuiz(explanation.topic)}
              className="px-6 py-3 rounded-2xl bg-white text-emerald-800 font-extrabold text-sm shadow-md hover:scale-105 active:scale-95 transition-all flex items-center gap-2 shrink-0"
            >
              <span>Start Interactive Voice Quiz</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
