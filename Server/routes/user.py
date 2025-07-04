from fastapi import APIRouter, Depends, HTTPException, Form
from pydantic import BaseModel
from models import User
from db import SessionLocal
from datetime import datetime, timedelta
from sqlalchemy.orm import Session

router = APIRouter()

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class UserCreate(BaseModel):
    username: str
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

@router.post('/signup')
def signup(user: UserCreate, db: Session = Depends(get_db)):
    if db.query(User).filter_by(username=user.username).first():
        raise HTTPException(status_code=400, detail='Username already exists')
    expiry = datetime.utcnow() + timedelta(days=14)
    new_user = User(username=user.username, credits=50, credits_expiry=expiry)
    new_user.set_password(user.password)
    db.add(new_user)
    db.commit()
    return {'message': 'User created', 'credits': new_user.credits, 'credits_expiry': new_user.credits_expiry}

@router.post('/login')
def login(user: UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(User).filter_by(username=user.username).first()
    if not db_user or not db_user.check_password(user.password):
        raise HTTPException(status_code=401, detail='Invalid credentials')
    return {'message': 'Login successful'}

@router.get('/credits')
def get_credits(username: str, db: Session = Depends(get_db)):
    db_user = db.query(User).filter_by(username=username).first()
    if not db_user:
        raise HTTPException(status_code=404, detail='User not found')
    return {'credits': db_user.credits}

# Credit-related endpoints temporarily removed as requested
# @router.post('/use_credit')
# def use_credit(username: str = Form(...), feature: str = Form(...), db: Session = Depends(get_db)):
#     ...
#
# @router.post('/add_credits')
# def add_credits(username: str, amount: int, db: Session = Depends(get_db)):
#     ...
