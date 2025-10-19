from sqlalchemy.orm import Session
import models, schemas
from dependencies import get_password_hash
from websockets_manager import send_notification  # <-- Make sure path is correct

# TASK CRUD

def get_tasks(db: Session):
    return db.query(models.Task).all()

def get_task(db: Session, task_id: int):
    return db.query(models.Task).filter(models.Task.id == task_id).first()

def get_tasks_by_status(db: Session, status: str):
    return db.query(models.Task).filter(models.Task.status == status).all()

async def create_task(db: Session, task: schemas.TaskCreate, user_id: int):
    db_task = models.Task(**task.dict(), user_id=user_id)
    db.add(db_task)
    db.commit()
    db.refresh(db_task)

    # Send WebSocket notification
    await send_notification(user_id, f"🆕 Task '{db_task.title}' created!")

    return db_task

def update_task(db: Session, task_id: int, task_data: schemas.TaskUpdate):
    task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if task:
        for key, value in task_data.dict().items():
            setattr(task, key, value)

        db.commit()
        db.refresh(task)
    return task

async def complete_task(db: Session, task_id: int):
    task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if task:
        task.status = "completed" # type: ignore
        db.commit()
        db.refresh(task)

        # Send WebSocket notification
        await send_notification(task.user_id, f"✅ Task '{task.title}' completed!") # type: ignore

    return task

def update_task_partial(db, db_task, task_update):
    update_data = task_update.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_task, key, value)
    db.commit()
    db.refresh(db_task)
    return db_task

def delete_task(db: Session, task_id: int):
    task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not task:
        return False
    db.delete(task)
    db.commit()
    return True

# TIMESHEET CRUD

def get_timesheets(db: Session):
    timesheets = db.query(models.TaskTimesheet).all()
    result = []
    for ts in timesheets:
        # Attach task_name from related Task
        task_name = ts.task.title if ts.task else None
        ts_dict = ts.__dict__.copy()
        ts_dict['task_name'] = task_name
        result.append(ts_dict)
    return result

def create_timesheet(db: Session, timesheet: schemas.TimeSheetCreate, current_user):
    user_id = current_user.id
    if user_id is None:
        raise Exception("User ID missing in current_user")

    db_timesheet = models.TaskTimesheet(
        task_id=timesheet.task_id,
        user_id=user_id,
        start_time=timesheet.start_time,
        end_time=timesheet.end_time,
        duration=timesheet.duration,
        notes=timesheet.notes
    )
    db.add(db_timesheet)
    db.commit()
    db.refresh(db_timesheet)
    return db_timesheet

# USER CRUD

def create_user(db: Session, user: schemas.UserCreate):
    hashed_password = get_password_hash(user.password)
    db_user = models.User(
        username=user.username,
        email=user.email,
        hashed_password=hashed_password,
        phone_number=user.phone_number,   # 🆕 Added
        department=user.department    # 🆕 Added
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def get_user_by_username(db: Session, username: str):
    return db.query(models.User).filter(models.User.username == username).first()

def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()

# Notifications CRUD
def create_notification(db: Session, message: str, user_id: int = None): # type: ignore
    notification = models.Notification(message=message, user_id=user_id)
    db.add(notification)
    db.commit()
    db.refresh(notification)
    return notification

def get_user_notifications(db: Session, user_id: int):
    return db.query(models.Notification).filter(models.Notification.user_id == user_id).order_by(models.Notification.created_at.desc()).all()

def mark_notification_read(db: Session, notification_id: int):
    notification = db.query(models.Notification).get(notification_id)
    if notification:
        notification.is_read = True
        db.commit()
