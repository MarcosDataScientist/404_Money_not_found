from flask import Blueprint, request, jsonify
from app import db
from app.model.entities import GroceryBill, GroceryItem
from datetime import datetime

grocery_bills_bp = Blueprint('grocery_bills', __name__, url_prefix='/api/grocery-bills')


@grocery_bills_bp.route('', methods=['GET'])
def get_grocery_bills():
    """List all grocery bills
    ---
    responses:
      200:
        description: List of grocery bills with items
    """
    bills = GroceryBill.query.order_by(GroceryBill.date.desc()).all()
    
    result = []
    for b in bills:
        result.append({
            'id': b.id,
            'transaction_id': b.transaction_id,
            'store_name': b.store_name,
            'date': b.date.isoformat() if b.date else None,
            'total_amount': float(b.total_amount),
            'items': [{
                'id': item.id,
                'name': item.name,
                'quantity': float(item.quantity) if item.quantity else 1,
                'unit_price': float(item.unit_price),
                'total_price': float(item.total_price),
                'category': item.category,
            } for item in b.items],
        })
    
    return jsonify(result)


@grocery_bills_bp.route('/<int:bill_id>', methods=['GET'])
def get_grocery_bill(bill_id):
    """Get a single grocery bill with items
    ---
    parameters:
      - name: bill_id
        in: path
        type: integer
        required: true
    responses:
      200:
        description: Grocery bill with items
    """
    bill = GroceryBill.query.get_or_404(bill_id)
    
    return jsonify({
        'id': bill.id,
        'transaction_id': bill.transaction_id,
        'store_name': bill.store_name,
        'date': bill.date.isoformat() if bill.date else None,
        'total_amount': float(bill.total_amount),
        'items': [{
            'id': item.id,
            'name': item.name,
            'quantity': float(item.quantity) if item.quantity else 1,
            'unit_price': float(item.unit_price),
            'total_price': float(item.total_price),
            'category': item.category,
        } for item in bill.items],
    })


@grocery_bills_bp.route('', methods=['POST'])
def create_grocery_bill():
    """Create a grocery bill with items
    ---
    parameters:
      - name: body
        in: body
        required: true
        schema:
          type: object
          properties:
            store_name:
              type: string
            date:
              type: string
              format: date
            total_amount:
              type: number
            transaction_id:
              type: integer
            items:
              type: array
              items:
                type: object
                properties:
                  name:
                    type: string
                  quantity:
                    type: number
                  unit_price:
                    type: number
                  total_price:
                    type: number
                  category:
                    type: string
    responses:
      201:
        description: Grocery bill created
    """
    data = request.get_json()
    
    bill = GroceryBill(
        store_name=data.get('store_name'),
        date=datetime.fromisoformat(data['date']) if data.get('date') else datetime.utcnow(),
        total_amount=data['total_amount'],
        transaction_id=data.get('transaction_id'),
    )
    
    db.session.add(bill)
    db.session.flush()  # get the bill ID
    
    for item_data in data.get('items', []):
        item = GroceryItem(
            grocery_bill_id=bill.id,
            name=item_data['name'],
            quantity=item_data.get('quantity', 1),
            unit_price=item_data['unit_price'],
            total_price=item_data.get('total_price', item_data['unit_price'] * item_data.get('quantity', 1)),
            category=item_data.get('category'),
        )
        db.session.add(item)
    
    db.session.commit()
    
    return jsonify({'id': bill.id, 'message': 'Grocery bill created'}), 201


@grocery_bills_bp.route('/<int:bill_id>', methods=['DELETE'])
def delete_grocery_bill(bill_id):
    """Delete a grocery bill (cascades to items)
    ---
    parameters:
      - name: bill_id
        in: path
        type: integer
        required: true
    responses:
      200:
        description: Grocery bill deleted
    """
    bill = GroceryBill.query.get_or_404(bill_id)
    db.session.delete(bill)
    db.session.commit()
    return jsonify({'message': 'Grocery bill deleted'})
