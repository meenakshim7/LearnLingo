const API_BASE = '/api';

export const api = {
  // Metadata
  getHealth: async () => {
    const res = await fetch(`${API_BASE}/health`);
    return res.json();
  },
  getLanguages: async () => {
    const res = await fetch(`${API_BASE}/languages`);
    return res.json();
  },
  getLevels: async () => {
    const res = await fetch(`${API_BASE}/levels`);
    return res.json();
  },
  getCuratedTopics: async (level, subject) => {
    let url = `${API_BASE}/topics/curated`;
    const params = new URLSearchParams();
    if (level) params.append('level', level);
    if (subject) params.append('subject', subject);
    if (params.toString()) url += `?${params.toString()}`;
    const res = await fetch(url);
    return res.json();
  },

  // Student Profile
  getProfile: async (studentId = 'default_student') => {
    const res = await fetch(`${API_BASE}/profile?student_id=${studentId}`);
    return res.json();
  },
  updateProfile: async (data, studentId = 'default_student') => {
    const res = await fetch(`${API_BASE}/profile?student_id=${studentId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.json();
  },

  // Voice Learning Assistant
  explainConcept: async ({ question, language, academicLevel, subject, studentId, previousContext }) => {
    const res = await fetch(`${API_BASE}/explain`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question,
        language,
        academic_level: academicLevel,
        subject: subject || 'Science',
        student_id: studentId || 'default_student',
        previous_context: previousContext || []
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Failed to explain concept');
    }
    return res.json();
  },

  simplifyConcept: async ({ topic, originalText, language, academicLevel, requestedAspect }) => {
    const res = await fetch(`${API_BASE}/simplify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        topic,
        original_text: originalText,
        language,
        academic_level: academicLevel,
        requested_aspect: requestedAspect || 'even_simpler'
      }),
    });
    return res.json();
  },

  // Interactive Voice Quiz
  generateQuiz: async ({ topic, language, academicLevel }) => {
    const res = await fetch(`${API_BASE}/quiz/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        topic,
        language,
        academic_level: academicLevel
      }),
    });
    return res.json();
  },

  evaluateQuizAnswer: async ({ questionId, topic, question, studentAnswer, language, academicLevel, studentId }) => {
    const res = await fetch(`${API_BASE}/quiz/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question_id: questionId,
        topic,
        question,
        student_answer: studentAnswer,
        language,
        academic_level: academicLevel,
        student_id: studentId || 'default_student'
      }),
    });
    return res.json();
  },

  // Speech to Text upload
  uploadAudioSTT: async (audioBlob, language = 'en') => {
    const formData = new FormData();
    formData.append('audio_file', audioBlob, 'recording.webm');
    formData.append('language', language);
    const res = await fetch(`${API_BASE}/stt`, {
      method: 'POST',
      body: formData,
    });
    return res.json();
  },

  // Text to Speech
  getTTSAudioUrl: async (text, lang = 'en') => {
    const res = await fetch(`${API_BASE}/tts?text=${encodeURIComponent(text)}&lang=${lang}`);
    return res.json();
  },

  // Dashboard & History
  getDashboardStats: async (studentId = 'default_student') => {
    const res = await fetch(`${API_BASE}/dashboard/stats?student_id=${studentId}`);
    return res.json();
  },
  getLearningHistory: async (studentId = 'default_student') => {
    const res = await fetch(`${API_BASE}/history/learning?student_id=${studentId}`);
    return res.json();
  },
  getQuizHistory: async (studentId = 'default_student') => {
    const res = await fetch(`${API_BASE}/history/quizzes?student_id=${studentId}`);
    return res.json();
  }
};
