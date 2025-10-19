from sqlalchemy import Boolean, Column, Integer, String, ForeignKey, DateTime, Text
from sqlalchemy.orm import relationship
from database import Base  # IMPORTANT: Import Base from database.py (do NOT redefine)
from datetime import datetime

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    phone_number = Column(String(15), nullable=True)
    department = Column(String(50), nullable=True)     

class Task(Base):
    
    __tablename__ = 'task'
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    customer_name = Column(String(255), nullable=False)
    location = Column(String(255), nullable=True)
    status = Column(String(20), nullable=False)
    start_time = Column(DateTime, nullable=True)
    end_time = Column(DateTime, nullable=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False)
    timesheets = relationship("TaskTimesheet", back_populates="task", cascade="all, delete-orphan")

class TaskTimesheet(Base):

    __tablename__ = 'timesheet'
    id = Column(Integer, primary_key=True, index=True)
    task_id = Column(Integer, ForeignKey('task.id', ondelete="CASCADE"))
    user_id = Column(Integer, nullable=False)  # You can adjust user handling later
    start_time = Column(DateTime, nullable=False)
    end_time = Column(DateTime, nullable=False)
    duration = Column(Integer, nullable=False)
    notes = Column(Text, nullable=True)

    task = relationship("Task", back_populates="timesheets")

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)  # if user-based
    message = Column(String(50), nullable=False)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)