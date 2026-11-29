import React, { useState, useEffect } from 'react';
import { useLearning } from '../context/LearningContext';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { AudioVisualizer } from './AudioVisualizer';
import { api } from '../api';
import { SUPPORTED_LANGUAGES } from '../constants/languages';
import {
  Mic, MicOff, Volume2, Play, Pause, Award,
  CheckCircle2, AlertCircle, RefreshCw, ArrowRight,
  HelpCircle, Lightbulb, Sparkles, RotateCcw, ThumbsUp
} from 'lucide-react';

export const VoiceQuiz = () => {
  const {
    activeTopic,
    setActiveTopic,
    selectedLanguage,
    selectedLevel,
    setCurrentScreen,
    refreshStats
  } = useLearning();

  const { isPlaying, playAudio, pauseAudio } = useAudioPlayer();

  const {
    isRecording,
    transcript,
    setTranscript,
    audioVolume,
    startRecording,
    stopRecording,
    resetRecording
  } = useVoiceRecorder(selectedLanguage);

  const [currentQuiz, setCurrentQuiz] = useState(null);
  const [oralAnswer, setOralAnswer] = useState('');
  const [evaluation, setEvaluation] = useState(null);
  const [isLoadingQuiz, setIsLoadingQuiz] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  // Load quiz question when topic changes
  useEffect(() => {
    loadQuizQuestion(activeTopic || 'Photosynthesis');
  }, [activeTopic, selectedLanguage]);

  // Synchronize live transcript to oral answer
  useEffect(() => {
    if (transcript) {
      setOralAnswer(transcript);
    }
  }, [transcript]);

  const loadQuizQuestion = async (topicToUse) => {
    setIsLoadingQuiz(true);
    setEvaluation(null);
    setOralAnswer('');
    resetRecording();
    setErrorMsg(null);

    try {
      const res = await api.generateQuiz({
        topic: topicToUse,
        language: selectedLanguage,
        academicLevel: selectedLevel
      });
      setCurrentQuiz(res);
      // Auto-play question audio if available
      if (res.audio_url) {
        playAudio(res.audio_url);
      }
    } catch (err) {
      console.error('Failed to generate quiz:', err);
      setErrorMsg('Could not load quiz question. Please try again.');
    } finally {
      setIsLoadingQuiz(false);
    }
  };

  const handleMicToggle = async () => {
    if (isRecording) {
      const finalRecordedText = await stopRecording();
      const textToAnswer = finalRecordedText || transcript || oralAnswer;
      if (textToAnswer && textToAnswer.trim().length > 3) {
        submitOralAnswer(textToAnswer.trim());
      }
    } else {
      resetRecording();
      await startRecording();
    }
  };

  const submitOralAnswer = async (answerText) => {
    const answer = answerText || oralAnswer;
    if (!answer || !answer.trim() || !currentQuiz) return;

    setIsEvaluating(true);
    setErrorMsg(null);

    try {
      const res = await api.evaluateQuizAnswer({
        questionId: currentQuiz.question_id,
        topic: currentQuiz.topic,
        question: currentQuiz.question,
        studentAnswer: answer,
        language: selectedLanguage,
        academicLevel: selectedLevel
      });

      setEvaluation(res);
      refreshStats(); // Update dashboard scores
      if (res.encouraging_audio_url) {
        playAudio(res.encouraging_audio_url);
      }
    } catch (err) {
      console.error('Quiz evaluation error:', err);
      setErrorMsg('Could not evaluate answer. Please retry.');
    } finally {
      setIsEvaluating(false);
    }
  };

  const currentLangObj = SUPPORTED_LANGUAGES.find(l => l.code === selectedLanguage) || SUPPORTED_LANGUAGES[0];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      
      {/* Quiz Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
              Interactive Voice Quiz
            </span>
            <span className="text-xs text-gray-400">
              Language: <span className="font-bold text-gray-700">{currentLangObj.nativeName}</span>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            {currentQuiz?.topic || activeTopic || 'Topic Quiz'}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => loadQuizQuestion(activeTopic)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>New Question</span>
          </button>
          <button
            onClick={() => setCurrentScreen('workspace')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 transition-colors"
          >
            <span>Revise Topic</span>
          </button>
        </div>
      </div>

      {/* Loading state */}
      {isLoadingQuiz && (
        <div className="bg-white p-10 rounded-3xl border border-gray-100 text-center space-y-3">
          <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin mx-auto" />
          <h3 className="font-bold text-gray-800 text-lg">Generating Spoken Quiz Question...</h3>
          <p className="text-xs text-gray-500">Formulating conceptual problem in {currentLangObj.nativeName}</p>
        </div>
      )}

      {/* Error state */}
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center justify-between">
          <span>{errorMsg}</span>
          <button
            onClick={() => loadQuizQuestion(activeTopic)}
            className="px-3 py-1 bg-red-100 rounded-lg font-bold text-xs"
          >
            Retry
          </button>
        </div>
      )}

      {/* Main Quiz Question Card */}
      {currentQuiz && !isLoadingQuiz && (
        <div className="bg-white rounded-3xl border border-indigo-100 shadow-xl shadow-indigo-100/30 overflow-hidden">
          
          {/* Question Banner with Teacher Voice */}
          <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-indigo-950 p-6 sm:p-8 text-white">
            <div className="flex items-center justify-between gap-4 mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4" />
                Spoken Teacher Prompt
              </span>
              {currentQuiz.audio_url && (
                <button
                  onClick={() => playAudio(currentQuiz.audio_url)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold transition-all"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Listen Again</span>
                </button>
              )}
            </div>

            <h2 className="text-xl sm:text-2xl font-bold leading-relaxed">
              "{currentQuiz.question}"
            </h2>

            {/* Hint Dropdown */}
            {currentQuiz.hint && (
              <div className="mt-4 pt-3 border-t border-emerald-800/60 flex items-center gap-2 text-xs text-emerald-200">
                <Lightbulb className="w-4 h-4 text-amber-400 shrink-0" />
                <span><strong className="text-white">Hint:</strong> {currentQuiz.hint}</span>
              </div>
            )}
          </div>

          {/* Answer Recording Area */}
          <div className="p-6 sm:p-8 space-y-6 text-center">
            
            <AudioVisualizer isRecording={isRecording} isPlaying={false} volume={audioVolume} />

            {/* Large Mic for Oral Answering */}
            <div className="my-4 relative inline-block">
              {isRecording && (
                <div className="absolute inset-0 rounded-full bg-emerald-500/20 animate-ping pointer-events-none scale-150" />
              )}
              <button
                onClick={handleMicToggle}
                className={`relative z-10 w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 shadow-2xl active:scale-95 ${
                  isRecording
                    ? 'bg-gradient-to-tr from-pink-600 to-red-500 text-white shadow-pink-500/50 scale-105'
                    : 'bg-gradient-to-tr from-emerald-500 via-teal-500 to-indigo-600 text-white shadow-emerald-400/40 hover:scale-105'
                }`}
                title={isRecording ? 'Finish Speaking' : 'Speak Your Answer'}
              >
                {isRecording ? (
                  <MicOff className="w-10 h-10 animate-pulse" />
                ) : (
                  <Mic className="w-10 h-10" />
                )}
              </button>
            </div>

            <p className="text-sm font-bold text-gray-700">
              {isRecording ? (
                <span className="text-pink-600 animate-pulse">
                  Listening to your spoken answer... (Tap mic when done)
                </span>
              ) : (
                <span>Tap microphone and speak your conceptual answer</span>
              )}
            </p>

            {/* Live Transcript / Manual input */}
            <div className="max-w-xl mx-auto space-y-3">
              <textarea
                rows={3}
                value={oralAnswer}
                onChange={(e) => setOralAnswer(e.target.value)}
                placeholder={`Speak into microphone or type your answer in ${currentLangObj.name}...`}
                className="w-full p-4 rounded-2xl border border-gray-200 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-medium text-gray-800"
              />

              <div className="flex items-center justify-end gap-3">
                <button
                  onClick={() => {
                    setOralAnswer('');
                    resetRecording();
                  }}
                  className="px-4 py-2 text-xs font-bold text-gray-500 hover:text-gray-700"
                >
                  Clear
                </button>
                <button
                  onClick={() => submitOralAnswer()}
                  disabled={isEvaluating || !oralAnswer.trim()}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-emerald-200 disabled:opacity-50 transition-all flex items-center gap-2"
                >
                  {isEvaluating ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Evaluating Conceptual Clarity...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Spoken Answer</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>

          </div>

          {/* Conceptual Evaluation Result Card */}
          {evaluation && (
            <div className="border-t border-gray-100 p-6 sm:p-8 bg-gray-50/50 animate-in fade-in duration-200 space-y-6">
              
              {/* Score & Grade Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-gray-100 shadow-sm">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl text-white ${
                      evaluation.grade === 'CORRECT'
                        ? 'bg-emerald-500'
                        : evaluation.grade === 'PARTIALLY_CORRECT'
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                    }`}
                  >
                    {evaluation.score}%
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-black uppercase tracking-wider ${
                          evaluation.grade === 'CORRECT'
                            ? 'bg-emerald-100 text-emerald-800'
                            : evaluation.grade === 'PARTIALLY_CORRECT'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {evaluation.grade?.replace('_', ' ')}
                      </span>
                      <span className="text-xs text-gray-500 font-semibold">
                        {evaluation.conceptual_accuracy}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-gray-900 mt-1">
                      {evaluation.grade === 'CORRECT'
                        ? 'Excellent Conceptual Grasp!'
                        : evaluation.grade === 'PARTIALLY_CORRECT'
                        ? 'Solid Foundation, Keep Refining!'
                        : 'Good Attempt, Every Question Teaches Us!'}
                    </h3>
                  </div>
                </div>

                {evaluation.encouraging_audio_url && (
                  <button
                    onClick={() => playAudio(evaluation.encouraging_audio_url)}
                    className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition-colors self-start sm:self-center"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Hear Teacher Feedback</span>
                  </button>
                )}
              </div>

              {/* Feedback Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* What was good */}
                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100 space-y-1.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    What You Explained Well
                  </h4>
                  <p className="text-sm text-gray-700 leading-relaxed font-medium">
                    {evaluation.what_was_good}
                  </p>
                </div>

                {/* What to improve */}
                <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-100 space-y-1.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    Conceptual Pointer to Remember
                  </h4>
                  <p className="text-sm text-gray-700 leading-relaxed font-medium">
                    {evaluation.what_to_improve}
                  </p>
                </div>

              </div>

              {/* Complete Correct Concept */}
              <div className="p-5 rounded-2xl bg-white border border-gray-200 space-y-1.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                  Ideal Conceptual Explanation:
                </h4>
                <p className="text-sm text-gray-800 leading-relaxed">
                  {evaluation.correct_explanation}
                </p>
              </div>

              {/* Next Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  onClick={() => {
                    setEvaluation(null);
                    setOralAnswer('');
                    resetRecording();
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-gray-200 hover:bg-gray-300 text-gray-700 transition-colors flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Try Answering Again
                </button>

                <button
                  onClick={() => loadQuizQuestion(activeTopic)}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-bold shadow-md shadow-emerald-200 transition-all flex items-center gap-2"
                >
                  <span>Next Quiz Question</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
};
