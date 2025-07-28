
# Task Management & Timesheet API

This repository contains the FastAPI backend implementation for a Task Management and Timesheet logging system. The project supports user authentication, task CRUD operations, task status filtering, and timesheet logging, all integrated with a React frontend.

---

## Implemented Features and Resolved Issues

---

### 1. Login Component (Authorization)

* **Problem Faced:**
  Could not establish cross-origin connections between frontend and backend due to CORS (Cross-Origin Resource Sharing) restrictions.

* **Fix Applied:**
  Integrated proper CORS headers using FastAPI’s `CORSMiddleware` to enable secure cross-origin requests.

---

### 2. Edit Task Functionality

* **Requirement:**
  On clicking the "Edit" button in the frontend, the corresponding task should be fetched from the backend based on its ID.

* **Implementation:**
  Added a new GET route in `tasks.py` and a corresponding function in `crud.py` to fetch task details by ID, following standard CRUD principles.

---

### 3. Task Filtering (By Status: Completed / New)

* **Problem Faced:**
  Initially, two FastAPI route functions used the same endpoint path (`@router.get("/")`). FastAPI only registered the last declared function, causing the task status filter logic to be ignored—always returning all tasks.

* **Fix Applied:**
  Merged the two conflicting route functions into a single route handler.

  * If the `status` query parameter is provided (`/tasks?status=...`), it returns tasks filtered by status using `crud.get_tasks_by_status()`.
  * Otherwise, it returns all tasks using `crud.get_tasks()`.

---

### 4. Close Task (Mark as Completed)

* **Problem Faced:**
  Missing `PATCH` functionality in `crud.py`, `schemas.py`, and `tasks.py` prevented updating the task status to "Completed".

* **Fix Applied:**

  * Implemented a `PATCH` endpoint for updating tasks.
  * Allowed partial updates by setting schema fields to `Optional` (i.e., `= None`) in the update model (`schemas.py`).

---

### 5. Timesheet API Logic (Start/Stop & Task Logging)

* **Requirement:**
  When "Start" and "Stop" buttons are clicked in the frontend, task details must be recorded in the Timesheet table.

* **Problem Faced:**

  * **Relational Integrity Issues:**
    The `Timesheet` and `Task` tables were linked via a foreign key. Due to previous migration conflicts, the database schema became inconsistent, leading to errors like:
    `django.db.utils.ProgrammingError: (1146, "Table 'tsm.task_timesheet' doesn't exist")`.

* **Fix Applied:**

  * Created a **fresh database schema** and regenerated all tables using:

    ```python
    Base.metadata.create_all(bind=engine)
    ```
  * This resolved all migration and relational integrity issues.

---
### 6. Advanced User Detials
  * Created a new table a called users where i can store user details
  * Created a new model for users
  * Created Schema for User Registration and Retrival
  * Created Crud for the same 
  * Added a Password Hashing mechanism in Dependencies using bycrypt for all detials encrypted by password
  * Created an endpoint in Main.py where i can register a new user there or update the existing one with new details

### 7. Edit User Details 
1. **Problem:**
   Using `if user_update.email:` skips updates when the field is empty or falsy (like empty string), causing unexpected behavior or 422 errors.
2. **Fix:**
   Use `if user_update.email is not None:` to update the field whenever it’s provided, even if empty, allowing proper partial updates.

### 8.Send an email to registered email when a task is complete

1.  Python’s smtplib (SMTP email sending) — This allows FastAPI to send emails directly via any SMTP server (like Gmail, Outlook, SendGrid, etc.).

## Tech Stack

- **Backend:** FastAPI
- **Frontend:** React.js
- **Database:** MySQL
- **ORM:** SQLAlchemy

---

## Setup Instructions

1. Clone this repository.
2. Install dependencies:

    ```bash
    pip install fastapi uvicorn sqlalchemy pymysql
    ```

3. Run FastAPI server:

    ```bash
    uvicorn main:app --reload
    ```

4. Ensure React Frontend runs on a separate port with proper CORS configurations.

---

## Notes

- Ensure MySQL server is active and database credentials are correctly configured.
- For schema changes, clear old migrations and regenerate the schema as demonstrated in this project.
- Timesheet and Task tables maintain strict foreign key relationships.

---

## Acknowledgements

- FastAPI Documentation
- React.js Community
- SQLAlchemy ORM Guide

* In FastAPI, when using SQLAlchemy for database  interaction, you handle schema changes (migrations) using a tool called Alembic — because FastAPI itself doesn't provide built-in migrations like Django does.

* Create migrations when your models (tables)   change.

* Apply (upgrade) migrations to update the database schema.

* Revert (downgrade) migrations if needed.