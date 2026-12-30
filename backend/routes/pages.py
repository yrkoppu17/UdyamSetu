from flask import Blueprint, render_template
from backend.utils.security import get_csrf_token

pages_bp = Blueprint('pages', __name__)


@pages_bp.route('/', methods=['GET'])
@pages_bp.route('/reset-password', methods=['GET'])
@pages_bp.route('/verify-email', methods=['GET'])
def index():
    return render_template('index.html', csrf_token=get_csrf_token())
