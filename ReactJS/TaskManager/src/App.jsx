import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './Login';
import Home from './Home';
import AddTask from './AddTask';
import CompletedTasks from './CompletedTasks';
import TaskForm  from './TaskForm';
import Timesheet from './Timesheet';

const isAuthenticated = () => !!localStorage.getItem('accessToken');

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/home" element={<Home />} />
      <Route path="/tasks/open" element={<AddTask />} />
      <Route path="/tasks/completed" element={<CompletedTasks/>} />
      <Route path="/tasks/:id" element={<TaskForm/>} />
      <Route
        path="/timesheet"
        element={<Timesheet />}
      />
    </Routes>
  );
};

export default App;
