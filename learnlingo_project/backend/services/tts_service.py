import hashlib
import os
from pathlib import Path
from typing import Optional
from gtts import gTTS
try:
    from backend.config import settings
except ImportError:
    from config import settings

GTTS_LANG_MAP = {
    "en": "en",
    "hi": "hi",
    "ta": "ta",
    "te": "te",
    "ml": "ml",
    "kn": "kn",
    "bn": "bn",
    "mr": "mr",
    "gu": "gu",
    "pa": "pa",
    "or": "hi", # Fallback to hi phonetic/rhythm if or not in gtts
    "as": "bn", # Bengali script close match for Assamese phonetics
}

class TTSService:
    def __init__(self, cache_dir: Path = settings.AUDIO_CACHE_DIR):
        self.cache_dir = cache_dir
        self.cache_dir.mkdir(parents=True, exist_ok=True)
        
    def _generate_cache_key(self, text: str, lang: str) -> str:
        content_hash = hashlib.md5(f"{lang}_{text.strip()}".encode("utf-8")).hexdigest()
        return f"{lang}_{content_hash}"
        
    def generate_speech_file(self, text: str, lang: str = "en") -> Optional[str]:
        """
        Synthesizes text into an MP3 file and returns the relative audio URL.
        Uses cached file if already generated.
        """
        if not text or not text.strip():
            return None
            
        clean_text = text.strip()
        # Truncate very long texts to avoid excessive TTS delay (first 400 chars usually sufficient for vocal summary)
        tts_text = clean_text[:450] if len(clean_text) > 450 else clean_text
        
        gtts_lang = GTTS_LANG_MAP.get(lang, "en")
        cache_key = self._generate_cache_key(tts_text, gtts_lang)
        file_path = self.cache_dir / f"{cache_key}.mp3"
        
        if not file_path.exists():
            try:
                # Use Indian TLD for english to get pleasant Indian accent
                tld = "co.in" if gtts_lang == "en" else "com"
                tts = gTTS(text=tts_text, lang=gtts_lang, tld=tld, slow=False)
                tts.save(str(file_path))
            except Exception as e:
                print(f"[TTS Error] Synthesis failed for lang {lang}: {e}")
                # Fallback to English
                if gtts_lang != "en":
                    try:
                        tts = gTTS(text=tts_text, lang="en", tld="co.in", slow=False)
                        tts.save(str(file_path))
                    except Exception as fallback_err:
                        print(f"[TTS Fallback Error]: {fallback_err}")
                        return None
                else:
                    return None
                    
        return f"/api/audio/{cache_key}.mp3"

    def get_audio_filepath(self, cache_key: str) -> Optional[Path]:
        file_path = self.cache_dir / f"{cache_key}.mp3"
        if file_path.exists():
            return file_path
        return None

tts_service = TTSService()
