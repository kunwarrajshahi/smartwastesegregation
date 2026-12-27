"""Application Configuration Module.

Centralizes all environment settings, model parameters, image preprocessing
constants, and security configurations.
"""

import os
from pathlib import Path
from typing import List, Optional, Set


_DEV_DEFAULT_SECRET_KEY = "ecosort-smart-waste-dev-secret-key-change-in-production"
_INSECURE_SECRET_KEYS = {
    "",
    _DEV_DEFAULT_SECRET_KEY,
    "ecosort-ai-smart-waste-secret-key-production-32-chars-min",
    "replace-with-a-strong-random-secret-key",
    "changeme",
    "secret",
    "dev-secret",
    "test-secret",
}
_MIN_PROD_SECRET_LENGTH = 32


def _parse_csv_env(name: str, default: str) -> List[str]:
    raw = os.getenv(name, default)
    return [item.strip() for item in raw.split(",") if item.strip()]


def _parse_bool_env(name: str, default: bool = False) -> bool:
    raw = os.getenv(name)
    if raw is None:
        return default
    return raw.strip().lower() in {"1", "true", "yes", "on"}


def _detect_is_production() -> bool:
    app_env = os.getenv("APP_ENV", os.getenv("ENVIRONMENT", "")).strip().lower()
    if app_env:
        return app_env in {"production", "prod"}
    return os.getenv("RENDER", "").strip().lower() == "true"


def _resolve_secret_key(is_production: bool) -> str:
    raw = os.getenv("SECRET_KEY", "").strip()
    if is_production:
        if not raw or raw.lower() in _INSECURE_SECRET_KEYS or len(raw) < _MIN_PROD_SECRET_LENGTH:
            raise ValueError(
                "Insecure or missing SECRET_KEY in production mode. "
                "Set a strong random SECRET_KEY environment variable (minimum 32 characters)."
            )
        return raw
    return raw or _DEV_DEFAULT_SECRET_KEY


def _normalize_database_url(url: str) -> str:
    if url.startswith("postgres://"):
        return url.replace("postgres://", "postgresql://", 1)
    return url


class Settings:
    """Application settings with environment variable fallbacks."""

    # Project metadata
    PROJECT_NAME: str = "Smart Waste Segregation API"
    VERSION: str = "1.0.0"
    DESCRIPTION: str = (
        "Production-ready FastAPI backend for automated waste classification "
        "using a deep learning ResNet18 model trained on the RealWaste dataset."
    )

    # Base paths
    BASE_DIR: Path = Path(__file__).resolve().parent.parent
    _MODEL_PATH_ENV: str = os.getenv("MODEL_PATH", "models/experiment1_best.pth")
    MODEL_PATH: Path = (
        Path(_MODEL_PATH_ENV)
        if Path(_MODEL_PATH_ENV).is_absolute()
        else BASE_DIR / _MODEL_PATH_ENV
    )

    # Model and inference specifications
    MODEL_ARCHITECTURE: str = "ResNet18"
    DEVICE: str = os.getenv("DEVICE", "cpu")
    IMAGE_WIDTH: int = 224
    IMAGE_HEIGHT: int = 224
    IMAGE_CHANNELS: int = 3
    IMAGE_SIZE: tuple[int, int] = (IMAGE_WIDTH, IMAGE_HEIGHT)

    # Normalization parameters (matching training)
    NORMALIZE_MEAN: List[float] = [0.485, 0.456, 0.406]
    NORMALIZE_STD: List[float] = [0.229, 0.224, 0.225]

    # File upload restrictions
    MAX_UPLOAD_SIZE_BYTES: int = int(os.getenv("MAX_UPLOAD_SIZE_BYTES", str(10 * 1024 * 1024)))
    ALLOWED_EXTENSIONS: Set[str] = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}
    ALLOWED_MIME_TYPES: Set[str] = {
        "image/jpeg",
        "image/png",
        "image/bmp",
        "image/webp",
    }

    # CORS configuration (comma-separated origins via CORS_ORIGINS env var)
    CORS_ORIGINS: List[str] = _parse_csv_env(
        "CORS_ORIGINS",
        "http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173,http://127.0.0.1:5173",
    )
    CORS_ORIGIN_REGEX: Optional[str] = os.getenv(
        "CORS_ORIGIN_REGEX",
        r"https://.*\.vercel\.app",
    ) or None
    CORS_ALLOW_CREDENTIALS: bool = "*" not in CORS_ORIGINS
    CORS_ALLOW_METHODS: List[str] = ["*"]
    CORS_ALLOW_HEADERS: List[str] = ["*"]

    # Server settings
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", "8000"))
    LOG_LEVEL: str = os.getenv("LOG_LEVEL", "INFO")

    # Database configuration (SQLite by default, compatible with PostgreSQL)
    DATABASE_URL: str = _normalize_database_url(
        os.getenv("DATABASE_URL", f"sqlite:///{BASE_DIR / 'smart_waste.db'}")
    )

    # Environment mode
    APP_ENV: str = os.getenv("APP_ENV", os.getenv("ENVIRONMENT", "development")).strip().lower()
    IS_PRODUCTION: bool = _detect_is_production()

    # Demo user seeding (strictly opt-in; never seeds default passwords)
    SEED_DEMO_USERS: bool = _parse_bool_env("SEED_DEMO_USERS", False)
    DEMO_ADMIN_EMAIL: str = os.getenv("DEMO_ADMIN_EMAIL", "admin@ecosort.ai").strip()
    DEMO_ADMIN_PASSWORD: Optional[str] = os.getenv("DEMO_ADMIN_PASSWORD")
    DEMO_OPERATOR_EMAIL: str = os.getenv("DEMO_OPERATOR_EMAIL", "operator@ecosort.ai").strip()
    DEMO_OPERATOR_PASSWORD: Optional[str] = os.getenv("DEMO_OPERATOR_PASSWORD")

    # Security & JWT authentication
    SECRET_KEY: str = _resolve_secret_key(IS_PRODUCTION)
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", str(60 * 24)))

    # Storage paths
    UPLOADS_DIR: Path = BASE_DIR / "uploads" / "scans"


settings = Settings()
