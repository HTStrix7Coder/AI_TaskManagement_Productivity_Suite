import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';

import Login from './Login';
import Signup from './signup';
import Home from './Home';
import AddTask from './AddTask';
import CompletedTasks from './CompletedTasks';
import TaskForm from './TaskForm';
import Timesheet from './Timesheet';
import Profile from './profile';
import FileUpload from './Fileupload';
import DocumentEditor from './DocumentEditor';

const titleMap = {
  "/login": "Login",
  "/signup": "Sign Up",
  "/home": "Dashboard",
  "/tasks/open": "New Tasks",
  "/tasks/completed": "Completed Tasks",
  "/timesheet": "Timesheet",
  "/profile": "Profile",
};

const App = () => {
  const location = useLocation();

  useEffect(() => {
    const baseTitle = titleMap[location.pathname] || "TaskBuddy AI";
    document.title = `${baseTitle} — TaskBuddy AI`;
  }, [location.pathname]);

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/home" element={<Home />} />
      <Route path="/tasks/open" element={<AddTask />} />
      <Route path="/tasks/completed" element={<CompletedTasks />} />
      <Route path="/tasks/:id/edit" element={<TaskForm />} />
      <Route path="/timesheet" element={<Timesheet />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/fileupload" element={<FileUpload/>} />
      <Route path="/documentEditor" element={<DocumentEditor/>} />
    </Routes>
  )
};

export default App;
