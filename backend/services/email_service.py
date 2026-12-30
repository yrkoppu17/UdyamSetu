import smtplib
import ssl
from email.message import EmailMessage
from flask import current_app

from backend.config import Config


class EmailNotConfiguredError(RuntimeError):
    """Raised when SMTP settings are missing from .env."""


def _smtp_settings():
    cfg = current_app.config if current_app else {}
    return {
        'host': str(cfg.get('SMTP_HOST', Config.SMTP_HOST) or '').strip(),
        'port': int(cfg.get('SMTP_PORT', Config.SMTP_PORT) or 587),
        'user': str(cfg.get('SMTP_USER', Config.SMTP_USER) or '').strip(),
        'password': str(cfg.get('SMTP_PASSWORD', Config.SMTP_PASSWORD) or ''),
        'sender': str(cfg.get('SMTP_FROM', Config.SMTP_FROM) or '').strip(),
        'use_tls': bool(cfg.get('SMTP_USE_TLS', Config.SMTP_USE_TLS)),
        'use_ssl': bool(cfg.get('SMTP_USE_SSL', Config.SMTP_USE_SSL)),
    }


def is_email_configured() -> bool:
    s = _smtp_settings()
    if not s['host'] or not s['sender']:
        return False
    if s['user'] and not s['password']:
        return False
    return True


def app_base_url() -> str:
    cfg = current_app.config if current_app else {}
    return str(cfg.get('APP_BASE_URL', Config.APP_BASE_URL) or 'http://127.0.0.1:5000').rstrip('/')


def send_email(to_email: str, subject: str, text_body: str, html_body: str | None = None):
    if not is_email_configured():
        raise EmailNotConfiguredError(
            'Email service is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_FROM, '
            'SMTP_USER, and SMTP_PASSWORD in .env.'
        )

    s = _smtp_settings()
    msg = EmailMessage()
    msg['Subject'] = subject
    msg['From'] = s['sender']
    msg['To'] = to_email
    msg.set_content(text_body)
    if html_body:
        msg.add_alternative(html_body, subtype='html')

    context = ssl.create_default_context()
    if s['use_ssl']:
        with smtplib.SMTP_SSL(s['host'], s['port'], timeout=15, context=context) as smtp:
            if s['user']:
                smtp.login(s['user'], s['password'])
            smtp.send_message(msg)
    else:
        with smtplib.SMTP(s['host'], s['port'], timeout=15) as smtp:
            smtp.ehlo()
            if s['use_tls']:
                smtp.starttls(context=context)
                smtp.ehlo()
            if s['user']:
                smtp.login(s['user'], s['password'])
            smtp.send_message(msg)
