import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Notifications from './notification.jsx';
import LiveDateTime from './LiveTimeDate.jsx';
import { useNavigate } from 'react-router-dom';
import { FiFolder, FiCheckSquare, FiBell, FiClock, FiMapPin, FiLogOut, FiUser, FiSend } from 'react-icons/fi';
import { FaRegStar, FaRegClock, FaRegFileAlt, FaRobot } from 'react-icons/fa';

const Home = () => {
  const [openCount, setOpenCount] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [newCount, setNewCount] = useState(0); // <-- add this line
  const [activeTask, setActiveTask] = useState(null);
  const [allTasks, setAllTasks] = useState([]);
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showWorksheet, setShowWorksheet] = useState(false);
  const [worksheetText, setWorksheetText] = useState('');
  const [showAddTime, setShowAddTime] = useState(false);
  const [manualStart, setManualStart] = useState('');
  const [manualEnd, setManualEnd] = useState('');
  const [manualNote, setManualNote] = useState('');
  const [startTime, setStartTime] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { from: 'bot', text: 'Hello! How can I assist you today?' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [addTitle, setAddTitle] = useState('');
  const [addCustomerName, setAddCustomerName] = useState('');
  const [addLocation, setAddLocation] = useState('');
  const [addStatus, setAddStatus] = useState('new');
  const [addMessage, setAddMessage] = useState('');
  const [addLoading, setAddLoading] = useState(false);
  const [showAddTaskForm, setShowAddTaskForm] = useState(false); // <-- add this line
  const [showProfileBox, setShowProfileBox] = useState(false);
  const [userInfo, setUserInfo] = useState({ username: '', email: '', first_name: '', last_name: '' });
  const phonenumber = 9944712377;
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    navigate('/login');
  };

  const handleEditTask = (id) => {
    alert(`Edit feature for Task ID ${id} coming soon.`);
  };

  const handleDeleteTask = async (id) => {
    const token = localStorage.getItem('accessToken');
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      await axios.delete(`http://localhost:8000/api/tasks/${id}/`, {
        headers: { Authorization: `Token ${token}` },
      });
      setAllTasks(prev => prev.filter(task => task.id !== id));
      alert('Task deleted successfully.');
    } catch (err) {
      console.error('Delete error:', err);
      alert('Failed to delete task.');
    }
  };

  const handleAddTaskSubmit = async (e) => {
    e.preventDefault();
    setAddLoading(true);
    setAddMessage('');
    const token = localStorage.getItem('accessToken');
    try {
      await axios.post(
        'http://localhost:8000/api/tasks/',
        {
          title: addTitle,
          customer_name: addCustomerName,
          location: addLocation,
          status: addStatus,
        },
        {
          headers: {
            Authorization: `Token ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      setAddMessage('Task added successfully!');
      setAddTitle('');
      setAddCustomerName('');
      setAddLocation('');
      setAddStatus('new');
      fetchAllTasks(); // Now this works, since fetchAllTasks is in scope
    } catch (err) {
      setAddMessage('Error: ' + (err.response?.data?.detail || 'Failed to create task'));
    }
    setAddLoading(false);
  };

  // Move fetchAllTasks here so it's accessible everywhere
  const fetchAllTasks = async () => {
    const token = localStorage.getItem('accessToken');
    try {
      const res = await axios.get('http://localhost:8000/api/tasks/', {
        headers: { Authorization: `Token ${token}` },
      });
      setAllTasks(res.data);
    } catch (err) {
      console.error('Error fetching all tasks:', err);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem('accessToken');
      try {
        const [openRes, completedRes, activeRes, newRes] = await Promise.all([
          axios.get('http://localhost:8000/api/tasks/?status=open', {
            headers: { Authorization: `Token ${token}` }
          }),
          axios.get('http://localhost:8000/api/tasks/?status=completed', {
            headers: { Authorization: `Token ${token}` }
          }),
          axios.get('http://localhost:8000/api/tasks/?status=in_progress', {
            headers: { Authorization: `Token ${token}` }
          }),
          axios.get('http://localhost:8000/api/tasks/?status=new', {
            headers: { Authorization: `Token ${token}` }
          }),
        ]);

        setOpenCount(openRes.data.length);
        setCompletedCount(completedRes.data.length);
        setActiveTask(activeRes.data[0]);
        setNewCount(newRes.data.length);
      } catch (err) {
        console.error('Error fetching home data:', err);
      }
    };

    fetchData();
    fetchAllTasks();

    // Resume timer from localStorage if exists
    const savedStart = localStorage.getItem('task_timer_start');
    if (savedStart) {
      const elapsed = Math.floor((Date.now() - new Date(savedStart)) / 1000);
      setElapsedSeconds(elapsed);
      setStartTime(savedStart);
      setTimerRunning(true);
    }
  }, []);

  useEffect(() => {
    let interval;
    if (timerRunning) {
      interval = setInterval(() => {
        setElapsedSeconds(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerRunning]);

  const formatTime = (secs) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleStartStop = () => {
    if (!timerRunning) {
      const now = new Date().toISOString();
      setStartTime(now);
      localStorage.setItem('task_timer_start', now);
      setElapsedSeconds(0);
      setTimerRunning(true);
    } else {
      const stopTime = new Date().toISOString();
      const token = localStorage.getItem('accessToken');
      const duration = elapsedSeconds;

      // Save to backend (worksheetText as notes)
      axios.post('http://localhost:8000/api/timesheet/', {
        task: activeTask?.id,
        start_time: startTime,
        end_time: stopTime,
        duration,
        notes: worksheetText, // <-- Save worksheetText as notes
      }, {
        headers: {
          Authorization: `Token ${token}`,
          'Content-Type': 'application/json',
        },
      }).then(() => {
        console.log('Time saved');
        setWorksheetText(''); // Clear worksheet after saving
      }).catch(err => {
        console.error('Failed to save time:', err);
      });

      localStorage.removeItem('task_timer_start');
      setTimerRunning(false);
    }
  };

  const handleChatSend = () => {
    if (!chatInput.trim()) return;
    setChatMessages(msgs => [
      ...msgs,
      { from: 'user', text: chatInput }
    ]);
    // Simulate bot reply
    setTimeout(() => {
      setChatMessages(msgs => [
        ...msgs,
        { from: 'bot', text: "I'm just a demo bot. Your message was: " + chatInput }
      ]);
    }, 800);
    setChatInput('');
  };

  // Add handleWithAI function
  const handleWithAI = async () => {
    const token = localStorage.getItem('accessToken');
    setAiLoading(true);
    try {
      const res = await axios.post(
        'http://localhost:8000/api/ai-summary/',
        {
          title: activeTask?.title || '',
          location: activeTask?.location || '',
          customer: activeTask?.customer_name || '',
          notes: worksheetText || ''
        },
        {
          headers: {
            Authorization: `Token ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      setWorksheetText(res.data.summary);
    } catch (err) {
      alert('AI summary failed.');
      console.error(err);
    } finally {
      setAiLoading(false);
    }
  };

  // Fetch user info when profile box is hovered
  const fetchUserInfo = async () => {
    const token = localStorage.getItem('accessToken');
    try {
      const res = await axios.get('http://localhost:8000/api/user-info/', {
        headers: { Authorization: `Token ${token}` }
      });
      setUserInfo(res.data);
    } catch (err) {
      setUserInfo({ username: '', email: '', first_name: '', last_name: '' });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pb-10">
      {/* Chatbot UI */}
      <div className="fixed left-6 top-24 z-50">
        <div className={`transition-all duration-300 ${chatOpen ? 'w-80 h-[480px]' : 'w-16 h-16'} shadow-2xl`}>
          {chatOpen ? (
            <div className="flex flex-col h-full bg-white rounded-2xl border border-blue-200 shadow-lg overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 bg-blue-700 text-white rounded-t-2xl">
                <div className="flex items-center gap-2">
                  <FaRobot className="text-yellow-300" />
                  <span className="font-semibold">TaskBot</span>
                </div>
                <button
                  className="text-white hover:text-blue-200 text-lg"
                  onClick={() => setChatOpen(false)}
                  title="Close"
                >
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-4 py-3 bg-blue-50 custom-scrollbar">
                {chatMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`mb-3 flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[70%] px-4 py-2 rounded-2xl text-sm shadow
                      ${msg.from === 'user'
                        ? 'bg-blue-600 text-white rounded-br-none'
                        : 'bg-white text-blue-900 border border-blue-100 rounded-bl-none'
                      }`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-3 bg-white border-t border-blue-100 flex items-center gap-2">
                <input
                  type="text"
                  className="flex-1 px-3 py-2 rounded-lg border border-blue-200 focus:border-blue-500 text-sm outline-none"
                  placeholder="Type your message..."
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleChatSend(); }}
                />
                <button
                  className="bg-blue-600 hover:bg-blue-700 text-white rounded-full p-2 transition"
                  onClick={handleChatSend}
                  title="Send"
                >
                  <FiSend />
                </button>
              </div>
            </div>
          ) : (
            <button
              className="w-16 h-16 bg-blue-700 hover:bg-blue-800 rounded-full flex items-center justify-center shadow-lg transition"
              onClick={() => setChatOpen(true)}
              title="Open Chatbot"
            >
              <FaRobot className="text-yellow-300 text-3xl" />
            </button>
          )}
        </div>
      </div>
      {/* 🔔 WebSocket Toast Notifications */}
      <Notifications/>
      {/* End Chatbot UI */}

      <div className="bg-blue-900 text-white p-4 flex justify-between items-center shadow-lg">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <FiFolder size={28} className="text-blue-200" />
            <LiveDateTime />
            <h1 className="text-xl font-bold inline-block mr-4">Dashboard</h1>
          </div>
          <button
            className="flex items-center gap-2 bg-white text-blue-900 font-semibold px-5 py-2 rounded-lg shadow hover:bg-blue-100 transition-all duration-150 border border-blue-200"
            onClick={() => navigate('/timesheet')}
          >
            <FaRegClock className="text-blue-700" />
            View Timesheet
          </button>
        </div>
        <div className="flex items-center gap-4 relative">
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
          <FiUser
            size={20}
            className="text-blue-200 cursor-pointer relative"
            title="Profile"
            onMouseEnter={() => {
              setShowProfileBox(true);
              if (!userInfo.email) fetchUserInfo();
            }}
            onMouseLeave={() => {
              setTimeout(() => setShowProfileBox(false), 200);
            }}
          />
          {/* Profile Info Popover (show on hover) */}
          {showProfileBox && (
            <div
              className="absolute right-0 top-12 bg-white text-blue-900 rounded-lg shadow-lg border border-blue-200 px-5 py-4 min-w-[220px] z-50"
              onMouseEnter={() => setShowProfileBox(true)}
              onMouseLeave={() => setShowProfileBox(false)}
            >
              <div className="font-semibold mb-1">Logged in as:</div>
              <div className="text-sm"><span className="font-medium">Username:</span> {userInfo.username}</div>
              <div className="text-sm"><span className="font-medium">Email:</span> {userInfo.email || <span className="text-gray-400">N/A</span>}</div>
              <div className="text-sm"><span className="font-medium">Phone Number:</span> {phonenumber || <span className="text-gray-400">N/A</span>}</div>
              <div className="text-sm"><span className="font-medium">First Name:</span> {userInfo.first_name || <span className="text-gray-400">N/A</span>}</div>
              <div className="text-sm"><span className="font-medium">Last Name:</span> {userInfo.last_name || <span className="text-gray-400">N/A</span>}</div>
            </div>
          )}
          <img
            src="https://i.pravatar.cc/40"
            alt="user"
            className="rounded-full w-8 h-8 border-2 border-white shadow"
          />
        </div>
      </div>

      <div className="w-full max-w-7xl mx-auto mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              className="bg-blue-400 text-white p-4 rounded-lg cursor-pointer"
              onClick={() => navigate('/tasks/open')}
            >
              <FiFolder size={28} />
              <p className="text-sm mt-2">New Tasks</p>
              <p className="text-3xl font-bold">{newCount}</p>
              <p className="text-xs mt-1">updated 15 min ago</p>
            </div>
            <div
              className="bg-green-400 text-white p-4 rounded-lg cursor-pointer"
              onClick={() => navigate('/tasks/completed')}
            >
              <FiCheckSquare size={28} />
              <p className="text-sm mt-2">Completed Tasks</p>
              <p className="text-3xl font-bold">{completedCount}</p>
              <p className="text-xs mt-1">updated 30 min ago</p>
            </div>
          </div>

          {activeTask ? (
            <div className="px-4">
              <h2 className="text-lg font-semibold mb-2">Active Task</h2>
              <div className="bg-white shadow-md p-4 rounded-xl">
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold">{activeTask.title}</h3>
                  <button
                    className="bg-gray-100 text-blue-600 px-4 py-1 rounded-md text-sm mx-2"
                    onClick={async () => {
                      const token = localStorage.getItem('accessToken');
                      try {
                        await axios.patch(
                          `http://localhost:8000/api/tasks/${activeTask.id}/`,
                          { status: 'completed' },
                          { headers: { Authorization: `Token ${token}` } }
                        );
                        // <p class="text-center text-lg font-semibold text-green-600">Hooray! No active tasks found.</p>
                        setCompletedCount(prev => prev + 1);
                        setActiveTask(null);
                        alert('Task marked as completed!');
                      } catch (err) {
                        console.error('Failed to complete task:', err);
                        alert('Failed to complete task');
                      }
                    }}
                  >
                    Close Task
                  </button>
                </div>
                <p className="text-sm text-gray-600">
                  {activeTask.description || 'Device Installation and Maintenance'}
                </p>
                <p className="text-xs text-gray-400 flex items-center mt-1">
                  <FiMapPin className="mr-1" />
                  {activeTask.location || 'Unknown Location'}
                </p>
                <div className="flex items-center gap-2 mt-2 text-sm">
                  <FaRegStar className="text-yellow-500" />
                  <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded-md text-xs">
                    In Travel
                  </span>
                  <FiClock /> <span>{formatTime(elapsedSeconds)}</span>
                  <img src="https://i.pravatar.cc/24" className="w-6 h-6 rounded-full" />
                </div>
                <div className="flex justify-between mt-4">
                  <button
                    className="bg-blue-600 text-white px-4 py-1 rounded-md text-sm mx-2"
                    onClick={handleStartStop}
                  >
                    {timerRunning ? 'Stop' : 'Start'}
                  </button>
                  <button
                    className="bg-gray-100 text-blue-600 px-4 py-1 rounded-md text-sm mx-2"
                    onClick={() => setShowWorksheet(!showWorksheet)}
                  >
                    Worksheet
                  </button>
                  <button
                    className="bg-gray-100 text-blue-600 px-4 py-1 rounded-md text-sm mx-2"
                    onClick={() => setShowAddTime(!showAddTime)}
                  >
                    Add Time
                  </button>
                </div>
                {showWorksheet && (
                  <div className="mt-4">
                    <label className="block text-sm font-semibold text-blue-700 mb-2 flex items-center gap-2">
                      <FaRegFileAlt className="text-blue-400" />
                      Worksheet Notes
                    </label>
                    <div className="relative">
                      <button
                        type="button"
                        className="absolute top-3 right-4 bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white text-xs px-4 py-1.5 rounded-full shadow-lg transition-all flex items-center gap-2 z-10 font-semibold ring-2 ring-blue-200 hover:ring-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:opacity-70"
                        onClick={handleWithAI}
                        title="Write with AI"
                        disabled={aiLoading}
                      >
                        <FaRobot className="inline mr-1 text-yellow-300" />
                        {aiLoading ? (
                          <span className="animate-pulse">Thinking...</span>
                        ) : (
                          'Write with AI'
                        )}
                      </button>
                      <textarea
                        className="w-full border-2 border-blue-200 focus:border-blue-500 rounded-lg px-4 py-3 text-sm shadow-sm transition-all duration-150 resize-none bg-blue-50 placeholder-blue-300 pr-32"
                        rows="4"
                        placeholder="Add your notes, comments, or work summary here..."
                        value={worksheetText}
                        onChange={(e) => setWorksheetText(e.target.value)}
                      />
                      <div className="absolute bottom-2 right-4 flex items-center gap-2">
                        <span className="text-xs text-gray-400">
                          {worksheetText.length} / 500
                        </span>
                      </div>
                    </div>
                  </div>
                )}
                {showAddTime && (
                  <div className="mt-4 space-y-2 bg-blue-50 border-2 border-blue-200 rounded-xl p-4 shadow-sm">
                    <div className="flex gap-4">
                      <div className="flex-1">
                        <label className="text-sm font-semibold text-blue-700 mb-1 block">
                          <FiClock className="inline mr-1" />
                          Start Time
                        </label>
                        <input
                          type="datetime-local"
                          className="w-full border-2 border-blue-200 focus:border-blue-500 rounded-lg px-3 py-2 text-sm shadow-sm transition-all duration-150 bg-white"
                          value={manualStart}
                          onChange={(e) => setManualStart(e.target.value)}
                        />
                      </div>
                      <div className="flex-1">
                        <label className="text-sm font-semibold text-blue-700 mb-1 block">
                          <FiClock className="inline mr-1" />
                          End Time
                        </label>
                        <input
                          type="datetime-local"
                          className="w-full border-2 border-blue-200 focus:border-blue-500 rounded-lg px-3 py-2 text-sm shadow-sm transition-all duration-150 bg-white"
                          value={manualEnd}
                          onChange={(e) => setManualEnd(e.target.value)}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-blue-700 mb-1 block">
                        <FaRegFileAlt className="inline mr-1 text-blue-400" />
                        Comments
                      </label>
                      <input
                        type="text"
                        className="w-full border-2 border-blue-200 focus:border-blue-500 rounded-lg px-3 py-2 text-sm shadow-sm transition-all duration-150 bg-white"
                        placeholder="Add any comments or notes about this time entry..."
                        value={manualNote}
                        onChange={(e) => setManualNote(e.target.value)}
                        maxLength={200}
                      />
                      <span className="block text-right text-xs text-gray-400 mt-1">
                        {manualNote.length} / 200
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="px-4">
              <div className="bg-green-50 border border-green-200 rounded-xl p-8 flex flex-col items-center justify-center shadow">
                <svg
                  className="w-12 h-12 text-green-400 mb-2"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12l2 2l4 -4"
                  ></path>
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="2"
                    fill="none"
                  ></circle>
                </svg>
                <p className="text-center text-lg font-semibold text-green-600">
                  Hooray! No active tasks found.
                </p>
                <p className="text-center text-sm text-green-500 mt-1">
                  You have completed all your active tasks. Enjoy your free time!
                </p>
              </div>
              {/* Add New Task Button below "No active tasks" message */}
              <button
                className={`mt-6 mb-2 px-4 py-2 rounded font-semibold shadow transition 
                ${showAddTaskForm ? 'bg-gray-300 text-blue-900 hover:bg-gray-400' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                onClick={() => setShowAddTaskForm(f => !f)}
              >
                {showAddTaskForm ? 'Close Form' : 'Add New Task'}
              </button>
              {/* Modal will be rendered globally, not here */}
            </div>
          )}
        </div>

        {/* RIGHT SIDE: Add Task Box + All Tasks List */}
        <div className="flex flex-col gap-6">
          {/* Remove inline Add Task Box here, use modal below */}
          {/* All Tasks List */}
          <div className="bg-white shadow rounded-xl p-4 h-fit max-h-[80vh] overflow-y-auto custom-scrollbar">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-blue-700">
              <FiFolder className="text-blue-400" /> Your Tasks
            </h2>
            <div className="flex gap-4 mb-4">
              <select
                className="border-2 border-blue-200 rounded px-1 py-1 text-sm focus:border-blue-500 transition-all"
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value)}
              >
                <option value="">All Status</option>
                <option value="new">New</option>
                <option value="planned">Planned</option>
                <option value="completed">Completed</option>
              </select>
              <input
                type="date"
                className="border-2 border-blue-200 rounded px-2 py-1 text-sm focus:border-blue-500 transition-all"
                value={filterDate}
                onChange={e => setFilterDate(e.target.value)}
              />
            </div>
            <div className="space-y-4">
              {allTasks
                .filter(task => {
                  const statusMatch = filterStatus ? task.status === filterStatus : true;
                  const dateMatch = filterDate
                    ? task.created_at && task.created_at.startsWith(filterDate)
                    : true;
                  return statusMatch && dateMatch;
                })
                .map((task) => (
                  <div
                    key={task.id}
                    className="border border-blue-100 rounded-lg p-3 flex justify-between items-start shadow-sm hover:shadow-md transition-all bg-blue-50/50"
                  >
                    <div>
                      <p className="font-semibold text-blue-900 flex items-center gap-2">
                        <FiFolder className="text-blue-300" /> {task.title}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {task.customer_name} — {task.location}
                      </p>
                      <span className={`inline-block text-xs mt-2 px-2 py-0.5 rounded font-semibold
                        ${task.status === 'completed'
                          ? 'bg-green-100 text-green-700'
                          : task.status === 'planned'
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-blue-100 text-blue-700'
                        }`}>
                        {task.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                    <div className="flex flex-col gap-2 mt-1">
                      <button
                        className="text-blue-600 text-xs border border-blue-600 px-2 py-1 rounded hover:bg-blue-50 transition-all"
                        onClick={() => navigate(`/tasks/${task.id}`)}
                      >
                        Edit
                      </button>
                      <button
                        className="text-red-600 text-xs border border-red-600 px-2 py-1 rounded hover:bg-red-50 transition-all"
                        onClick={() => handleDeleteTask(task.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>

      {/* MODAL: Add Task Form */}
      {showAddTaskForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/10 backdrop-blur-sm">
          <div
            className="bg-white shadow-2xl rounded-xl p-8 w-full max-w-md relative
              animate-modalPop"
            style={{
              animation: 'modalPop 0.25s cubic-bezier(0.4,0,0.2,1)'
            }}
          >
            <button
              className="absolute top-3 right-4 text-2xl text-gray-400 hover:text-blue-600 font-bold"
              onClick={() => setShowAddTaskForm(false)}
              aria-label="Close"
              type="button"
            >
              ×
            </button>
            <h2 className="text-xl font-bold mb-4 text-blue-700 text-center">Enter Task Details</h2>
            {addMessage && (
              <div className={`mb-4 text-center font-medium ${addMessage.startsWith('Error') ? 'text-red-600' : 'text-green-600'}`}>
                {addMessage}
              </div>
            )}
            <form onSubmit={handleAddTaskSubmit} className="space-y-3">
              <input
                type="text"
                placeholder="Task Title"
                value={addTitle}
                onChange={e => setAddTitle(e.target.value)}
                required
                className="border px-3 py-2 rounded w-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
              />
              <input
                type="text"
                placeholder="Customer Name"
                value={addCustomerName}
                onChange={e => setAddCustomerName(e.target.value)}
                required
                className="border px-3 py-2 rounded w-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
              />
              <input
                type="text"
                placeholder="Location"
                value={addLocation}
                onChange={e => setAddLocation(e.target.value)}
                className="border px-3 py-2 rounded w-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
              />
              <select
                value={addStatus}
                onChange={e => setAddStatus(e.target.value)}
                className="border px-3 py-2 rounded w-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
              >
                <option value="new">New</option>
                <option value="planned">Planned</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 w-full font-semibold transition"
                disabled={addLoading}
              >
                {addLoading ? 'Adding...' : 'Add Task'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add animation keyframes for modal pop */}
      <style>
        {`
        @keyframes modalPop {
          0% {
            opacity: 0;
            transform: scale(0.85);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }
        `}
      </style>
    </div>
  );
};

export default Home;