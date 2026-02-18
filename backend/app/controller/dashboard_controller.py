from flask import Blueprint, request, jsonify
from app import db
from app.model.entities import Account, Transaction, TransactionType
from sqlalchemy import func, extract
from datetime import datetime, timedelta

dashboard_bp = Blueprint('dashboard', __name__, url_prefix='/api/dashboard')


@dashboard_bp.route('/summary', methods=['GET'])
def get_summary():
    """Get dashboard summary: total balance, monthly income/expenses, savings rate
    ---
    parameters:
      - name: household_id
        in: query
        type: integer
    responses:
      200:
        description: Dashboard summary data
    """
    household_id = request.args.get('household_id', 1, type=int)
    
    # Total balance across all accounts
    total_balance = db.session.query(
        func.coalesce(func.sum(Account.current_balance), 0)
    ).filter_by(household_id=household_id).scalar()
    
    # Current month income and expenses
    now = datetime.utcnow()
    current_month = now.month
    current_year = now.year
    
    monthly_income = db.session.query(
        func.coalesce(func.sum(Transaction.amount), 0)
    ).join(Account).filter(
        Account.household_id == household_id,
        Transaction.type == TransactionType.INCOME,
        extract('month', Transaction.date) == current_month,
        extract('year', Transaction.date) == current_year,
    ).scalar()
    
    monthly_expenses = db.session.query(
        func.coalesce(func.sum(Transaction.amount), 0)
    ).join(Account).filter(
        Account.household_id == household_id,
        Transaction.type == TransactionType.EXPENSE,
        extract('month', Transaction.date) == current_month,
        extract('year', Transaction.date) == current_year,
    ).scalar()
    
    savings_rate = 0
    if float(monthly_income) > 0:
        savings_rate = round(((float(monthly_income) - float(monthly_expenses)) / float(monthly_income)) * 100)
    
    return jsonify({
        'total_balance': float(total_balance),
        'monthly_income': float(monthly_income),
        'monthly_expenses': float(monthly_expenses),
        'savings_rate': savings_rate,
    })


@dashboard_bp.route('/monthly-data', methods=['GET'])
def get_monthly_data():
    """Get monthly income vs expenses for the last 6 months
    ---
    parameters:
      - name: household_id
        in: query
        type: integer
    responses:
      200:
        description: Monthly chart data
    """
    household_id = request.args.get('household_id', 1, type=int)
    
    now = datetime.utcnow()
    months = []
    
    for i in range(5, -1, -1):
        month = now.month - i
        year = now.year
        if month <= 0:
            month += 12
            year -= 1
        
        income = db.session.query(
            func.coalesce(func.sum(Transaction.amount), 0)
        ).join(Account).filter(
            Account.household_id == household_id,
            Transaction.type == TransactionType.INCOME,
            extract('month', Transaction.date) == month,
            extract('year', Transaction.date) == year,
        ).scalar()
        
        expenses = db.session.query(
            func.coalesce(func.sum(Transaction.amount), 0)
        ).join(Account).filter(
            Account.household_id == household_id,
            Transaction.type == TransactionType.EXPENSE,
            extract('month', Transaction.date) == month,
            extract('year', Transaction.date) == year,
        ).scalar()
        
        month_name = datetime(year, month, 1).strftime('%b')
        
        months.append({
            'month': month_name,
            'income': float(income),
            'expenses': float(expenses),
        })
    
    return jsonify(months)


@dashboard_bp.route('/daily-data', methods=['GET'])
def get_daily_data():
    """Get daily income vs expenses for the last 7 days
    ---
    parameters:
      - name: household_id
        in: query
        type: integer
    responses:
      200:
        description: Daily chart data
    """
    household_id = request.args.get('household_id', 1, type=int)
    
    today = datetime.utcnow().date()
    days = []
    
    for i in range(6, -1, -1):
        target_date = today - timedelta(days=i)
        
        # Query for entire day range to be safe or just cast date
        # SQLite 'date' function works for YYYY-MM-DD
        income = db.session.query(
            func.coalesce(func.sum(Transaction.amount), 0)
        ).join(Account).filter(
            Account.household_id == household_id,
            Transaction.type == TransactionType.INCOME,
            func.date(Transaction.date) == target_date
        ).scalar()
        
        expenses = db.session.query(
            func.coalesce(func.sum(Transaction.amount), 0)
        ).join(Account).filter(
            Account.household_id == household_id,
            Transaction.type == TransactionType.EXPENSE,
            func.date(Transaction.date) == target_date
        ).scalar()
        
        day_name = target_date.strftime('%a')
        
        days.append({
            'day': day_name,
            'income': float(income),
            'expenses': float(expenses),
        })
    
    return jsonify(days)
