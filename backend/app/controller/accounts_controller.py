from flask import Blueprint, request, jsonify
from app import db
from app.model.entities import Account, AccountType

accounts_bp = Blueprint('accounts', __name__, url_prefix='/api/accounts')


@accounts_bp.route('', methods=['GET'])
def get_accounts():
    """List all accounts
    ---
    responses:
      200:
        description: List of accounts
    """
    household_id = request.args.get('household_id', 1, type=int)
    accounts = Account.query.filter_by(household_id=household_id).all()
    
    result = []
    for a in accounts:
        result.append({
            'id': a.id,
            'name': a.name,
            'type': a.type.value if a.type else None,
            'initial_balance': float(a.initial_balance) if a.initial_balance else 0,
            'current_balance': float(a.current_balance) if a.current_balance else 0,
            'closing_day': a.closing_day,
            'due_day': a.due_day,
            'limit': float(a.limit) if a.limit else None,
            'user_id': a.user_id,
            'user_name': a.user.name if a.user else None,
            'household_id': a.household_id,
        })
    
    return jsonify(result)


@accounts_bp.route('/<int:account_id>', methods=['GET'])
def get_account(account_id):
    """Get single account
    ---
    parameters:
      - name: account_id
        in: path
        type: integer
        required: true
    responses:
      200:
        description: Account details
    """
    account = Account.query.get_or_404(account_id)
    return jsonify({
        'id': account.id,
        'name': account.name,
        'type': account.type.value if account.type else None,
        'initial_balance': float(account.initial_balance) if account.initial_balance else 0,
        'current_balance': float(account.current_balance) if account.current_balance else 0,
        'closing_day': account.closing_day,
        'due_day': account.due_day,
        'limit': float(account.limit) if account.limit else None,
        'user_id': account.user_id,
        'user_name': account.user.name if account.user else None,
        'household_id': account.household_id,
    })


@accounts_bp.route('', methods=['POST'])
def create_account():
    """Create a new account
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
            type:
              type: string
              enum: [CHECKING, INVESTMENT, CREDIT_CARD, CASH]
            initial_balance:
              type: number
            closing_day:
              type: integer
            due_day:
              type: integer
            limit:
              type: number
    responses:
      201:
        description: Account created
    """
    data = request.get_json()
    
    account = Account(
        household_id=data.get('household_id', 1),
        user_id=data.get('user_id'),
        name=data['name'],
        type=AccountType(data['type']),
        initial_balance=data.get('initial_balance', 0),
        current_balance=data.get('initial_balance', 0),
        closing_day=data.get('closing_day'),
        due_day=data.get('due_day'),
        limit=data.get('limit'),
    )
    
    db.session.add(account)
    db.session.commit()
    
    return jsonify({'id': account.id, 'message': 'Account created'}), 201


@accounts_bp.route('/<int:account_id>', methods=['PUT'])
def update_account(account_id):
    """Update an account
    ---
    parameters:
      - name: account_id
        in: path
        type: integer
        required: true
    responses:
      200:
        description: Account updated
    """
    account = Account.query.get_or_404(account_id)
    data = request.get_json()
    
    if 'name' in data:
        account.name = data['name']
    if 'type' in data:
        account.type = AccountType(data['type'])
    if 'current_balance' in data:
        account.current_balance = data['current_balance']
    if 'closing_day' in data:
        account.closing_day = data['closing_day']
    if 'due_day' in data:
        account.due_day = data['due_day']
    if 'limit' in data:
        account.limit = data['limit']
    
    db.session.commit()
    return jsonify({'message': 'Account updated'})


@accounts_bp.route('/<int:account_id>', methods=['DELETE'])
def delete_account(account_id):
    """Delete an account
    ---
    parameters:
      - name: account_id
        in: path
        type: integer
        required: true
    responses:
      200:
        description: Account deleted
    """
    account = Account.query.get_or_404(account_id)
    db.session.delete(account)
    db.session.commit()
    return jsonify({'message': 'Account deleted'})
