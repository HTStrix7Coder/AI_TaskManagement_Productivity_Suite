from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from dependencies import get_current_user
import models, schemas, crud
from database import SessionLocal, engine
from utils.email_utils import send_email

models.Base.metadata.create_all(bind=engine)

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# GET all tasks
@router.get("/", response_model=list[schemas.Task])
def read_tasks(status: str = None, db: Session = Depends(get_db)): # type: ignore
    if status:
        return crud.get_tasks_by_status(db, status)
    return crud.get_tasks(db)

# GET single task by ID (for React "Edit Task" page)
@router.get("/{task_id}/", response_model=schemas.Task)
def read_task(task_id: int, db: Session = Depends(get_db)):
    task = crud.get_task(db, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task

# ✅ POST create new task — now async for WebSocket notification
@router.post("/", response_model=schemas.Task)
async def create_task(
    task: schemas.TaskCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    return await crud.create_task(db, task, user_id=current_user.id) # type: ignore

# PUT update existing task
@router.put("/{task_id}/", response_model=schemas.Task)
def update_task(task_id: int, task_update: schemas.TaskUpdate, db: Session = Depends(get_db)):
    task = crud.update_task(db, task_id, task_update)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task

# DELETE task by ID
@router.delete("/{task_id}/", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(task_id: int, db: Session = Depends(get_db)):
    deleted = crud.delete_task(db, task_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Task not found")

# PATCH update task partially
@router.patch("/{task_id}/")
def update_task_partial(task_id: int, task_update: schemas.TaskUpdate, db: Session = Depends(get_db)):
    db_task = crud.get_task(db, task_id)
    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")
    updated_task = crud.update_task_partial(db, db_task, task_update)
    return updated_task

# ✅ POST complete task — now async for WebSocket notification
@router.post("/{task_id}/complete", tags=["Tasks"])
async def complete_task(task_id: int, db: Session = Depends(get_db)):
    print("✅ /tasks/{task_id}/complete endpoint hit.")

    task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    user = db.query(models.User).filter(models.User.id == task.user_id).first()
    if user and user.email: # type: ignore
        send_email(
            to_email=user.email, # type: ignore
            subject="Task Completed",
            body=f"Hi {user.username}, your task '{task.title}' is marked as completed. Task Location is '{task.location}'"
        )
        print("✅ Email sent.")

    # ✅ WebSocket broadcast
    await crud.complete_task(db, task_id)

    return {"message": "Task completed and email sent!"}
