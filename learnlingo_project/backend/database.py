import sqlite3
import json
import uuid
from datetime import datetime
from typing import List, Dict, Any, Optional
from pathlib import Path
try:
    from backend.config import settings
except ImportError:
    from config import settings

DB_FILE = settings.BASE_DIR / "learnlingo.db"

def get_connection():
    conn = sqlite3.connect(str(DB_FILE))
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_connection()
    cursor = conn.cursor()
    
    # Students Table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS students (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        academic_level TEXT NOT NULL,
        preferred_language TEXT NOT NULL,
        interests TEXT NOT NULL,
        streak_days INTEGER DEFAULT 3,
        created_at TEXT NOT NULL
    )
    """)
    
    # Learning Sessions (Questions Asked & Answered)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS learning_sessions (
        id TEXT PRIMARY KEY,
        student_id TEXT NOT NULL,
        topic TEXT NOT NULL,
        subject TEXT NOT NULL,
        question TEXT NOT NULL,
        explanation_data TEXT NOT NULL,
        language TEXT NOT NULL,
        academic_level TEXT NOT NULL,
        audio_url TEXT,
        created_at TEXT NOT NULL
    )
    """)
    
    # Quiz Attempts
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS quiz_attempts (
        id TEXT PRIMARY KEY,
        student_id TEXT NOT NULL,
        topic TEXT NOT NULL,
        question TEXT NOT NULL,
        student_answer TEXT NOT NULL,
        grade TEXT NOT NULL,
        score INTEGER NOT NULL,
        feedback_data TEXT NOT NULL,
        created_at TEXT NOT NULL
    )
    """)
    
    # Seed default student if not present
    cursor.execute("SELECT id FROM students WHERE id = 'default_student'")
    if not cursor.fetchone():
        cursor.execute("""
        INSERT INTO students (id, name, academic_level, preferred_language, interests, streak_days, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (
            "default_student",
            "Aarav Sharma",
            "middle_school",
            "en",
            json.dumps(["Physics", "Biology", "Mathematics", "Space Exploration"]),
            4,
            datetime.now().isoformat()
        ))
        
        # Seed initial learning history
        sample_sessions = [
            ("s_1", "default_student", "Photosynthesis in Plants", "Biology", 
             "How do plant leaves make food using sunlight?",
             json.dumps({"simple_summary": "Leaves use sunlight, water from soil, and carbon dioxide to prepare glucose.", "step_by_step": ["Absorption of sunlight by chlorophyll", "Water split into hydrogen and oxygen", "Sugar formation"]}),
             "en", "middle_school", "/api/tts?cache_key=seed_photosynthesis", "2026-11-20 10:15:00"),
            ("s_2", "default_student", "Newton's Third Law of Motion", "Physics",
             "Why does a cricket ball bounce back when hit against a wall?",
             json.dumps({"simple_summary": "For every action, there is an equal and opposite reaction.", "step_by_step": ["Ball pushes wall with force", "Wall pushes back with equal force", "Ball bounces backwards"]}),
             "en", "middle_school", "/api/tts?cache_key=seed_newton", "2026-11-21 14:30:00"),
            ("s_3", "default_student", "Fractions and Decimals", "Mathematics",
             "How do we divide a pizza into 4 equal slices?",
             json.dumps({"simple_summary": "Each slice represents 1/4th or 0.25 of the whole pizza.", "step_by_step": ["Whole equals 1", "Four equal parts", "Each part is 1/4"]}),
             "en", "middle_school", "/api/tts?cache_key=seed_fractions", "2026-11-22 09:45:00")
        ]
        
        cursor.executemany("""
        INSERT INTO learning_sessions (id, student_id, topic, subject, question, explanation_data, language, academic_level, audio_url, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, sample_sessions)
        
        # Seed initial quiz attempts
        sample_quizzes = [
            ("q_1", "default_student", "Photosynthesis", 
             "What gas do plants release during the daytime when making food?", 
             "Plants release Oxygen gas into the air.", "CORRECT", 95,
             json.dumps({"feedback": "Brilliant! Oxygen is generated as a byproduct of photolysis.", "conceptual_accuracy": "Spot on"}),
             "2026-11-20 10:25:00"),
            ("q_2", "default_student", "Newton's Third Law", 
             "When you jump off a rowing boat into the water, what happens to the boat?", 
             "The boat moves forward.", "NEEDS_PRACTICE", 40,
             json.dumps({"feedback": "Remember, action and reaction are in opposite directions! When your feet push backward to propel you forward, the boat moves backward.", "conceptual_accuracy": "Direction reversed"}),
             "2026-11-21 14:40:00")
        ]
        cursor.executemany("""
        INSERT INTO quiz_attempts (id, student_id, topic, question, student_answer, grade, score, feedback_data, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, sample_quizzes)
        
    conn.commit()
    conn.close()

# --- Database Operations ---

def get_student_profile(student_id: str = "default_student") -> Dict[str, Any]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM students WHERE id = ?", (student_id,))
    row = cursor.fetchone()
    conn.close()
    
    if not row:
        return {
            "id": student_id,
            "name": "Student",
            "academic_level": "middle_school",
            "preferred_language": "en",
            "interests": ["Science", "Mathematics"],
            "streak_days": 1
        }
    return {
        "id": row["id"],
        "name": row["name"],
        "academic_level": row["academic_level"],
        "preferred_language": row["preferred_language"],
        "interests": json.loads(row["interests"]) if row["interests"] else [],
        "streak_days": row["streak_days"]
    }

def update_student_profile(student_id: str, data: Dict[str, Any]) -> Dict[str, Any]:
    conn = get_connection()
    cursor = conn.cursor()
    
    current = get_student_profile(student_id)
    name = data.get("name", current["name"])
    academic_level = data.get("academic_level", current["academic_level"])
    preferred_language = data.get("preferred_language", current["preferred_language"])
    interests = json.dumps(data.get("interests", current["interests"]))
    
    cursor.execute("""
    UPDATE students 
    SET name = ?, academic_level = ?, preferred_language = ?, interests = ?
    WHERE id = ?
    """, (name, academic_level, preferred_language, interests, student_id))
    
    conn.commit()
    conn.close()
    return get_student_profile(student_id)

def record_learning_session(
    student_id: str, topic: str, subject: str, question: str, 
    explanation_data: Dict[str, Any], language: str, academic_level: str, audio_url: Optional[str]
) -> str:
    session_id = f"sess_{uuid.uuid4().hex[:8]}"
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO learning_sessions (id, student_id, topic, subject, question, explanation_data, language, academic_level, audio_url, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        session_id, student_id, topic, subject, question,
        json.dumps(explanation_data), language, academic_level, audio_url,
        datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    ))
    conn.commit()
    conn.close()
    return session_id

def record_quiz_attempt(
    student_id: str, topic: str, question: str, student_answer: str,
    grade: str, score: int, feedback_data: Dict[str, Any]
) -> str:
    attempt_id = f"qa_{uuid.uuid4().hex[:8]}"
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    INSERT INTO quiz_attempts (id, student_id, topic, question, student_answer, grade, score, feedback_data, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        attempt_id, student_id, topic, question, student_answer,
        grade, score, json.dumps(feedback_data),
        datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    ))
    conn.commit()
    conn.close()
    return attempt_id

def get_learning_history(student_id: str = "default_student", limit: int = 10) -> List[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    SELECT id, topic, subject, question, language, academic_level, audio_url, created_at
    FROM learning_sessions
    WHERE student_id = ?
    ORDER BY created_at DESC
    LIMIT ?
    """, (student_id, limit))
    rows = cursor.fetchall()
    conn.close()
    return [
        {
            "id": r["id"],
            "topic": r["topic"],
            "subject": r["subject"],
            "question": r["question"],
            "language": r["language"],
            "academic_level": r["academic_level"],
            "audio_url": r["audio_url"],
            "timestamp": r["created_at"]
        }
        for r in rows
    ]

def get_quiz_history(student_id: str = "default_student", limit: int = 10) -> List[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
    SELECT id, topic, question, student_answer, grade, score, feedback_data, created_at
    FROM quiz_attempts
    WHERE student_id = ?
    ORDER BY created_at DESC
    LIMIT ?
    """, (student_id, limit))
    rows = cursor.fetchall()
    conn.close()
    return [
        {
            "id": r["id"],
            "topic": r["topic"],
            "question": r["question"],
            "student_answer": r["student_answer"],
            "grade": r["grade"],
            "score": r["score"],
            "feedback": json.loads(r["feedback_data"]),
            "timestamp": r["created_at"]
        }
        for r in rows
    ]

def get_dashboard_stats(student_id: str = "default_student") -> Dict[str, Any]:
    conn = get_connection()
    cursor = conn.cursor()
    
    # Counts
    cursor.execute("SELECT COUNT(*) FROM learning_sessions WHERE student_id = ?", (student_id,))
    total_questions = cursor.fetchone()[0]
    
    cursor.execute("SELECT COUNT(*), AVG(score) FROM quiz_attempts WHERE student_id = ?", (student_id,))
    quiz_stats = cursor.fetchone()
    total_quizzes = quiz_stats[0] or 0
    avg_score = int(quiz_stats[1]) if quiz_stats[1] is not None else 0
    
    # Mastered topics count (score >= 80)
    cursor.execute("SELECT COUNT(DISTINCT topic) FROM quiz_attempts WHERE student_id = ? AND score >= 80", (student_id,))
    mastered_count = cursor.fetchone()[0]
    
    # Weak topics (score < 70)
    cursor.execute("""
    SELECT topic, AVG(score) as avg_score, COUNT(*) as attempts
    FROM quiz_attempts 
    WHERE student_id = ?
    GROUP BY topic
    HAVING avg_score < 70
    ORDER BY avg_score ASC
    LIMIT 4
    """, (student_id,))
    weak_rows = cursor.fetchall()
    conn.close()
    
    weak_topics = []
    for row in weak_rows:
        weak_topics.append({
            "topic": row["topic"],
            "subject": "Core Science & Math",
            "accuracy_percentage": int(row["avg_score"]),
            "suggested_revision_prompt": f"Let's review the core rules of {row['topic']} with an easy real-life example!",
            "difficulty_level": "Needs Practice"
        })
        
    # If no weak topics found yet, provide a gentle default
    if not weak_topics:
        weak_topics.append({
            "topic": "Newton's Third Law of Motion",
            "subject": "Physics",
            "accuracy_percentage": 50,
            "suggested_revision_prompt": "Re-explore why action and reaction forces act on two different bodies with boat & cricket analogies.",
            "difficulty_level": "Foundation"
        })
        
    return {
        "total_questions_asked": total_questions,
        "total_quizzes_attempted": total_quizzes,
        "average_quiz_score": avg_score,
        "mastered_topics_count": mastered_count,
        "weak_topics": weak_topics
    }
