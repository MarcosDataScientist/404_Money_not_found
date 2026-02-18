from flask import Blueprint, request, jsonify
from app import db
from app.model.entities import Transaction, TransactionType, Category, Account
from datetime import datetime

transactions_bp = Blueprint('transactions', __name__, url_prefix='/api/transactions')


@transactions_bp.route('', methods=['GET'])
def get_transactions():
    """List transactions with optional filters
    ---
    parameters:
      - name: account_id
        in: query
        type: integer
      - name: type
        in: query
        type: string
        enum: [INCOME, EXPENSE, TRANSFER]
      - name: category_id
        in: query
        type: integer
      - name: limit
        in: query
        type: integer
    responses:
      200:
        description: List of transactions
    """
    query = Transaction.query

    account_id = request.args.get('account_id', type=int)
    if account_id:
        query = query.filter_by(account_id=account_id)

    tx_type = request.args.get('type')
    if tx_type:
        query = query.filter_by(type=TransactionType(tx_type))

    category_id = request.args.get('category_id', type=int)
    if category_id:
        query = query.filter_by(category_id=category_id)

    query = query.order_by(Transaction.date.desc())

    limit = request.args.get('limit', type=int)
    if limit:
        query = query.limit(limit)

    transactions = query.all()

    result = []
    for t in transactions:
        category_name = None
        if t.category:
            category_name = t.category.name

        result.append({
            'id': t.id,
            'account_id': t.account_id,
            'category_id': t.category_id,
            'category_name': category_name,
            'invoice_id': t.invoice_id,
            'description': t.description,
            'amount': float(t.amount),
            'date': t.date.isoformat() if t.date else None,
            'type': t.type.value if t.type else None,
        })

    return jsonify(result)


@transactions_bp.route('', methods=['POST'])
def create_transaction():
    """Create a new transaction
    ---
    parameters:
      - name: body
        in: body
        required: true
        schema:
          type: object
          properties:
            account_id:
              type: integer
            category_id:
              type: integer
            description:
              type: string
            amount:
              type: number
            type:
              type: string
              enum: [INCOME, EXPENSE, TRANSFER]
            date:
              type: string
              format: date
    responses:
      201:
        description: Transaction created
    """
    data = request.get_json()

    account = Account.query.get(data['account_id'])
    if not account:
        return jsonify({'message': 'Account not found'}), 404

    transaction = Transaction(
        account_id=account.id,
        category_id=data.get('category_id'),
        invoice_id=data.get('invoice_id'),
        description=data.get('description'),
        amount=data['amount'],
        type=TransactionType(data['type']),
        date=datetime.fromisoformat(data['date']) if data.get('date') else datetime.utcnow(),
    )

    db.session.add(transaction)

    # Update account balance
    if transaction.type == TransactionType.INCOME:
        account.current_balance = float(account.current_balance or 0) + float(transaction.amount)
    elif transaction.type == TransactionType.EXPENSE:
        account.current_balance = float(account.current_balance or 0) - float(transaction.amount)

    db.session.commit()

    return jsonify({'id': transaction.id, 'message': 'Transaction created'}), 201


@transactions_bp.route('/<int:transaction_id>', methods=['PUT'])
def update_transaction(transaction_id):
    """Update a transaction
    ---
    parameters:
      - name: transaction_id
        in: path
        type: integer
        required: true
    responses:
      200:
        description: Transaction updated
    """
    transaction = Transaction.query.get_or_404(transaction_id)
    data = request.get_json()

    if 'description' in data:
        transaction.description = data['description']
    if 'amount' in data:
        transaction.amount = data['amount']
    if 'category_id' in data:
        transaction.category_id = data['category_id']
    if 'date' in data:
        transaction.date = datetime.fromisoformat(data['date'])
    if 'type' in data:
        transaction.type = TransactionType(data['type'])

    db.session.commit()
    return jsonify({'message': 'Transaction updated'})


@transactions_bp.route('/<int:transaction_id>', methods=['DELETE'])
def delete_transaction(transaction_id):
    """Delete a transaction
    ---
    parameters:
      - name: transaction_id
        in: path
        type: integer
        required: true
    responses:
      200:
        description: Transaction deleted
    """
    transaction = Transaction.query.get_or_404(transaction_id)
    db.session.delete(transaction)
    db.session.commit()
    return jsonify({'message': 'Transaction deleted'})
