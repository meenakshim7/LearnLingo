"""
LearnLingo Unified Application Runner
Your Language. Your Voice. Your Learning Journey.
"""

import os
import sys
import subprocess
import webbrowser
import time
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
BACKEND_DIR = BASE_DIR / "backend"
FRONTEND_DIR = BASE_DIR / "frontend"

def check_requirements():
    try:
        import fastapi
        import uvicorn
        import gtts
        print("[✓] Python dependencies verified (FastAPI, Uvicorn, gTTS).")
    except ImportError as e:
        print(f"[!] Missing dependency: {e.name}. Installing requirements...")
        subprocess.run([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"], check=True)

def start_production_server(port=8000):
    print("\n" + "="*60)
    print("  🚀 LearnLingo: Voice-First Multilingual EdTech Platform")
    print("  Your Language. Your Voice. Your Learning Journey.")
    print("="*60)
    print(f"\n[+] Starting LearnLingo Server at http://localhost:{port}")
    print(f"[+] API Documentation available at http://localhost:{port}/docs")
    print("[+] Audio Speech Synthesis: Active (12 Indian Languages)")
    print("[+] Mode: Ready (Gemini API or Interactive Knowledge Engine)\n")

    # Check if frontend is built
    dist_dir = FRONTEND_DIR / "dist"
    if not dist_dir.exists():
        print("[*] Building frontend for production...")
        subprocess.run(["npm", "run", "build"], cwd=str(FRONTEND_DIR), shell=True, check=True)

    # Launch browser after a brief pause
    def open_browser():
        time.sleep(1.5)
        webbrowser.open(f"http://localhost:{port}")

    import threading
    threading.Thread(target=open_browser, daemon=True).start()

    # Run Uvicorn
    import uvicorn
    sys.path.insert(0, str(BACKEND_DIR))
    from main import app
    uvicorn.run(app, host="127.0.0.1", port=port, log_level="info")

if __name__ == "__main__":
    check_requirements()
    port = int(os.getenv("PORT", 8000))
    start_production_server(port=port)
