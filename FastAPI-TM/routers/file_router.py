# routers/file_router.py
from fastapi import APIRouter, UploadFile, File, HTTPException
import os
from docx import Document
from pydantic import BaseModel

router = APIRouter(tags=["files"])

# Define your local storage directory
UPLOAD_DIRECTORY = "uploaded_files"

#the uploaded file from ReactJS is saved here
@router.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    try:
        # Create the directory if it doesn't exist
        if not os.path.exists(UPLOAD_DIRECTORY):
            os.makedirs(UPLOAD_DIRECTORY)

        file_path = os.path.join(UPLOAD_DIRECTORY, file.filename) # pyright: ignore[reportArgumentType, reportCallIssue]

        with open(file_path, "wb") as buffer:
            buffer.write(await file.read())

        return {"filename": file.filename, "message": "File uploaded successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

#the file is getting read after saving in uploaded files
@router.get("/content/{filename}")
async def get_document_content(filename: str):
    file_path = os.path.join(UPLOAD_DIRECTORY, filename)

    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")

    try:
        doc = Document(file_path)
        content = "\n".join([para.text for para in doc.paragraphs])
        return {"content": content}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing file: {e}")
    
class ContentModel(BaseModel):
    content: str

@router.post("/save/{filename}")
async def save_document_content(filename: str, edited_content: ContentModel):
    file_path = os.path.join(UPLOAD_DIRECTORY, filename)

    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")

    try:
        doc = Document(file_path)
        # Remove existing content
        for para in list(doc.paragraphs):
            para.clear() # fixed variable name
        # Add new content
        doc.add_paragraph(edited_content.content)
        doc.save(file_path)
        return {"message": "Document saved successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error saving file: {e}")

@router.get("/list")
async def list_uploaded_files():
    try:
        if not os.path.exists(UPLOAD_DIRECTORY):
            return {"files": []}
        files = [f for f in os.listdir(UPLOAD_DIRECTORY) if os.path.isfile(os.path.join(UPLOAD_DIRECTORY, f))]
        return {"files": files}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
