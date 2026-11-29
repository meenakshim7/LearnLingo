from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

# --- Language & Academic Level Models ---
class LanguageInfo(BaseModel):
    code: str
    name: str
    native_name: str
    script: str
    stt_code: str
    tts_code: str
    sample_greeting: str
    flag_emoji: str = "🇮🇳"

class AcademicLevelInfo(BaseModel):
    id: str
    title: str
    grades: str
    description: str
    badge: str
    icon: str

# --- Student Profile Models ---
class StudentProfile(BaseModel):
    id: Optional[str] = "default_student"
    name: str = "Aarav"
    academic_level: str = "middle_school"  # primary, middle_school, high_school, college
    preferred_language: str = "en"        # en, hi, ta, te, ml, kn, bn, mr, gu, pa, or, as
    interests: List[str] = Field(default_factory=lambda: ["Science", "Mathematics", "Technology"])

class StudentProfileUpdate(BaseModel):
    name: Optional[str] = None
    academic_level: Optional[str] = None
    preferred_language: Optional[str] = None
    interests: Optional[List[str]] = None

# --- Voice & Explanation Models ---
class ExplanationRequest(BaseModel):
    question: str
    language: str = "en"
    academic_level: str = "middle_school"
    subject: Optional[str] = "General Science"
    student_id: Optional[str] = "default_student"
    previous_context: Optional[List[Dict[str, str]]] = None

class ExplanationResponse(BaseModel):
    id: str
    topic: str
    question: str
    language: str
    academic_level: str
    simple_summary: str
    step_by_step: List[str]
    indian_real_world_example: str
    key_terms: List[Dict[str, str]]
    follow_up_questions: List[str]
    audio_url: Optional[str] = None
    read_along_text: str

class SimplifyRequest(BaseModel):
    original_text: str
    topic: str
    language: str = "en"
    academic_level: str = "primary"
    requested_aspect: Optional[str] = "even_simpler" # "even_simpler" | "kitchen_analogy" | "cricket_analogy"

class SimplifyResponse(BaseModel):
    simplified_text: str
    analogy: str
    audio_url: Optional[str] = None

# --- Voice Quiz Models ---
class QuizGenerateRequest(BaseModel):
    topic: str
    language: str = "en"
    academic_level: str = "middle_school"
    num_questions: int = 1

class QuizQuestion(BaseModel):
    question_id: str
    topic: str
    question: str
    spoken_prompt: str
    hint: str
    core_concept: str
    expected_points: List[str]
    audio_url: Optional[str] = None

class QuizEvaluateRequest(BaseModel):
    question_id: str
    topic: str
    question: str
    student_answer: str
    language: str = "en"
    academic_level: str = "middle_school"
    student_id: Optional[str] = "default_student"

class QuizEvaluateResponse(BaseModel):
    grade: str  # "CORRECT", "PARTIALLY_CORRECT", "NEEDS_PRACTICE"
    score: int   # 0 to 100
    conceptual_accuracy: str
    feedback: str
    what_was_good: str
    what_to_improve: str
    correct_explanation: str
    encouraging_audio_url: Optional[str] = None

# --- Speech to Text Models ---
class STTResponse(BaseModel):
    transcript: str
    detected_language: Optional[str] = None
    confidence: float = 0.95

# --- Dashboard & Progress Models ---
class TopicHistoryItem(BaseModel):
    id: str
    topic: str
    subject: str
    timestamp: str
    language: str
    academic_level: str
    question: str

class QuizPerformanceItem(BaseModel):
    id: str
    topic: str
    question: str
    score: int
    grade: str
    timestamp: str

class WeakTopicItem(BaseModel):
    topic: str
    subject: str
    accuracy_percentage: int
    suggested_revision_prompt: str
    difficulty_level: str

class DashboardStatsResponse(BaseModel):
    profile: StudentProfile
    total_questions_asked: int
    total_quizzes_attempted: int
    average_quiz_score: int
    learning_streak_days: int
    mastered_topics_count: int
    recent_topics: List[TopicHistoryItem]
    quiz_history: List[QuizPerformanceItem]
    weak_topics: List[WeakTopicItem]
    recommended_topics: List[Dict[str, Any]]
