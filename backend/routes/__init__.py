from backend.routes.pages import pages_bp
from backend.routes.auth import auth_bp
from backend.routes.bootstrap import bootstrap_bp
from backend.routes.inventory import inventory_bp
from backend.routes.stock_requests import stock_requests_bp
from backend.routes.warehouses import warehouses_bp
from backend.routes.logistics import logistics_bp
from backend.routes.procurement import procurement_bp
from backend.routes.notifications import notifications_bp
from backend.routes.users import users_bp
from backend.routes.admin import admin_bp
from backend.routes.documents import documents_bp


def register_blueprints(app):
    app.register_blueprint(pages_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(bootstrap_bp)
    app.register_blueprint(inventory_bp)
    app.register_blueprint(stock_requests_bp)
    app.register_blueprint(warehouses_bp)
    app.register_blueprint(logistics_bp)
    app.register_blueprint(procurement_bp)
    app.register_blueprint(notifications_bp)
    app.register_blueprint(users_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(documents_bp)
