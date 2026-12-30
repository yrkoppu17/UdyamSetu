import logging
from pathlib import Path
from flask import Flask
from backend.config import Config, INSECURE_SECRET_KEYS
from backend.routes import register_blueprints
from backend.utils.db import close_db
from backend.utils.security import validate_csrf_request

logger = logging.getLogger(__name__)


def create_app(test_config: dict | None = None) -> Flask:
    root_dir = Path(__file__).resolve().parent.parent
    template_dir = str(root_dir / 'frontend' / 'templates')
    static_dir = str(root_dir / 'frontend' / 'static')

    app = Flask(
        __name__,
        template_folder=template_dir,
        static_folder=static_dir,
        static_url_path='/static',
    )
    app.config.from_object(Config)
    app.json.ensure_ascii = False
    if test_config:
        app.config.update(test_config)

    secret = str(app.config.get('SECRET_KEY') or '')
    if secret in INSECURE_SECRET_KEYS:
        if app.config.get('APP_ENV') == 'production':
            raise RuntimeError('FLASK_SECRET_KEY must be set to a strong random value in production.')
        logger.warning('Using a default/weak FLASK_SECRET_KEY. Set a random key in .env before deploying.')

    @app.before_request
    def _csrf_guard():
        return validate_csrf_request()

    @app.after_request
    def _security_headers(resp):
        resp.headers.setdefault('X-Content-Type-Options', 'nosniff')
        resp.headers.setdefault('X-Frame-Options', 'DENY')
        resp.headers.setdefault('Referrer-Policy', 'strict-origin-when-cross-origin')
        return resp

    app.teardown_appcontext(close_db)
    register_blueprints(app)
    return app
