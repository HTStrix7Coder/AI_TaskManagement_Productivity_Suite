from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import models, schemas, crud
from database import engine
from dependencies import get_db, get_current_user  # Use shared dependencies

models.Base.metadata.create_all(bind=engine)

router = APIRouter()

@router.get("/", response_model=list[schemas.TimeSheet])
def read_timesheets(db: Session = Depends(get_db)):
    return crud.get_timesheets(db)

@router.post("/", response_model=schemas.TimeSheet)
def create_timesheet(
    timesheet: schemas.TimeSheetCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):
    return crud.create_timesheet(db, timesheet, current_user)