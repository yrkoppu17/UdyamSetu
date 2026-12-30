import os
from datetime import timedelta
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
ENV_PATH = BASE_DIR / '.env'
if ENV_PATH.exists():
    load_dotenv(ENV_PATH)

INSECURE_SECRET_KEYS = {
    '',
    'change_this_secret_key',
    'udyamsetu-dev-secret-change-in-production',
}


def _env_bool(name: str, default: bool = False) -> bool:
    raw = os.getenv(name)
    if raw is None or raw.strip() == '':
        return default
    return raw.strip().lower() in ('1', 'true', 'yes', 'on')


class Config:
    APP_ENV = os.getenv('APP_ENV', 'development').strip().lower()
    APP_BASE_URL = os.getenv('APP_BASE_URL', 'http://127.0.0.1:5000').rstrip('/')

    SECRET_KEY = os.getenv('FLASK_SECRET_KEY', 'udyamsetu-dev-secret-change-in-production')
    SESSION_COOKIE_NAME = 'UDYAMSETU_SESSION'
    SESSION_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SAMESITE = 'Lax'
    SESSION_COOKIE_SECURE = _env_bool('SESSION_COOKIE_SECURE', default=(APP_ENV == 'production'))
    SESSION_COOKIE_PATH = '/'
    PERMANENT_SESSION_LIFETIME = timedelta(days=7)
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024

    DB_HOST = os.getenv('DB_HOST', 'localhost')
    DB_PORT = int(os.getenv('DB_PORT', '3307') or 3307)
    DB_NAME = os.getenv('DB_NAME', 'udyamsetu')
    DB_USER = os.getenv('DB_USER', 'root')
    DB_PASSWORD = os.getenv('DB_PASSWORD', '')

    # Email / SMTP (required for email verification and password reset)
    SMTP_HOST = os.getenv('SMTP_HOST', '').strip()
    SMTP_PORT = int(os.getenv('SMTP_PORT', '587') or 587)
    SMTP_USER = os.getenv('SMTP_USER', '').strip()
    SMTP_PASSWORD = os.getenv('SMTP_PASSWORD', '')
    SMTP_FROM = os.getenv('SMTP_FROM', '').strip()
    SMTP_USE_TLS = _env_bool('SMTP_USE_TLS', default=True)
    SMTP_USE_SSL = _env_bool('SMTP_USE_SSL', default=False)
