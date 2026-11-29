import os
from pathlib import Path
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    APP_NAME: str = "LearnLingo"
    APP_VERSION: str = "1.0.0"
    API_PREFIX: str = "/api"
    
    # AI & Speech Configuration
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    DEFAULT_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    DEMO_MODE: bool = os.getenv("DEMO_MODE", "true").lower() in ("true", "1", "yes")
    
    # Paths & Storage
    BASE_DIR: Path = Path(__file__).resolve().parent
    DATABASE_URL: str = os.getenv("DATABASE_URL", f"sqlite:///{BASE_DIR}/learnlingo.db")
    AUDIO_CACHE_DIR: Path = BASE_DIR / "audio_cache"
    
    # Host & Port
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", "8000"))
    
    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()

# Ensure audio cache directory exists
settings.AUDIO_CACHE_DIR.mkdir(parents=True, exist_ok=True)
