import os
import sys
import shutil
from pathlib import Path
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

# Add backend directory to sys.path to ensure absolute and package imports resolve cleanly
current_dir = Path(__file__).resolve().parent
if str(current_dir) not in sys.path:
    sys.path.insert(0, str(current_dir))

try:
    from backend.config import settings
    from backend.database import (
        init_db, get_student_profile, update_student_profile,
        record_learning_session, record_quiz_attempt,
        get_learning_history, get_quiz_history, get_dashboard_stats
    )
    from backend.models import (
        LanguageInfo, AcademicLevelInfo, StudentProfile, StudentProfileUpdate,
        ExplanationRequest, ExplanationResponse, SimplifyRequest, SimplifyResponse,
        QuizGenerateRequest, QuizQuestion, QuizEvaluateRequest, QuizEvaluateResponse,
        STTResponse, DashboardStatsResponse
    )
    from backend.services.ai_service import ai_service
    from backend.services.tts_service import tts_service
    from backend.services.stt_service import stt_service
    from backend.services.quiz_service import quiz_service
    from backend.services.data_service import LANGUAGES, ACADEMIC_LEVELS, CURATED_TOPICS
except ImportError:
    from config import settings
    from database import (
        init_db, get_student_profile, update_student_profile,
        record_learning_session, record_quiz_attempt,
        get_learning_history, get_quiz_history, get_dashboard_stats
    )
    from models import (
        LanguageInfo, AcademicLevelInfo, StudentProfile, StudentProfileUpdate,
        ExplanationRequest, ExplanationResponse, SimplifyRequest, SimplifyResponse,
        QuizGenerateRequest, QuizQuestion, QuizEvaluateRequest, QuizEvaluateResponse,
        STTResponse, DashboardStatsResponse
    )
    from services.ai_service import ai_service
    from services.tts_service import tts_service
    from services.stt_service import stt_service
    from services.quiz_service import quiz_service
    from services.data_service import LANGUAGES, ACADEMIC_LEVELS, CURATED_TOPICS

# Initialize database tables & seed data on startup
init_db()

app = FastAPI(
    title=settings.APP_NAME,
    description="Multilingual Voice-First EdTech Platform API for Indian Languages",
    version=settings.APP_VERSION
)

# Enable CORS for frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount audio cache directory for direct audio playback
app.mount("/api/audio", StaticFiles(directory=str(settings.AUDIO_CACHE_DIR)), name="audio")

# Mount frontend production build if present
frontend_dist = settings.BASE_DIR.parent / "frontend" / "dist"
if frontend_dist.exists():
    app.mount("/assets", StaticFiles(directory=str(frontend_dist / "assets")), name="assets")

# --- System & Metadata Endpoints ---

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "gemini_active": bool(settings.GEMINI_API_KEY),
        "demo_mode": settings.DEMO_MODE or not bool(settings.GEMINI_API_KEY)
    }

@app.get("/api/languages")
def get_languages():
    """Returns all 12 supported Indian languages with scripts and greetings."""
    return LANGUAGES

@app.get("/api/levels")
def get_academic_levels():
    """Returns academic levels: Primary, Middle School, High School, College."""
    return ACADEMIC_LEVELS

@app.get("/api/topics/curated")
def get_curated_topics(level: str = None, subject: str = None):
    """Returns curated curriculum topics aligned with Indian school and college syllabi."""
    topics = CURATED_TOPICS
    if level:
        topics = [t for t in topics if t.get("level") == level]
    if subject:
        topics = [t for t in topics if t.get("subject", "").lower() == subject.lower()]
    return topics

# --- Student Profile Endpoints ---

@app.get("/api/profile", response_model=StudentProfile)
def get_profile(student_id: str = "default_student"):
    return get_student_profile(student_id)

@app.put("/api/profile", response_model=StudentProfile)
def update_profile(profile_data: StudentProfileUpdate, student_id: str = "default_student"):
    updated = update_student_profile(student_id, profile_data.model_dump(exclude_unset=True))
    return updated

# --- Voice Learning Assistant Endpoints ---

@app.post("/api/explain", response_model=ExplanationResponse)
def explain_concept(req: ExplanationRequest):
    """
    Core Voice Learning Assistant endpoint:
    Explains the concept in the student's selected Indian language at their academic level.
    """
    try:
        explanation = ai_service.explain_concept(
            question=req.question,
            language=req.language,
            academic_level=req.academic_level,
            subject=req.subject or "General Science",
            previous_context=req.previous_context
        )
        
        # Record session in database for history & dashboard tracking
        record_learning_session(
            student_id=req.student_id or "default_student",
            topic=explanation.get("topic", "Science Concept"),
            subject=req.subject or "Science",
            question=req.question,
            explanation_data=explanation,
            language=req.language,
            academic_level=req.academic_level,
            audio_url=explanation.get("audio_url")
        )
        
        return explanation
    except Exception as e:
        print(f"[Error in /api/explain]: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/simplify", response_model=SimplifyResponse)
def simplify_concept(req: SimplifyRequest):
    """
    Explain at My Level: provides an ultra-simple version or additional Indian analogy.
    """
    try:
        result = ai_service.simplify_further(
            topic=req.topic,
            original_text=req.original_text,
            language=req.language,
            academic_level=req.academic_level,
            requested_aspect=req.requested_aspect
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# --- Interactive Voice Quiz Endpoints ---

@app.post("/api/quiz/generate", response_model=QuizQuestion)
def generate_quiz(req: QuizGenerateRequest):
    """
    Generates a spoken quiz question on the given topic with speech audio.
    """
    try:
        question = quiz_service.generate_question(
            topic=req.topic,
            language=req.language,
            academic_level=req.academic_level
        )
        return question
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/quiz/evaluate", response_model=QuizEvaluateResponse)
def evaluate_quiz_answer(req: QuizEvaluateRequest):
    """
    Evaluates student's oral answer based on conceptual understanding.
    """
    try:
        evaluation = quiz_service.evaluate_answer(
            question_id=req.question_id,
            topic=req.topic,
            question=req.question,
            student_answer=req.student_answer,
            language=req.language,
            academic_level=req.academic_level
        )
        
        # Record quiz attempt
        record_quiz_attempt(
            student_id=req.student_id or "default_student",
            topic=req.topic,
            question=req.question,
            student_answer=req.student_answer,
            grade=evaluation["grade"],
            score=evaluation["score"],
            feedback_data=evaluation
        )
        
        return evaluation
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# --- Speech-to-Text & Text-to-Speech Endpoints ---

@app.post("/api/stt", response_model=STTResponse)
async def upload_audio_stt(
    audio_file: UploadFile = File(...),
    language: str = Form("en")
):
    """
    Converts uploaded microphone audio recording into text.
    """
    temp_dir = settings.BASE_DIR / "temp_audio"
    temp_dir.mkdir(exist_ok=True)
    temp_path = temp_dir / audio_file.filename
    
    with open(temp_path, "wb") as buffer:
        shutil.copyfileobj(audio_file.file, buffer)
        
    result = stt_service.transcribe_audio_file(temp_path, language=language)
    
    # Clean up temp file
    if temp_path.exists():
        temp_path.unlink()
        
    return result

@app.get("/api/tts")
def get_tts_audio(text: str = Query(...), lang: str = Query("en")):
    """
    Synthesizes text into speech and returns the audio URL or redirects to file.
    """
    audio_url = tts_service.generate_speech_file(text, lang=lang)
    if not audio_url:
        raise HTTPException(status_code=500, detail="TTS generation failed")
    return {"audio_url": audio_url}

# --- Dashboard & Progress Endpoints ---

@app.get("/api/dashboard/stats", response_model=DashboardStatsResponse)
def get_student_dashboard(student_id: str = "default_student"):
    """
    Returns learning progress, quiz scores, weak topics, and personalized recommendations.
    """
    profile = get_student_profile(student_id)
    stats = get_dashboard_stats(student_id)
    recent_sessions = get_learning_history(student_id, limit=5)
    recent_quizzes = get_quiz_history(student_id, limit=5)
    
    # Filter recommended topics based on student's academic level
    curated = [t for t in CURATED_TOPICS if t.get("level") == profile["academic_level"]][:4]
    if not curated:
        curated = CURATED_TOPICS[:4]

    return {
        "profile": profile,
        "total_questions_asked": stats["total_questions_asked"],
        "total_quizzes_attempted": stats["total_quizzes_attempted"],
        "average_quiz_score": stats["average_quiz_score"],
        "learning_streak_days": profile.get("streak_days", 3),
        "mastered_topics_count": stats["mastered_topics_count"],
        "recent_topics": recent_sessions,
        "quiz_history": recent_quizzes,
        "weak_topics": stats["weak_topics"],
        "recommended_topics": curated
    }

@app.get("/api/history/learning")
def list_learning_history(student_id: str = "default_student", limit: int = 20):
    return get_learning_history(student_id, limit=limit)

@app.get("/api/history/quizzes")
def list_quiz_history(student_id: str = "default_student", limit: int = 20):
    return get_quiz_history(student_id, limit=limit)

# Catch-all for SPA frontend routing if dist exists
@app.get("/{full_path:path}")
def serve_spa(full_path: str):
    index_file = frontend_dist / "index.html"
    if index_file.exists():
        return FileResponse(index_file)
    return {"message": "LearnLingo Backend Active. Visit /docs for OpenAPI documentation."}
