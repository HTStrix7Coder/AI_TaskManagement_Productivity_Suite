import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import LiveDateTime from './LiveTimeDate.jsx';
import { FiFolder, FiCheckSquare, FiBell, FiClock, FiMapPin, FiLogOut, FiUser } from 'react-icons/fi';
import { FaRegStar, FaRegClock } from 'react-icons/fa';

const TaskForm = () => {
  const { id } = useParams();
  const [task, setTask] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const token = localStorage.getItem('accessToken');

  // Editable fields
  const [title, setTitle] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [location, setLocation] = useState('');
  const [status, setStatus] = useState('new');

  useEffect(() => {
    const fetchTask = async () => {
      if (id) {
        setLoading(true);
        try {
          const res = await axios.get(`http://localhost:8000/api/tasks/${id}/`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          setTask(res.data);
          setTitle(res.data.title || '');
          setCustomerName(res.data.customer_name || '');
          setLocation(res.data.location || '');
          // Debug: log the status value received
          console.log('Fetched task:', res.data);
          // Ensure status is always a valid string and lowercase
          let statusValue = (res.data.status || '').toLowerCase();
          if (!["new", "planned", "in_progress", "completed"].includes(statusValue)) {
            statusValue = "new";
          }
          setStatus(statusValue);
          setError('');
        } catch (err) {
          console.error(err);
          setError('Failed to load task.');
        }
        setLoading(false);
      }
    };

    fetchTask();
  }, [id, token]); // <-- add token to dependencies

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    navigate('/login');
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSuccess('');
    setError('');
    setLoading(true);
    const payload = {
      title,
      customer_name: customerName,
      location,
      status,
    };
    try {
      if (id) {
        await axios.put(`http://localhost:8000/api/tasks/${id}/`, payload, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        setSuccess('Task updated successfully!');
      } else {
        await axios.post('http://localhost:8000/api/tasks/', payload, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        setSuccess('Task created successfully!');
      }
      setTimeout(() => navigate('/home'), 1000); // <-- changed from '/' to '/home'
    } catch (err) {
      setError('Error: ' + (err.response?.data?.detail || 'Failed to save task'));
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pb-10">
      {/* Blue bar */}
      <div className="bg-blue-900 text-white p-4 flex justify-between items-center shadow-lg">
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
      {/* End blue bar */}

      <div className="max-w-4xl mx-auto p-12 mt-14 bg-white shadow-2xl rounded-3xl border border-blue-100">
        <h2 className="text-3xl font-bold mb-8 text-blue-800 flex items-center gap-3">
          <FiFolder className="text-blue-400" /> {id ? 'Edit Task Details' : 'Add Task'}
        </h2>

        {error && <div className="mb-4 text-red-600 font-medium">{error}</div>}
        {success && <div className="mb-4 text-green-600 font-medium">{success}</div>}
        {loading ? (
          <div className="p-4 text-gray-600">Loading task details...</div>
        ) : (
          <form onSubmit={handleUpdate} className="space-y-8">
            <div className="space-y-8">
              <div>
                <label className="block text-base font-semibold text-blue-700 mb-2">Title</label>
                <input
                  type="text"
                  className="w-full border-2 border-blue-200 rounded-xl px-5 py-3 text-base shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  required
                  disabled={status === 'completed'}
                />
              </div>
              <div>
                <label className="block text-base font-semibold text-blue-700 mb-2">Customer Name</label>
                <input
                  type="text"
                  className="w-full border-2 border-blue-200 rounded-xl px-5 py-3 text-base shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                  required
                  disabled={status === 'completed'}
                />
              </div>
              <div>
                <label className="block text-base font-semibold text-blue-700 mb-2">Location</label>
                <input
                  type="text"
                  className="w-full border-2 border-blue-200 rounded-xl px-5 py-3 text-base shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  disabled={status === 'completed'}
                />
              </div>
              <div>
                <label className="block text-base font-semibold text-blue-700 mb-2">Status</label>
                <select
                  className="w-full border-2 border-blue-200 rounded-xl px-5 py-3 text-base shadow-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
                  value={status}
                  onChange={e => setStatus(e.target.value)}
                  required
                  disabled={status === 'completed'}
                >
                  <option value="new">New</option>
                  <option value="planned">Planned</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end mt-8">
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3 rounded-xl shadow transition-all text-lg"
                disabled={loading || status === 'completed'}
              >
                {status === 'completed' ? 'Cannot Edit Completed Task' : (loading ? 'Updating...' : (id ? 'Update Task' : 'Add Task'))}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default TaskForm;
