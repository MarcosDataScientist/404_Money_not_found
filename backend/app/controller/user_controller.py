from flask import Blueprint, request, jsonify, session
from app.model.entities import User, Household
from werkzeug.security import generate_password_hash
from app import db

user_bp = Blueprint('users', __name__, url_prefix='/api/users')

@user_bp.route('/<int:id>', methods=['GET'])
def get_user(id):
    # In a real app, check if current user is allowed to view this user
    user = User.query.get_or_404(id)
    return jsonify(user.to_dict())

@user_bp.route('/<int:id>', methods=['PUT'])
def update_user(id):
    user = User.query.get_or_404(id)
    data = request.get_json()

    # Basic authorization check
    current_user_id = session.get('user_id')
    if not current_user_id or current_user_id != id:
        return jsonify({'error': 'Unauthorized'}), 403

    if 'name' in data:
        user.name = data['name']
    
    if 'email' in data:
        # Check uniqueness if email is changing
        if data['email'] != user.email:
            existing = User.query.filter_by(email=data['email']).first()
            if existing:
                return jsonify({'error': 'Email already in use'}), 400
        user.email = data['email']

    if 'username' in data:
        # Check uniqueness if username is changing
        if data['username'] != user.username:
            existing = User.query.filter_by(username=data['username']).first()
            if existing:
                return jsonify({'error': 'Username already in use'}), 400
        user.username = data['username']

    if 'password' in data and data['password']:
         user.password_hash = generate_password_hash(data['password'])

    try:
        db.session.commit()
        return jsonify(user.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@user_bp.route('/household/<int:household_id>', methods=['GET'])
def get_household_users(household_id):
    # Basic authorization check
    current_user_id = session.get('user_id')
    if not current_user_id:
         return jsonify({'error': 'Unauthorized'}), 401
    
    current_user = User.query.get(current_user_id)
    if not current_user or current_user.household_id != household_id:
        return jsonify({'error': 'Unauthorized access to household'}), 403

    users = User.query.filter_by(household_id=household_id).all()
    return jsonify([u.to_dict() for u in users])
