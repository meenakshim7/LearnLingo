# LearnLingo 🇮🇳
### Your Language. Your Voice. Your Learning Journey.

**LearnLingo** is a modern, voice-first multilingual EdTech platform engineered to make quality education accessible to students across India in their mother tongue.

Students can ask academic questions naturally using their microphone, listen to patient, student-friendly explanations with relatable Indian real-world analogies (cricket, kitchen cooking, Indian monsoons, ISRO rockets), and test their conceptual understanding through spoken oral quizzes.

---

## 🌟 Key Features

### 1. 🎙️ Voice Learning Assistant
- **Microphone-first interaction**: Ask any academic question by pressing the central microphone button.
- **Dual-mode Speech-to-Text**: Real-time browser Web Speech API transcription with Indian dialect support (`hi-IN`, `ta-IN`, `te-IN`, `en-IN`, etc.) plus backend audio processing.
- **Dedicated Pedagogical Prompt**: Acts as a patient, encouraging Indian teacher. Avoids dry jargon, explains *why* before formulas, and tests understanding with follow-up questions.
- **Text-to-Speech Audio Playback**: High-quality natural spoken audio synthesis with speed controls (0.8x, 1x, 1.25x), scrubbing, and read-along sentence display.

### 2. 📚 Explain at My Level
- **Customizable Academic Levels**:
  - **Primary School (Grades 1–5)**: Gentle storytelling, daily life objects, toys, cartoons, and fruits.
  - **Middle School (Grades 6–8)**: Intuitive concepts, cricket, kitchen cooking, bicycles, step-by-step logic.
  - **High School (Grades 9–12)**: CBSE & State Board rigor, formulas, ISRO rockets, real Indian tech.
  - **College / Competitive (JEE/NEET/Degree)**: Deep mathematical rigor, underlying mechanisms, and biomedical/engineering case studies.
- **Instant Refinement Tools**: One-click buttons for *"Explain Even Simpler"*, *"Cricket Analogy"*, or *"Kitchen Analogy"*.

### 3. 🏆 Interactive Voice Quiz
- **Topic-based spoken oral quizzes**: System formulates conceptual problems designed for spoken responses.
- **Audio Question Reader**: Listen to the teacher's question out loud.
- **Spoken Answer Recording**: Students answer with their microphone in their own words.
- **Conceptual Understanding Evaluator**: Evaluates *conceptual clarity* rather than verbatim rote keywords. Distinguishes between `CORRECT`, `PARTIALLY_CORRECT`, and `NEEDS_PRACTICE`.
- **Spoken Encouraging Feedback**: Provides audio teacher feedback highlighting what was good, what was missed, and the ideal answer.

### 4. 🌐 12 Major Indian Languages
Switch languages on the fly without restarting or losing session progress:
1. **English (India)** (`en`)
2. **Tamil** (`ta` / தமிழ்)
3. **Hindi** (`hi` / हिन्दी)
4. **Telugu** (`te` / తెలుగు)
5. **Malayalam** (`ml` / മലയാളം)
6. **Kannada** (`kn` / ಕನ್ನಡ)
7. **Bengali** (`bn` / বাংলা)
8. **Marathi** (`mr` / मराठी)
9. **Gujarati** (`gu` / ગુજરાતી)
10. **Punjabi** (`pa` / ਪੰਜਾਬੀ)
11. **Odia** (`or` / ଓଡ଼ିଆ)
12. **Assamese** (`as` / অসমীয়া)

Preserves standard scientific and technical terms (e.g. *Photosynthesis*, *Newton's Third Law*, *Chlorophyll*) alongside regional terms so students build academic fluency.

### 5. 📊 Learning Dashboard & Progress Tracking
- **Session History**: Re-listen to past explanations or take instant quizzes on completed topics.
- **Concept Mastery Metrics**: Questions explored, quiz accuracy %, daily streak counter, mastered topics.
- **Weak Spots Identification**: Highlights concepts where quiz scores fell below 70% with targeted revision recommendations and a direct *"Revise with Voice"* button.
- **Curated Indian Curriculum Topics**: Ready-to-explore concepts aligned with Indian syllabi across Biology, Physics, Mathematics, Space Science, and Environmental Science.

---

## 🏗️ Architecture & Technology Stack

- **Frontend**:
  - React 19 + Vite
  - Modern EdTech UI Design (Soft purple `#6366F1`, deep indigo `#4F46E5`, electric blue `#0EA5E9`, pearl slate `#F8FAFC`)
  - Web Audio API (real-time canvas soundwave frequency visualizer)
  - Web Speech Recognition API with native Indian language locale mapping
  - Lucide React iconography
- **Backend**:
  - Python 3.13 + FastAPI + Uvicorn
  - RESTful APIs with auto-generated OpenAPI Swagger documentation at `/docs`
  - SQLite database for persistent student profiles, learning sessions, and quiz attempts
- **AI & Speech**:
  - **LLM Provider**: Google Gemini API via `google-genai` / `GEMINI_API_KEY`, backed by an extensive interactive educational knowledge engine for offline and demo mode.
  - **TTS Engine**: `gTTS` streaming MP3 audio with local caching for low latency.
  - **STT Engine**: Browser Web Speech API continuous speech-to-text with backend multipart upload fallback.

---

## 🚀 Quickstart Guide

### 1. Prerequisites
- Python 3.10+
- Node.js 18+ (for building the frontend)

### 2. Run with One Command
Execute the unified runner from the project root:
```bash
python run.py
```
This will:
1. Verify Python dependencies.
2. Build the React frontend production assets (if not already built).
3. Start the FastAPI server on `http://localhost:8000`.
4. Automatically open `http://localhost:8000` in your default web browser!

### 3. Optional: Configure Gemini API Key
To enable live Gemini generative AI features, set the `GEMINI_API_KEY` environment variable or create a `.env` file in `backend/`:
```env
GEMINI_API_KEY=your_google_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
```
> **Note**: LearnLingo includes a built-in educational knowledge engine with full support for Indian curriculum concepts and real MP3 speech synthesis in 12 languages. It works out-of-the-box even without an API key!

### 4. Development Mode (Frontend Hot Reloading)
To run frontend and backend separately with live hot-reloading:
```bash
# Terminal 1: Backend
uvicorn backend.main:app --reload --port 8000

# Terminal 2: Frontend
cd frontend
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 🧪 Testing the End-to-End Workflow

1. **Landing & Audio Preview**:
   - Open `http://localhost:8000`.
   - Click any Indian language greeting chip (Tamil, Hindi, Telugu, English) to test spoken audio synthesis.
   - Click **"Start Learning with Voice"** to complete student onboarding (Name, Academic Level, Language, Subject Interests).
2. **Voice Question in Regional Languages**:
   - Navigate to **Voice Assistant**.
   - Tap the large glowing microphone button and speak a question (e.g., *"What is Photosynthesis?"* or *"ஒளிச்சேர்க்கை என்றால் என்ன?"* or *"पौधे अपना भोजन कैसे बनाते हैं?"*).
   - Watch the real-time audio visualizer and speech transcript update.
   - The AI Guru responds with a structured explanation, an Indian real-world kitchen/cricket analogy, and automatically plays spoken audio in your chosen language.
3. **"Explain at My Level" Testing**:
   - Click *"🐣 Explain Even Simpler"* or *"🏏 Cricket Analogy"* on the explanation card to watch the concept adapt in real time.
   - Toggle the academic level pill in the header to observe how explanations shift from Primary storytelling to High School formulas.
4. **Interactive Spoken Quiz**:
   - Click **"Take Voice Quiz"** on the explanation card.
   - Listen to the spoken question prompt.
   - Press the microphone button and state your conceptual answer orally.
   - View the conceptual evaluation: score gauge, grade pill (`CORRECT`, `PARTIALLY_CORRECT`, `NEEDS_PRACTICE`), what was good vs. what to improve, and listen to the teacher's encouraging spoken audio.
5. **Dashboard & Weak Concepts Revision**:
   - Navigate to **Dashboard** or **Progress** to see your updated quiz accuracy %, streak counter, and identified weak concepts.
   - Click **"Revise with Voice Now"** on any weak concept to immediately launch a guided voice review session.

---

## 📄 License
MIT License. Built for Indian education accessibility.
