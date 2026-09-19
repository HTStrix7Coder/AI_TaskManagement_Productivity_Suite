from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
import models
from database import get_db
import os
import requests

router = APIRouter()

class WorksheetAIRequest(BaseModel):
    task_id: int

@router.post("/generate-worksheet-summary/")
def generate_worksheet_summary(data: WorksheetAIRequest, db: Session = Depends(get_db)):
    # Fetch Task from DB
    task = db.query(models.Task).filter(models.Task.id == data.task_id).first()

    if not task:
        raise HTTPException(status_code=404, detail="Task not found.")

    prompt = f"""
Task Details:
- Title: {task.title}
- Location: {task.location or 'N/A'}
- Customer: {task.customer_name or 'N/A'}

Write a professional worksheet summary for this task. Also the summary should be less than 2 lines.
Note [important]: Don't Give Heading Just Content
""".strip()

    lm_payload = {
        "model": "google/gemma-3-12b",
        "messages": [
            {"role": "system", "content": "You are a helpful assistant that writes field service summaries."},
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.7,
        "max_tokens": 300
    }

    ai_url = os.getenv("LM_STUDIO_URL", "http://localhost:1234/v1/chat/completions")
    try:
        response = requests.post(ai_url, json=lm_payload)
        response.raise_for_status()
        result = response.json()
        summary = result["choices"][0]["message"]["content"]
        return {"summary": summary.strip()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error connecting to LM Studio: {str(e)}")
