from fastapi import WebSocket, FastAPI, Depends, HTTPException, status, WebSocketDisconnect
from websockets_manager import connect_user, disconnect_user #type:ignore
from fastapi.security import OAuth2PasswordRequestForm
from routers import tasks, timesheet,ai, file_router # Added file_router
from fastapi.middleware.cors import CORSMiddleware
from dependencies import get_db, authenticate_user # Updated imports
from sqlalchemy.orm import Session
import schemas, crud
import models
import dependencies
from dependencies import get_db, get_password_hash,get_user_id_from_token

app = FastAPI(
    title="Task Management API",
    description="Backend for Task & Timesheet App",
    version="1.0.0"
)

# CORS setup
origins = [
    "http://localhost:5173",
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(tasks.router, prefix="/api/tasks", tags=["Tasks"])
app.include_router(timesheet.router, prefix="/api/timesheet", tags=["TimeSheets"])
app.include_router(ai.router, prefix="/api/ai", tags=["AI"])
app.include_router(file_router.router, prefix="/api/files", tags=["Documents"]) # Added this line

@app.post("/token")
async def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(status_code=401, detail="Incorrect username or password")
    
    # Placeholder: Return username as "access_token" (replace later with real JWT if needed)
    return {"access_token": user.username, "token_type": "bearer"}

@app.get("/")
def read_root():
    return {"msg": "FastAPI Task Management Backend is running!"}

#USERS
# User management routes
@app.post("/users/", response_model=schemas.UserOut, tags=["Users"])
def create_user(user_in: schemas.UserCreate, db: Session = Depends(get_db)):
    # Check if username or email already exists
    if db.query(models.User).filter(models.User.username == user_in.username).first():
        raise HTTPException(status_code=400, detail="Username already registered")
    if db.query(models.User).filter(models.User.email == user_in.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed_password = get_password_hash(user_in.password)
    db_user = models.User(
        username=user_in.username,
        email=user_in.email,
        hashed_password=hashed_password,
        phone_number=user_in.phone_number,
        department=user_in.department
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@app.get("/users/me", response_model=schemas.UserOut, tags=["Users"])
def read_users_me(current_user: models.User = Depends(dependencies.get_current_user)):
    return current_user

@app.put("/users/me", response_model=schemas.UserOut, tags=["Users"])
def update_users_me(
    user_update: schemas.UserUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(dependencies.get_current_user)
):
    if user_update.email is not None:
        setattr(current_user, "email", user_update.email)
    if user_update.phone_number is not None:
        setattr(current_user, "phone_number", user_update.phone_number)
    if user_update.department is not None:
        setattr(current_user, "department", user_update.department)
    if user_update.password is not None:
        setattr(current_user, "hashed_password", get_password_hash(user_update.password))

    db.commit()
    db.refresh(current_user)
    return current_user

@app.websocket("/ws/notifications")
async def websocket_notifications(websocket: WebSocket, token: str, db: Session = Depends(get_db)):
    user_id = get_user_id_from_token(token, db)
    print(f"🔌 WebSocket connection starting for user_id={user_id}")
    await connect_user(user_id, websocket)
    print(f"✅ WebSocket connected and saved for user_id={user_id}")
    try:
        while True:
            msg = await websocket.receive_text()
            print(f"📨 Received: {msg}")
    except WebSocketDisconnect:
        print(f"❌ WebSocket disconnected for user_id={user_id}")
        disconnect_user(user_id, websocket)