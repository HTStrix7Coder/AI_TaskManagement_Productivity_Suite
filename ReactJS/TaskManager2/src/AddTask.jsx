import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import LiveDateTime from './LiveTimeDate.jsx';
import { FiFolder, FiBell, FiClock, FiLogOut, FiUser } from 'react-icons/fi';
import { FaRegStar, FaRegClock } from 'react-icons/fa';

const AddTask = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    navigate('/login');
  };

  // Fetch all "new" tasks
  const fetchTasks = async () => {
    setLoading(true);
    setFetchError('');
    const token = localStorage.getItem('accessToken');
    try {
      const res = await axios.get(
        'http://localhost:8000/api/tasks/?status=new',
        {
          headers: {
            Authorization: `Token ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      setTasks(res.data);
    } catch (err) {
      setFetchError('Could not fetch tasks.');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTasks();
    // eslint-disable-next-line
  }, []);

  const handleStartTask = async (taskId) => {
    const token = localStorage.getItem('accessToken');
    try {
      await axios.patch(
        `http://localhost:8000/api/tasks/${taskId}/`,
        { status: 'in_progress' },
        {
          headers: {
            Authorization: `Token ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      // Remove the updated task from current view
      setTasks(prev => prev.filter(task => task.id !== taskId));
      alert('Task moved to Active Tasks!');
    } catch (err) {
      console.error('Failed to start task:', err);
      alert('Failed to update task status');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center bg-gray-100 pb-10">
      {/* Blue top bar (copied from Home.jsx) */}
      <div className="bg-blue-900 text-white p-4 flex justify-between items-center shadow-lg w-full">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <FiFolder size={28} className="text-blue-200" />
            <LiveDateTime />
            <h1 className="text-xl font-bold inline-block mr-4">Overview</h1>
          </div>
          <div className="flex gap-2">
            <button
              className="flex items-center gap-2 bg-white text-blue-900 font-semibold px-5 py-2 rounded-lg shadow hover:bg-blue-100 transition-all duration-150 border border-blue-200"
              onClick={() => navigate('/home')}
            >
              Home
            </button>
            <button
              className="flex items-center gap-2 bg-white text-blue-900 font-semibold px-5 py-2 rounded-lg shadow hover:bg-blue-100 transition-all duration-150 border border-blue-200"
              onClick={() => navigate('/timesheet')}
            >
              <FaRegClock className="text-blue-700" />
              View Timesheet
            </button>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button
            className="flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded transition-all duration-150 font-semibold shadow border border-red-700"
            onClick={handleLogout}
            title="Logout"
          >
            <FiLogOut size={18} />
            Logout
          </button>
          <FaRegStar size={20} className="text-yellow-300" title="Achievements" />
          <FiBell size={22} className="hover:text-blue-300 transition-colors duration-150 cursor-pointer" />
          <FiClock size={20} className="text-blue-200" title="Recent Activity" />
          <FiUser size={20} className="text-blue-200" title="Profile" />
          <img
            src="https://i.pravatar.cc/40"
            alt="user"
            className="rounded-full w-8 h-8 border-2 border-white shadow"
          />
        </div>
      </div>

      <div className="w-full max-w-2xl mt-12">
        <h3 className="text-xl font-bold mb-4 text-gray-800 text-center">Available New Tasks</h3>
        {loading ? (
          <div className="text-center text-gray-500">Loading...</div>
        ) : fetchError ? (
          <div className="text-center text-red-500">{fetchError}</div>
        ) : tasks.length === 0 ? (
          <div className="text-center text-gray-400">No new tasks found.</div>
        ) : (
          <div className="grid gap-4">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="bg-white rounded-lg shadow p-4 flex flex-col md:flex-row md:items-center md:justify-between hover:shadow-md transition"
              >
                <div>
                  <div className="font-semibold text-blue-700">{task.title}</div>
                  <div className="text-sm text-gray-500">
                    Customer: <span className="font-medium">{task.customer_name}</span>
                  </div>
                  <div className="text-xs text-gray-400">
                    Location: {task.location || 'N/A'}
                  </div>
                </div>
                <div className="mt-2 md:mt-0 flex flex-col items-end gap-2">
                  <span className="inline-block bg-green-100 text-green-700 px-3 py-1 rounded text-xs font-semibold">
                    {task.status.replace('_', ' ').toUpperCase()}
                  </span>
                  <button
                    className="bg-blue-500 text-white text-xs px-3 py-1 rounded hover:bg-blue-600 transition"
                    onClick={() => handleStartTask(task.id)}
                  >
                    Start Task
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AddTask;