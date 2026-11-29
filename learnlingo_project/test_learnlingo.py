"""
Comprehensive Integration Test for LearnLingo Prototype
"""

import sys
from pathlib import Path

# Add backend to path
sys.path.insert(0, str(Path(__file__).resolve().parent / "backend"))

from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def run_tests():
    print("=" * 60)
    print("  Running LearnLingo End-to-End Prototype Tests")
    print("=" * 60)

    # 1. Health Check
    res = client.get("/api/health")
    assert res.status_code == 200, f"Health check failed: {res.text}"
    health_data = res.json()
    print(f"[✓] Health Check Passed: {health_data['app']} v{health_data['version']}")

    # 2. Languages Endpoint (Verify 12 Indian Languages)
    res = client.get("/api/languages")
    assert res.status_code == 200
    languages = res.json()
    assert len(languages) >= 12, f"Expected 12 languages, got {len(languages)}"
    lang_codes = [l["code"] for l in languages]
    for required in ["en", "ta", "hi", "te", "ml", "kn", "bn", "mr", "gu", "pa", "or", "as"]:
        assert required in lang_codes, f"Missing required language: {required}"
    print(f"[✓] 12 Indian Languages Verified: {', '.join(lang_codes)}")

    # 3. Academic Levels Endpoint
    res = client.get("/api/levels")
    assert res.status_code == 200
    levels = res.json()
    assert len(levels) == 4
    level_ids = [lvl["id"] for lvl in levels]
    assert level_ids == ["primary", "middle_school", "high_school", "college"]
    print(f"[✓] Academic Levels Verified: {', '.join(level_ids)}")

    # 4. Curated Topics
    res = client.get("/api/topics/curated")
    assert res.status_code == 200
    topics = res.json()
    assert len(topics) >= 5
    print(f"[✓] Curated Topics Verified ({len(topics)} topics loaded)")

    # 5. Voice Learning Assistant: Explanation in English
    print("\n[*] Testing Voice Learning Assistant (English)...")
    res = client.post("/api/explain", json={
        "question": "What is Photosynthesis in green plants?",
        "language": "en",
        "academic_level": "middle_school",
        "subject": "Biology"
    })
    assert res.status_code == 200
    exp_en = res.json()
    assert "Photosynthesis" in exp_en["topic"]
    assert len(exp_en["step_by_step"]) >= 3
    assert exp_en["audio_url"] is not None
    print(f"[✓] English Explanation Generated: Topic='{exp_en['topic']}'")
    print(f"    Audio URL: {exp_en['audio_url']}")
    print(f"    Indian Example: {exp_en['indian_real_world_example'][:80]}...")

    # 6. Audio Serving Test (Ensure MP3 audio file is served properly)
    audio_path = exp_en["audio_url"]
    res_audio = client.get(audio_path)
    assert res_audio.status_code == 200, f"Audio fetch failed: {res_audio.status_code}"
    assert len(res_audio.content) > 1000, "Audio file is too small or empty"
    print(f"[✓] Spoken Audio File Verified & Streamed ({len(res_audio.content)} bytes)")

    # 7. Voice Learning Assistant: Explanation in Tamil
    print("\n[*] Testing Voice Learning Assistant (Tamil)...")
    res = client.post("/api/explain", json={
        "question": "ஒளிச்சேர்க்கை எவ்வாறு நடைபெறுகிறது?",
        "language": "ta",
        "academic_level": "middle_school",
        "subject": "Biology"
    })
    assert res.status_code == 200
    exp_ta = res.json()
    assert exp_ta["audio_url"] is not None
    print(f"[✓] Tamil Explanation Generated: Topic='{exp_ta['topic']}'")
    print(f"    Audio URL: {exp_ta['audio_url']}")

    # 8. Explain at My Level: Simplification Test
    print("\n[*] Testing 'Explain at My Level' Simplification...")
    res = client.post("/api/simplify", json={
        "topic": "Photosynthesis",
        "original_text": exp_en["simple_summary"],
        "language": "en",
        "academic_level": "primary",
        "requested_aspect": "cricket_analogy"
    })
    assert res.status_code == 200
    simp_res = res.json()
    assert simp_res["simplified_text"] is not None
    print(f"[✓] Simplification Passed: Analogy='{simp_res['analogy'][:70]}...'")

    # 9. Interactive Voice Quiz: Generation
    print("\n[*] Testing Interactive Voice Quiz Generation...")
    res = client.post("/api/quiz/generate", json={
        "topic": "Photosynthesis",
        "language": "en",
        "academic_level": "middle_school"
    })
    assert res.status_code == 200
    quiz_q = res.json()
    assert quiz_q["question_id"] is not None
    assert quiz_q["audio_url"] is not None
    print(f"[✓] Quiz Question Generated: '{quiz_q['question']}'")
    print(f"    Question Audio URL: {quiz_q['audio_url']}")

    # 10. Interactive Voice Quiz: Conceptual Oral Answer Evaluation
    print("\n[*] Testing Quiz Conceptual Oral Answer Evaluation...")
    res = client.post("/api/quiz/evaluate", json={
        "question_id": quiz_q["question_id"],
        "topic": quiz_q["topic"],
        "question": quiz_q["question"],
        "student_answer": "Green plants absorb carbon dioxide from the air and release pure oxygen for us to breathe using sunlight.",
        "language": "en",
        "academic_level": "middle_school"
    })
    assert res.status_code == 200
    eval_res = res.json()
    assert eval_res["grade"] in ["CORRECT", "PARTIALLY_CORRECT", "NEEDS_PRACTICE"]
    assert eval_res["score"] >= 80, f"Expected high score for correct answer, got {eval_res['score']}"
    assert eval_res["encouraging_audio_url"] is not None
    print(f"[✓] Quiz Evaluation Passed: Grade={eval_res['grade']} Score={eval_res['score']}%")
    print(f"    Feedback: {eval_res['feedback']}")
    print(f"    What was good: {eval_res['what_was_good']}")
    print(f"    Encouraging Audio URL: {eval_res['encouraging_audio_url']}")

    # 11. Dashboard & Progress Stats
    print("\n[*] Testing Dashboard Stats & Analytics...")
    res = client.get("/api/dashboard/stats")
    assert res.status_code == 200
    stats = res.json()
    assert stats["total_questions_asked"] >= 1
    assert stats["total_quizzes_attempted"] >= 1
    assert len(stats["weak_topics"]) >= 1
    print(f"[✓] Dashboard Stats Verified:")
    print(f"    Questions Explored: {stats['total_questions_asked']}")
    print(f"    Quizzes Attempted: {stats['total_quizzes_attempted']}")
    print(f"    Average Score: {stats['average_quiz_score']}%")
    print(f"    Identified Weak Topics: {[w['topic'] for w in stats['weak_topics']]}")

    # 12. Frontend SPA Serving
    print("\n[*] Testing Production Frontend Serving...")
    res_front = client.get("/")
    assert res_front.status_code == 200
    assert "LearnLingo" in res_front.text
    print("[✓] Frontend SPA Index Served Successfully!")

    print("\n" + "=" * 60)
    print("  🎉 ALL 12 INTEGRATION TESTS PASSED SUCCESSFULLY! 🎉")
    print("=" * 60)

if __name__ == "__main__":
    run_tests()
