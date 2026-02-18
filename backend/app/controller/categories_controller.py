from flask import Blueprint, request, jsonify
from app import db
from app.model.entities import Category, CategoryType

categories_bp = Blueprint('categories', __name__, url_prefix='/api/categories')


@categories_bp.route('', methods=['GET'])
def get_categories():
    """List all categories
    ---
    responses:
      200:
        description: List of categories
    """
    categories = Category.query.all()
    
    result = []
    for c in categories:
        result.append({
            'id': c.id,
            'name': c.name,
            'type': c.type.value if c.type else None,
            'parent_id': c.parent_id,
            'color': c.color,
        })
    
    return jsonify(result)


@categories_bp.route('', methods=['POST'])
def create_category():
    """Create a category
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
              enum: [INCOME, EXPENSE]
            color:
              type: string
            parent_id:
              type: integer
    responses:
      201:
        description: Category created
    """
    data = request.get_json()
    
    category = Category(
        name=data['name'],
        type=CategoryType(data['type']),
        color=data.get('color'),
        parent_id=data.get('parent_id'),
    )
    
    db.session.add(category)
    db.session.commit()
    
    return jsonify({'id': category.id, 'message': 'Category created'}), 201


@categories_bp.route('/<int:category_id>', methods=['PUT'])
def update_category(category_id):
    """Update a category
    ---
    parameters:
      - name: category_id
        in: path
        type: integer
        required: true
    responses:
      200:
        description: Category updated
    """
    category = Category.query.get_or_404(category_id)
    data = request.get_json()
    
    if 'name' in data:
        category.name = data['name']
    if 'type' in data:
        category.type = CategoryType(data['type'])
    if 'color' in data:
        category.color = data['color']
    
    db.session.commit()
    return jsonify({'message': 'Category updated'})


@categories_bp.route('/<int:category_id>', methods=['DELETE'])
def delete_category(category_id):
    """Delete a category
    ---
    parameters:
      - name: category_id
        in: path
        type: integer
        required: true
    responses:
      200:
        description: Category deleted
    """
    category = Category.query.get_or_404(category_id)
    db.session.delete(category)
    db.session.commit()
    return jsonify({'message': 'Category deleted'})
