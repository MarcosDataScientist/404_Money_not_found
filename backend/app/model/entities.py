from app import db
from datetime import datetime
import enum

# ==========================================
# Enums
# ==========================================

class AccountType(enum.Enum):
    CHECKING = "CHECKING"
    INVESTMENT = "INVESTMENT"
    CREDIT_CARD = "CREDIT_CARD"
    CASH = "CASH"

class CategoryType(enum.Enum):
    INCOME = "INCOME"
    EXPENSE = "EXPENSE"

class InvoiceStatus(enum.Enum):
    OPEN = "OPEN"
    CLOSED = "CLOSED"
    PAID = "PAID"

class TransactionType(enum.Enum):
    INCOME = "INCOME"
    EXPENSE = "EXPENSE"
    TRANSFER = "TRANSFER"

class AssetType(enum.Enum):
    STOCK = "STOCK"
    FII = "FII"
    FIXED = "FIXED"

class AssetEventType(enum.Enum):
    BUY = "BUY"
    SELL = "SELL"
    DIVIDEND = "DIVIDEND"

# ==========================================
# Association Tables
# ==========================================

transaction_tags = db.Table('transaction_tags',
    db.Column('transaction_id', db.Integer, db.ForeignKey('transactions.id'), primary_key=True),
    db.Column('tag_id', db.Integer, db.ForeignKey('tags.id'), primary_key=True)
)

# ==========================================
# 1. AUTH & TENANCY
# ==========================================

class Household(db.Model):
    __tablename__ = 'households'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    users = db.relationship('User', backref='household', lazy=True)
    accounts = db.relationship('Account', backref='household', lazy=True)
    goals = db.relationship('Goal', backref='household', lazy=True)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class User(db.Model):
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True)
    household_id = db.Column(db.Integer, db.ForeignKey('households.id'), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    username = db.Column(db.String(64), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    accounts = db.relationship('Account', backref='user', foreign_keys='Account.user_id', lazy=True)
    recurring_transactions = db.relationship('RecurringTransaction', backref='user', lazy=True)

    def to_dict(self):
        return {
            'id': self.id,
            'household_id': self.household_id,
            'name': self.name,
            'username': self.username,
            'email': self.email,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

# ==========================================
# 2. FINANCIAL ENTITIES
# ==========================================

class Account(db.Model):
    __tablename__ = 'accounts'

    id = db.Column(db.Integer, primary_key=True)
    household_id = db.Column(db.Integer, db.ForeignKey('households.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)  # owner within household, nullable for shared accounts
    name = db.Column(db.String(64), nullable=False)
    type = db.Column(db.Enum(AccountType), nullable=False)
    initial_balance = db.Column(db.Numeric(10, 2), default=0.00)
    current_balance = db.Column(db.Numeric(10, 2), default=0.00)
    
    # Credit Card Specifics
    closing_day = db.Column(db.Integer)
    due_day = db.Column(db.Integer)
    limit = db.Column(db.Numeric(10, 2))

    invoices = db.relationship('CreditCardInvoice', backref='account', lazy=True)
    transactions = db.relationship('Transaction', backref='account', lazy=True)
    assets = db.relationship('Asset', backref='account', lazy=True)

class Category(db.Model):
    __tablename__ = 'categories'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(64), nullable=False)
    type = db.Column(db.Enum(CategoryType), nullable=False)
    parent_id = db.Column(db.Integer, db.ForeignKey('categories.id'))
    color = db.Column(db.String(7))

    parent = db.relationship('Category', remote_side=[id], backref='subcategories')
    transactions = db.relationship('Transaction', backref='category', lazy=True)
    recurring_transactions = db.relationship('RecurringTransaction', backref='category', lazy=True)

class Tag(db.Model):
    __tablename__ = 'tags'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(32), unique=True, nullable=False)
    color = db.Column(db.String(7))

# ==========================================
# 3. CREDIT CARD MANAGEMENT
# ==========================================

class CreditCardInvoice(db.Model):
    __tablename__ = 'credit_card_invoices'

    id = db.Column(db.Integer, primary_key=True)
    account_id = db.Column(db.Integer, db.ForeignKey('accounts.id'), nullable=False)
    month = db.Column(db.Integer, nullable=False)
    year = db.Column(db.Integer, nullable=False)
    status = db.Column(db.Enum(InvoiceStatus), default=InvoiceStatus.OPEN)
    total_amount = db.Column(db.Numeric(10, 2), default=0.00)

    __table_args__ = (db.UniqueConstraint('account_id', 'month', 'year', name='_account_month_year_uc'),)
    
    transactions = db.relationship('Transaction', backref='invoice', lazy=True)

# ==========================================
# 4. TRANSACTIONS
# ==========================================

class Transaction(db.Model):
    __tablename__ = 'transactions'

    id = db.Column(db.Integer, primary_key=True)
    account_id = db.Column(db.Integer, db.ForeignKey('accounts.id'), nullable=False)
    category_id = db.Column(db.Integer, db.ForeignKey('categories.id'))
    invoice_id = db.Column(db.Integer, db.ForeignKey('credit_card_invoices.id'))
    
    description = db.Column(db.String(200))
    amount = db.Column(db.Numeric(10, 2), nullable=False)
    date = db.Column(db.DateTime, default=datetime.utcnow)
    type = db.Column(db.Enum(TransactionType), nullable=False)

    tags = db.relationship('Tag', secondary=transaction_tags, lazy='subquery',
        backref=db.backref('transactions', lazy=True))

# ==========================================
# 5. CASH FLOW & PLANNING
# ==========================================

class RecurringTransaction(db.Model):
    __tablename__ = 'recurring_transactions'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    category_id = db.Column(db.Integer, db.ForeignKey('categories.id'))
    name = db.Column(db.String(100))
    amount = db.Column(db.Numeric(10, 2), nullable=False)
    type = db.Column(db.Enum(TransactionType), nullable=False)
    due_at_month = db.Column(db.Integer, nullable=False)
    active = db.Column(db.Boolean, default=True)

class Goal(db.Model):
    __tablename__ = 'goals'

    id = db.Column(db.Integer, primary_key=True)
    household_id = db.Column(db.Integer, db.ForeignKey('households.id'), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    target_amount = db.Column(db.Numeric(10, 2), nullable=False)
    current_amount = db.Column(db.Numeric(10, 2), default=0.00)
    deadline = db.Column(db.Date)

# ==========================================
# 6. INVESTMENT MODULE
# ==========================================

class Asset(db.Model):
    __tablename__ = 'assets'

    id = db.Column(db.Integer, primary_key=True)
    account_id = db.Column(db.Integer, db.ForeignKey('accounts.id'), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    ticker = db.Column(db.String(20))
    type = db.Column(db.Enum(AssetType))
    interest_rate = db.Column(db.String(50))
    
    current_quantity = db.Column(db.Numeric(12, 6), default=0)
    average_price = db.Column(db.Numeric(10, 2), default=0)

    events = db.relationship('AssetEvent', backref='asset', lazy=True)

class AssetEvent(db.Model):
    __tablename__ = 'asset_events'

    id = db.Column(db.Integer, primary_key=True)
    asset_id = db.Column(db.Integer, db.ForeignKey('assets.id'), nullable=False)
    type = db.Column(db.Enum(AssetEventType), nullable=False)
    date = db.Column(db.DateTime, default=datetime.utcnow)
    
    quantity = db.Column(db.Numeric(12, 6))
    price = db.Column(db.Numeric(10, 2))

# ==========================================
# 7. GROCERY BILLS
# ==========================================

class GroceryBill(db.Model):
    __tablename__ = 'grocery_bills'

    id = db.Column(db.Integer, primary_key=True)
    transaction_id = db.Column(db.Integer, db.ForeignKey('transactions.id'), nullable=True)
    store_name = db.Column(db.String(100))
    date = db.Column(db.DateTime, default=datetime.utcnow)
    total_amount = db.Column(db.Numeric(10, 2), nullable=False)

    transaction = db.relationship('Transaction', backref=db.backref('grocery_bill', uselist=False))
    items = db.relationship('GroceryItem', backref='grocery_bill', lazy=True, cascade='all, delete-orphan')

class GroceryItem(db.Model):
    __tablename__ = 'grocery_items'

    id = db.Column(db.Integer, primary_key=True)
    grocery_bill_id = db.Column(db.Integer, db.ForeignKey('grocery_bills.id'), nullable=False)
    name = db.Column(db.String(200), nullable=False)
    quantity = db.Column(db.Numeric(10, 3), default=1)
    unit_price = db.Column(db.Numeric(10, 2), nullable=False)
    total_price = db.Column(db.Numeric(10, 2), nullable=False)
    category = db.Column(db.String(50))
