# 🚀 AI Task Management & Field Service Productivity Suite

[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![MySQL](https://img.shields.io/badge/MySQL-9.0+-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)

An enterprise-grade, AI-powered Task & Field Service Productivity Suite designed for real-time workflow tracking, automated timesheets, smart AI report generation, document processing, and seamless team collaboration.

---

## 📌 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [System Architecture](#-system-architecture)
- [Tech Stack](#-tech-stack)
- [Repository Structure](#-repository-structure)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Backend Setup (FastAPI)](#1-backend-setup-fastapi)
  - [Frontend Setup (React + Vite)](#2-frontend-setup-react--vite)
  - [AI Engine Setup (LM Studio)](#3-ai-engine-setup-lm-studio-optional)
- [API Reference](#-api-reference)
- [Real-Time Features & WebSockets](#-real-time-features--websockets)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌟 Overview

The **AI Task Management Suite** bridges the gap between field service operations and project administration. It offers real-time status synchronization over WebSockets, automated email notifications upon task completion, voice-to-text input via audio streaming, document inline editing (`.docx` integration), and localized AI summaries using open-weights Large Language Models (such as Google Gemma-3).

---

## ✨ Key Features

### 🧠 1. Local AI Field Service Summarization
- Integrated with local LLM servers (LM Studio / Gemma 3 12B).
- Generates concise, professional field service worksheet summaries in real-time without cloud API latency or data privacy risks.

### 🎤 2. Voice-to-Text Speech Recognition
- Streamlined audio input via browser Audio Context API.
- Converts Float32 audio streams into Int16 PCM and transmits via real-time WebSockets to speech processing endpoints.

### ⏱️ 3. Integrated Timesheet & Clock System
- Record field service work duration directly linked to task IDs.
- Relational MySQL schema preventing orphaned timesheet logs.

### ⚡ 4. Real-Time WebSocket Notifications
- Broadcasts updates across connected clients when new tasks are created or existing tasks are completed.

### 📄 5. Document Processing & In-Browser Editing
- Upload, extract, edit, and save `.docx` files natively using an integrated **TinyMCE** rich-text editor paired with `python-docx` backend processing.

### ✉️ 6. Automated SMTP Email Alerts
- Triggers instant notification emails to assigned users upon task status changes or closures containing complete task locations and customer details.

### 🔐 7. Secure Authentication & User Profiles
- Passlib & Bcrypt password hashing.
- OAuth2 password grant flow with partial profile updating.

---

## 🏗️ System Architecture

```
                                  +-----------------------+
                                  |    React 19 Frontend  |
                                  |  (Vite + Tailwind V4) |
                                  +-----------+-----------+
                                              |
                                              | HTTP REST / WebSockets
                                              v
                                  +-----------------------+
                                  |    FastAPI Backend    |
                                  +-----+-----+-----+-----+
                                        |     |     |
               +------------------------+     |     +-----------------------+
               |                              |                             |
               v                              v                             v
     +-------------------+          +-------------------+         +-------------------+
     | MySQL Database    |          | LM Studio (AI)    |         | SMTP Email Engine |
     | (SQLAlchemy ORM)  |          | (Gemma-3-12B)     |         | (Automated Alerts)|
     +-------------------+          +-------------------+         +-------------------+
```

---

## 🛠️ Tech Stack

### Backend (`/FastAPI-TM`)
- **Framework:** [FastAPI](https://fastapi.tiangolo.com/) (Async Python API Framework)
- **Database & ORM:** [MySQL](https://www.mysql.com/), [SQLAlchemy 2.0](https://www.sqlalchemy.org/), PyMySQL
- **Security:** Bcrypt, Passlib, OAuth2 Password Request Form
- **Sockets & Async:** Python `websockets`, Uvicorn ASGI
- **Document Engine:** `python-docx`
- **Utilities:** Python `smtplib`, `requests`, `pydantic`

### Frontend (`/ReactJS/TaskManager2`)
- **Core:** [React 19](https://react.dev/), [Vite 6](https://vitejs.dev/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/), `@tailwindcss/vite`
- **Rich Text Editor:** `@tinymce/tinymce-react`
- **Networking & State:** Axios, React Router v7
- **UI Components:** React Icons, React Toastify

---

## 📁 Repository Structure

```
AI_Task_Management_App/
│
├── FastAPI-TM/                   # Backend Application Root
│   ├── routers/                  # API Route Controllers
│   │   ├── ai.py                 # AI Summarization router (LM Studio integration)
│   │   ├── file_router.py        # Document upload, parse, and save router
│   │   ├── tasks.py              # Task CRUD & completion router
│   │   └── timesheet.py          # Timesheet logging router
│   ├── utils/                    # Helper modules
│   │   └── email_utils.py        # SMTP Email delivery utility
│   ├── database.py               # Database engine & SessionLocal setup
│   ├── dependencies.py           # DB yielders, Password hashing & Auth checks
│   ├── models.py                 # SQLAlchemy Data Models (User, Task, Timesheet)
│   ├── schemas.py                # Pydantic Schemas for Validation & Serialization
│   ├── crud.py                   # Data Access Layer & Business Logic
│   ├── websockets_manager.py     # Connection Manager for real-time clients
│   ├── main.py                   # FastAPI Application Entry point & CORS configuration
│   └── requirements.txt          # Python dependencies manifest
│
├── ReactJS/
│   └── TaskManager2/             # Frontend Application Root
│       ├── src/
│       │   ├── AddTask.jsx       # Task Creation form view
│       │   ├── CompletedTasks.jsx# View & Filter completed tasks
│       │   ├── DocumentEditor.jsx# Rich Text DocX editor interface
│       │   ├── Fileupload.jsx    # File Upload modal component
│       │   ├── Home.jsx          # Dashboard view with task lists & filters
│       │   ├── Login.jsx         # User Authentication view
│       │   ├── profile.jsx       # User Profile view & Editor
│       │   ├── speechmodel.jsx   # Microphone streaming audio processor
│       │   ├── Timesheet.jsx     # Clock In / Clock Out tracking view
│       │   ├── App.jsx           # Main route container
│       │   └── main.jsx          # React app DOM entry
│       ├── package.json          # Node dependencies manifest
│       └── vite.config.js        # Vite build & plugin settings
│
├── ServerCommands.txt            # Quick command reference
└── README.md                     # Project documentation
```

---

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed on your machine:
- **Node.js** (v18+ recommended)
- **Python** (v3.10+ recommended)
- **MySQL Server** (Running locally or on host)
- **LM Studio** *(Optional for local AI features)*

---

### 1. Backend Setup (FastAPI)

1. **Navigate to the backend directory:**
   ```bash
   cd FastAPI-TM
   ```

2. **Create and activate a virtual environment:**
   ```bash
   # Windows
   python -m venv venv
   .\venv\Scripts\activate

   # Linux/macOS
   python3 -m venv venv
   source venv/bin/activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure Database Connection:**
   Ensure MySQL is running and update `database.py` with your database credentials:
   ```python
   SQLALCHEMY_DATABASE_URL = "mysql+pymysql://username:password@localhost:3306/db_name"
   ```

5. **Start the FastAPI Dev Server:**
   ```bash
   uvicorn main:app --reload --port 8000
   ```
   The API interactive docs will be available at: `http://localhost:8000/docs`

---

### 2. Frontend Setup (React + Vite)

1. **Navigate to the frontend directory:**
   ```bash
   cd ReactJS/TaskManager2
   ```

2. **Install Node modules:**
   ```bash
   npm install
   ```

3. **Start the Development Server:**
   ```bash
   npm run dev
   ```
   The application will start on: `http://localhost:5173`

---

### 3. AI Engine Setup (LM Studio - Optional)

To use the **AI Worksheet Generator** feature:
1. Open **LM Studio** and download an open-weights LLM model (e.g. `google/gemma-3-12b`).
2. Start the Local Inference Server inside LM Studio at port `1234`.
3. The endpoint `/api/ai/generate-worksheet-summary/` will communicate with `http://localhost:1234/v1/chat/completions`.

---

## 📡 API Reference

### 🔑 Authentication & User Management
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/token` | OAuth2 Login endpoint, returns bearer access token |
| `POST` | `/users/` | Register a new user |
| `GET` | `/users/me` | Fetch currently authenticated user profile |
| `PUT` | `/users/me` | Update authenticated user profile details |

### 📋 Tasks API
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/tasks/` | Fetch all tasks (supports query `?status=Completed`) |
| `GET` | `/api/tasks/{task_id}/` | Fetch task by ID |
| `POST` | `/api/tasks/` | Create a new task (broadcasts WebSocket notification) |
| `PUT` | `/api/tasks/{task_id}/` | Full update of existing task |
| `PATCH` | `/api/tasks/{task_id}/` | Partial update of task attributes |
| `POST` | `/api/tasks/{task_id}/complete` | Mark task complete, trigger email & WebSocket broadcast |
| `DELETE` | `/api/tasks/{task_id}/` | Delete task |

### ⏱️ Timesheet API
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/timesheet/` | Fetch timesheet logs |
| `POST` | `/api/timesheet/` | Log start/stop timesheet entries for tasks |

### 🤖 AI Router
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/ai/generate-worksheet-summary/` | Generate AI summary using local Gemma-3 LLM |

### 📄 Document Processor
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/files/upload` | Upload `.docx` document to server |
| `GET` | `/api/files/content/{filename}`| Parse and return text content from document |
| `POST` | `/api/files/save/{filename}` | Overwrite document with edited text content |
| `GET` | `/api/files/list` | List all uploaded files |

---

## ⚡ Real-Time Features & WebSockets

- **Notifications Endpoint:** `ws://localhost:8000/ws/notifications?token=<token>`  
  Used to receive instant pushes when tasks are assigned, completed, or updated.
- **Voice Stream Endpoint:** `ws://localhost:9000/ws/speech`  
  Handles binary PCM streaming from browser microphone for hands-free text input.

---

## 🤝 Contributing

Contributions are welcome! Follow these steps:
1. Fork the Repository.
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`).
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`).
4. Push to the Branch (`git push origin feature/AmazingFeature`).
5. Open a Pull Request.

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for details.
