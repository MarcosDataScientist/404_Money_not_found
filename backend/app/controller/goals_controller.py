from flask import Blueprint, request, jsonify
from app import db
from app.model.entities import Goal
from datetime import datetime

goals_bp = Blueprint('goals', __name__, url_prefix='/api/goals')


@goals_bp.route('', methods=['GET'])
def get_goals():
    """List all goals for a household
    ---
    parameters:
      - name: household_id
        in: query
        type: integer
    responses:
      200:
        description: List of goals
    """
    household_id = request.args.get('household_id', 1, type=int)
    goals = Goal.query.filter_by(household_id=household_id).all()
    
    result = []
    for g in goals:
        result.append({
            'id': g.id,
            'household_id': g.household_id,
            'name': g.name,
            'target_amount': float(g.target_amount),
            'current_amount': float(g.current_amount) if g.current_amount else 0,
            'deadline': g.deadline.isoformat() if g.deadline else None,
        })
    
    return jsonify(result)


@goals_bp.route('', methods=['POST'])
def create_goal():
    """Create a new goal
    ---
    parameters:
      - name: body
        in: body
        required: true
        schema:
          type: object
          properties:
            name:
              type: string
            target_amount:
              type: number
            deadline:
              type: string
              format: date
    responses:
      201:
        description: Goal created
    """
    data = request.get_json()
    
    goal = Goal(
        household_id=data.get('household_id', 1),
        name=data['name'],
        target_amount=data['target_amount'],
        current_amount=data.get('current_amount', 0),
        deadline=datetime.fromisoformat(data['deadline']).date() if data.get('deadline') else None,
    )
    
    db.session.add(goal)
    db.session.commit()
    
    return jsonify({'id': goal.id, 'message': 'Goal created'}), 201


@goals_bp.route('/<int:goal_id>', methods=['PUT'])
def update_goal(goal_id):
    """Update a goal
    ---
    parameters:
      - name: goal_id
        in: path
        type: integer
        required: true
    responses:
      200:
        description: Goal updated
    """
    goal = Goal.query.get_or_404(goal_id)
    data = request.get_json()
    
    if 'name' in data:
        goal.name = data['name']
    if 'target_amount' in data:
        goal.target_amount = data['target_amount']
    if 'current_amount' in data:
        goal.current_amount = data['current_amount']
    if 'deadline' in data:
        goal.deadline = datetime.fromisoformat(data['deadline']).date() if data['deadline'] else None
    
    db.session.commit()
    return jsonify({'message': 'Goal updated'})


@goals_bp.route('/<int:goal_id>', methods=['DELETE'])
def delete_goal(goal_id):
    """Delete a goal
    ---
    parameters:
      - name: goal_id
        in: path
        type: integer
        required: true
    responses:
      200:
        description: Goal deleted
    """
    goal = Goal.query.get_or_404(goal_id)
    db.session.delete(goal)
    db.session.commit()
    return jsonify({'message': 'Goal deleted'})
