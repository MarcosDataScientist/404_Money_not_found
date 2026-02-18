from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_cors import CORS
from flasgger import Swagger
from config import Config

# Initialize extensions
db = SQLAlchemy()
migrate = Migrate()
swagger = Swagger()

def create_app(config_class=Config, test_config=None):
    app = Flask(__name__)
    
    if test_config:
        app.config.from_mapping(test_config)
    else:
        app.config.from_object(config_class)

    # Ensure DB URI is present for basic initialization if not testing or if config missing
    if not app.config.get('SQLALCHEMY_DATABASE_URI'):
        # Fallback for local development/testing without env if needed, or just let it fail later
        # But to prevent init_app failure:
        app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:' 

    # Ensure secret key is set for sessions
    if not app.config.get('SECRET_KEY'):
        app.config['SECRET_KEY'] = 'dev_fallback_secret_key'


    # Initialize plugins
    db.init_app(app)
    migrate.init_app(app, db)
    CORS(app)
    
    # Initialize Swagger
    app.config['SWAGGER'] = {
        'title': 'Personal Finance API',
        'uiversion': 3
    }
    swagger.init_app(app)

    # Import models to ensure they are registered with SQLAlchemy
    from app.model import entities

    # Register Blueprints
    from app.controller.accounts_controller import accounts_bp
    from app.controller.transactions_controller import transactions_bp
    from app.controller.categories_controller import categories_bp
    from app.controller.goals_controller import goals_bp
    from app.controller.grocery_bills_controller import grocery_bills_bp
    from app.controller.dashboard_controller import dashboard_bp
    from app.controller.auth_controller import auth_bp
    from app.controller.user_controller import user_bp

    app.register_blueprint(accounts_bp)
    app.register_blueprint(transactions_bp)
    app.register_blueprint(categories_bp)
    app.register_blueprint(goals_bp)
    app.register_blueprint(grocery_bills_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(user_bp)

    # Seed default household and users on first run
    with app.app_context():
        _seed_defaults()

    return app


def _seed_defaults():
    """Create default household and users if they don't exist."""
    from app.model.entities import Household, User, Category, CategoryType
    from werkzeug.security import generate_password_hash

    if not Household.query.first():
        household = Household(name='My Household')
        db.session.add(household)
        db.session.flush()  # get the id

        user_a = User(
            household_id=household.id,
            name='User A',
            username='user_a',
            email='user_a@home.local',
            password_hash=generate_password_hash('password123'),
        )
        user_b = User(
            household_id=household.id,
            name='User B',
            username='user_b',
            email='user_b@home.local',
            password_hash=generate_password_hash('password123'),
        )
        db.session.add_all([user_a, user_b])
        db.session.commit()
        db.session.add_all([user_a, user_b])
        db.session.commit()
        print(' * Seeded default household and 2 users')
    
    _seed_categories()


def _seed_categories():
    """Seed default categories if none exist."""
    from app.model.entities import Category, CategoryType

    if not Category.query.first():
        cats = [
            # Expenses
            {'name': 'Food & Dining', 'type': CategoryType.EXPENSE, 'color': '#ff6b6b'},
            {'name': 'Transportation', 'type': CategoryType.EXPENSE, 'color': '#feca57'},
            {'name': 'Shopping', 'type': CategoryType.EXPENSE, 'color': '#ff9ff3'},
            {'name': 'Entertainment', 'type': CategoryType.EXPENSE, 'color': '#54a0ff'},
            {'name': 'Bills & Utilities', 'type': CategoryType.EXPENSE, 'color': '#5f27cd'},
            {'name': 'Health & Fitness', 'type': CategoryType.EXPENSE, 'color': '#48dbfb'},
            {'name': 'Travel', 'type': CategoryType.EXPENSE, 'color': '#1dd1a1'},
            {'name': 'Other Expense', 'type': CategoryType.EXPENSE, 'color': '#8395a7'},
            
            # Income
            {'name': 'Salary', 'type': CategoryType.INCOME, 'color': '#1dd1a1'},
            {'name': 'Investment', 'type': CategoryType.INCOME, 'color': '#feca57'},
            {'name': 'Freelance', 'type': CategoryType.INCOME, 'color': '#54a0ff'},
            {'name': 'Other Income', 'type': CategoryType.INCOME, 'color': '#8395a7'},
        ]

        for c in cats:
            category = Category(name=c['name'], type=c['type'], color=c['color'])
            db.session.add(category)
        
        db.session.commit()
        print(' * Seeded default categories')
