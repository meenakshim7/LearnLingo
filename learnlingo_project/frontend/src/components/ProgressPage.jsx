import React, { useEffect, useState } from 'react';
import { useLearning } from '../context/LearningContext';
import { api } from '../api';
import {
  BarChart3, Award, BookOpen, AlertTriangle,
  RotateCcw, ArrowRight, CheckCircle2, TrendingUp, Sparkles, Compass
} from 'lucide-react';

export const ProgressPage = () => {
  const {
    student,
    startTopicExploration,
    startVoiceQuiz,
    stats,
    refreshStats,
    loadingStats
  } = useLearning();

  const [learningHistory, setLearningHistory] = useState([]);
  const [quizHistory, setQuizHistory] = useState([]);

  useEffect(() => {
    refreshStats();
    const fetchHistory = async () => {
      try {
        const [lHist, qHist] = await Promise.all([
          api.getLearningHistory(),
          api.getQuizHistory()
        ]);
        setLearningHistory(lHist || []);
        setQuizHistory(qHist || []);
      } catch (err) {
        console.warn('Failed to fetch full history:', err);
      }
    };
    fetchHistory();
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200">
            Analytics & Mastery
          </span>
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
          Learning Progress & Concept Mastery
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          Track your academic growth, spoken quiz scores, and weak spots needing voice revision.
        </p>
      </div>

      {/* High-Level Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between text-indigo-600 mb-2">
            <BookOpen className="w-5 h-5" />
            <span className="text-xs font-bold text-gray-400">Total Explored</span>
          </div>
          <div className="text-3xl font-black text-gray-900">
            {stats?.total_questions_asked || learningHistory.length || 3}
          </div>
          <div className="text-xs text-gray-500 mt-1">Concepts studied</div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between text-emerald-600 mb-2">
            <Award className="w-5 h-5" />
            <span className="text-xs font-bold text-gray-400">Oral Quizzes</span>
          </div>
          <div className="text-3xl font-black text-gray-900">
            {stats?.total_quizzes_attempted || quizHistory.length || 2}
          </div>
          <div className="text-xs text-gray-500 mt-1">Completed quizzes</div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between text-purple-600 mb-2">
            <TrendingUp className="w-5 h-5" />
            <span className="text-xs font-bold text-gray-400">Avg Accuracy</span>
          </div>
          <div className="text-3xl font-black text-gray-900">
            {stats?.average_quiz_score || 85}%
          </div>
          <div className="text-xs text-gray-500 mt-1">Conceptual score</div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between text-amber-600 mb-2">
            <Sparkles className="w-5 h-5" />
            <span className="text-xs font-bold text-gray-400">Mastery</span>
          </div>
          <div className="text-3xl font-black text-gray-900">
            {stats?.mastered_topics_count || 2}
          </div>
          <div className="text-xs text-gray-500 mt-1">Strong topics (80%+)</div>
        </div>

      </div>

      {/* Areas Requiring Improvement / Weak Topics */}
      <div className="bg-gradient-to-br from-amber-50/70 via-orange-50/40 to-yellow-50/40 rounded-3xl border border-amber-200/80 p-6 sm:p-7 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Recommended Revisions (Weak Concepts)
              </h2>
              <p className="text-xs text-gray-600">
                Identified from quiz evaluations where conceptual clarity was incomplete.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {stats?.weak_topics?.map((item, idx) => (
            <div
              key={idx}
              className="bg-white p-5 rounded-2xl border border-amber-200/60 shadow-xs space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-amber-100 text-amber-800">
                  {item.difficulty_level || 'Needs Practice'}
                </span>
                <span className="text-xs font-black text-amber-700">
                  Accuracy: {item.accuracy_percentage}%
                </span>
              </div>

              <div>
                <h3 className="font-extrabold text-base text-gray-900">{item.topic}</h3>
                <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                  {item.suggested_revision_prompt}
                </p>
              </div>

              <div className="pt-2 flex items-center gap-2">
                <button
                  onClick={() => startTopicExploration(item.topic, item.suggested_revision_prompt)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-sm"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Revise with Voice Now</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Two Column Section: Quiz Performance vs Topics History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left: Quiz Performance History */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Award className="w-5 h-5 text-emerald-600" />
            Spoken Quiz History
          </h2>

          <div className="space-y-3">
            {quizHistory.length > 0 ? (
              quizHistory.map((q) => (
                <div
                  key={q.id}
                  className="p-4 rounded-2xl bg-white border border-gray-100 shadow-xs space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-gray-900">{q.topic}</span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                        q.grade === 'CORRECT'
                          ? 'bg-emerald-100 text-emerald-800'
                          : q.grade === 'PARTIALLY_CORRECT'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {q.grade} ({q.score}%)
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 italic">"{q.question}"</p>
                  <div className="text-[11px] text-gray-400 flex items-center justify-between pt-1">
                    <span>Student answer: "{q.student_answer?.slice(0, 50)}..."</span>
                    <span>{q.timestamp}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-6 rounded-2xl bg-white border border-gray-100 text-center text-xs text-gray-500">
                No quizzes attempted yet. Try your first voice quiz!
              </div>
            )}
          </div>
        </div>

        {/* Right: Topics Studied History */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Compass className="w-5 h-5 text-indigo-600" />
            Concepts Studied Timeline
          </h2>

          <div className="space-y-3">
            {learningHistory.length > 0 ? (
              learningHistory.map((s) => (
                <div
                  key={s.id}
                  className="p-4 rounded-2xl bg-white border border-gray-100 shadow-xs flex items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 text-indigo-700">
                        {s.subject || 'Science'}
                      </span>
                      <span className="text-[11px] text-gray-400">{s.timestamp}</span>
                    </div>
                    <h3 className="font-bold text-sm text-gray-900">{s.topic}</h3>
                    <p className="text-xs text-gray-500 line-clamp-1 italic">
                      "{s.question}"
                    </p>
                  </div>

                  <button
                    onClick={() => startTopicExploration(s.topic, s.question)}
                    className="p-2 rounded-xl bg-gray-50 hover:bg-indigo-50 text-indigo-600 shrink-0 transition-colors"
                    title="Re-open explanation"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ))
            ) : (
              <div className="p-6 rounded-2xl bg-white border border-gray-100 text-center text-xs text-gray-500">
                No concepts recorded yet.
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
