from pydantic import BaseModel
from datetime import datetime
from typing import Optional

# ------------------- Task Schemas -------------------

class TaskBase(BaseModel):
    title: str
    location: Optional[str] = None
    customer_name: str
    status: str
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None

class TaskCreate(TaskBase):
    pass

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    customer_name: Optional[str] = None
    location: Optional[str] = None
    status: Optional[str] = None

class TaskOut(TaskBase):
    id: int
    class Config:
        orm_mode = True

class Task(TaskBase):
    id: int
    class Config:
        orm_mode = True

class WorksheetAIRequest(BaseModel):
    task_id: int

# ------------------- TimeSheet Schemas -------------------

class TimeSheetBase(BaseModel):
    task_id: int
    start_time: datetime
    end_time: datetime
    duration: int
    notes: Optional[str] = None

class TimeSheetCreate(TimeSheetBase):
    pass

class TimeSheet(TimeSheetBase):
    id: int
    task_name: Optional[str] = None
    class Config:
        orm_mode = True

# ------------------- User Schemas (New) -------------------

class UserCreate(BaseModel):
    username: str
    email: str
    password: str
    phone_number: Optional[str] = None
    department: Optional[str] = None

class UserUpdate(BaseModel):
    email: Optional[str] = None
    phone_number: Optional[str] = None
    department: Optional[str] = None
    password: Optional[str] = None

class UserOut(BaseModel):
    id: int
    username: str
    email: str
    phone_number: Optional[str] = None
    department: Optional[str] = None

    class Config:
        orm_mode = True
