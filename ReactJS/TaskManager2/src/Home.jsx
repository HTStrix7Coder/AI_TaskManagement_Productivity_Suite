import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import LiveDateTime from './LiveTimeDate.jsx';
import { useNavigate } from 'react-router-dom';
import { FiFolder, FiCheckSquare, FiBell, FiClock, FiMapPin, FiLogOut, FiUser, FiSend, FiMinimize2, FiMaximize2, FiTrash2 } from 'react-icons/fi';
import { FaRegStar, FaRegClock, FaRegFileAlt, FaRobot, FaRegLightbulb, FaRegCommentDots, FaMicrophone } from 'react-icons/fa';
import { startSpeechRecognition, stopSpeechRecognition } from './speechmodel.jsx';
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import DocumentEditor from './DocumentEditor.jsx';
import Fileupload from './Fileupload.jsx';

// Main Home component for the dashboard and chatbot UI
const Home = () => {
  // -- SpeechModel --
  const [isListening, setIsListening] = useState(false);
  // --- Dashboard State ---
  const [openCount, setOpenCount] = useState(0); // Number of open tasks
  const [completedCount, setCompletedCount] = useState(0); // Number of completed tasks
  const [newCount, setNewCount] = useState(0); // Number of new tasks
  const [activeTask, setActiveTask] = useState(null); // Currently active task
  const [allTasks, setAllTasks] = useState([]); // All tasks list
  const [notification, setNotification] = useState(null); //Notification Pop up
  const [showDocumentEditor, setShowDocumentEditor] = useState(false); // i fixed these 😎
  const [showFileUpload, setShowFileUpload] = useState(false); // i fixed these 😎


  // --- Notification System State ---
  const [user, setUser] = useState(null); // ✅ Fix: useState for user
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const ws = useRef(null);
  // --- Timer/Worksheet State ---
  const [timerRunning, setTimerRunning] = useState(false); // Is timer running
  const [elapsedSeconds, setElapsedSeconds] = useState(0); // Timer seconds
  const [showWorksheet, setShowWorksheet] = useState(false); // Show worksheet notes
  const [worksheetText, setWorksheetText] = useState(''); // Worksheet notes text
  const [showAddTime, setShowAddTime] = useState(false); // Show manual time entry
  const [manualStart, setManualStart] = useState(''); // Manual start time
  const [manualEnd, setManualEnd] = useState(''); // Manual end time
  const [manualNote, setManualNote] = useState(''); // Manual note
  const [startTime, setStartTime] = useState(null); // Timer start time

  // --- Task Filtering State ---
  const [filterStatus, setFilterStatus] = useState(''); // Filter by status
  const [filterDate, setFilterDate] = useState(''); // Filter by date

  // --- Chatbot State ---
  const [chatOpen, setChatOpen] = useState(false); // Is chatbot open
  const [chatMaximized, setChatMaximized] = useState(false); // Is chatbot maximized
  const [chatMessages, setChatMessages] = useState([
    { from: 'bot', text: 'Hello! How can I assist you today?' }
  ]); // Chat history
  const [chatInput, setChatInput] = useState(''); // Chat input value
  const [aiLoading, setAiLoading] = useState(false); // Is bot loading

  // --- Add Task Modal State ---
  const [addTitle, setAddTitle] = useState('');
  const [addCustomerName, setAddCustomerName] = useState('');
  const [addLocation, setAddLocation] = useState('');
  const [addStatus, setAddStatus] = useState('new');
  const [addMessage, setAddMessage] = useState('');
  const [addLoading, setAddLoading] = useState(false);
  const [showAddTaskForm, setShowAddTaskForm] = useState(false);

  // --- Profile State ---
  const [showProfileBox, setShowProfileBox] = useState(false);
  const [userInfo, setUserInfo] = useState({ username: '', email: '', first_name: '', last_name: '' });
  const [aiResponse, setAiResponse] = useState('');

  // --- Chatbot UI Sizing/Resizing State ---
  const [chatWidth, setChatWidth] = useState(320); // Chatbot width (px)
  const [chatHeight, setChatHeight] = useState(480); // Chatbot height (px)
  const [resizing, setResizing] = useState(false); // Is resizing in progress

  // --- Chatbot Typewriter & Suggestions State ---
  const [pendingBotMessage, setPendingBotMessage] = useState(null); // Message being typed out
  const [showSuggestions, setShowSuggestions] = useState(false); // Show suggestion cards
  const SUGGESTIONS = [
    "How do I add a task?",
    "Show me my completed tasks",
    "How do I edit a task?",
    "Help with timesheet",
    "Profile Details",
  ];

  // --- Misc ---
  const phonenumber = 9944712377;
  const navigate = useNavigate();

  // --- Logout Handler ---
  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    navigate('/login');
  };
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("notifications") || "[]");
    setNotifications(stored);
    console.log("📦 Loaded notifications from localStorage:", stored);
  }, []);
  useEffect(() => {
  const fetchUser = async () => {
    try {
      const res = await axios.get("http://localhost:8000/users/me", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
      });
      console.log("👤 Got user:", res.data);
      setUser(res.data);
    } catch (err) {
      console.error("❌ Failed to fetch user:", err);
    }
  };
  fetchUser();
}, []);

  // --- Delete Task Handler ---
  const handleDeleteTask = async (id) => {
    const token = localStorage.getItem('accessToken');
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      const res = await axios.delete(`http://localhost:8000/api/tasks/${id}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 204) {
        setAllTasks(prev => prev.filter(task => task.id !== id));
        alert('Task deleted successfully.');
      } else {
        alert('Failed to delete task.');
      }
    } catch (err) {
      console.error('Delete error:', err);
      alert('Failed to delete task.');
    }
  };

  // --- Fetch All Tasks ---
  const fetchAllTasks = async () => {
    const token = localStorage.getItem('accessToken');
    try {
      const res = await axios.get('http://localhost:8000/api/tasks/', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAllTasks(res.data);
    } catch (err) {
      console.error('Error fetching all tasks:', err);
    }
  };

  // --- Add Task Submit Handler ---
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
          headers:
           {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      setAddMessage('Task added successfully!');
      // --- Add notification on success ---
      // --- Do NOT auto-clear notification ---
      setAddTitle('');
      setAddCustomerName('');
      setAddLocation('');
      setAddStatus('new');
      setShowAddTaskForm(false);
      fetchAllTasks();
    } catch (err) {
      setAddMessage('Error: ' + (err.response?.data?.detail || 'Failed to create task'));
    }
    setAddLoading(false);
  };

  // --- Worksheet AI Response Handler ---
  const fetchAIResponse = async () => {
    setAiLoading(true);
    try {
      if (!activeTask?.id) {
        setAiLoading(false);
        alert("No active task to generate summary for.");
        return;
      }
      const res = await axios.post(
        'http://localhost:8000/api/ai/generate-worksheet-summary/',
        { task_id: activeTask.id }
      );
      setAiResponse(res.data.summary);
      setWorksheetText(res.data.summary);
    } catch (error) {
      console.error("Error fetching AI response", error);
      setAiResponse('');
    }
    setAiLoading(false);
  };

  // --- Initial Data Fetch and Timer Resume ---
  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem('accessToken');
      try {
        const [openRes, completedRes, activeRes, newRes] = await Promise.all([
          axios.get('http://localhost:8000/api/tasks/?status=open', {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get('http://localhost:8000/api/tasks/?status=completed', {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get('http://localhost:8000/api/tasks/?status=in_progress', {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get('http://localhost:8000/api/tasks/?status=new', {
            headers: { Authorization: `Bearer ${token}` }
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

  // --- Timer Interval Effect ---
  useEffect(() => {
    let interval;
    if (timerRunning) {
      interval = setInterval(() => {
        setElapsedSeconds(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerRunning]);

  // --- Format Time Utility ---
  const formatTime = (secs) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // --- Timer Start/Stop Handler ---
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
      axios.post('http://localhost:8000/api/timesheet/', {
        task_id: activeTask?.id,
        start_time: startTime,
        end_time: stopTime,
        duration,
        notes: worksheetText,
      }, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }).then(() => {
        console.log('Time saved');
        setWorksheetText('');
      }).catch(err => {
        console.error('Failed to save time:', err);
      });
      localStorage.removeItem('task_timer_start');
      setTimerRunning(false);
    }
  };

  // --- Chatbot Send Handler (user or suggestion) ---
  const handleChatSend = async (suggestionText) => {
    // If called with a suggestion, use it as the message
    const message = typeof suggestionText === "string" ? suggestionText : chatInput;
    if (!message.trim()) return;
    setChatMessages(msgs => [
      ...msgs,
      { from: 'user', text: message }
    ]);
    setAiLoading(true);
    setShowSuggestions(false);
    setChatInput('');
    try {
      const res = await fetch("http://localhost:9000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: message })
      });
      const data = await res.json();
      setPendingBotMessage(data.result || "Sorry, no answer found.");
    } catch (err) {
      setPendingBotMessage("Sorry, I couldn't get a response from the assistant.");
    }
    setAiLoading(false);
  };

  // --- Typewriter Animation for Bot Messages ---
  useEffect(() => {
    if (pendingBotMessage == null) return;
    let i = 0;
    let current = "";
    const chars = pendingBotMessage.split("");
    let timeout;
    function typeNext() {
      if (i < chars.length) {
        current += chars[i];
        setChatMessages(msgs => {
          // If last message is a bot and is animating, update it, else add new
          if (msgs.length && msgs[msgs.length - 1].from === 'bot' && msgs[msgs.length - 1].typing) {
            return [
              ...msgs.slice(0, -1),
              { from: 'bot', text: current, typing: true }
            ];
          } else {
            return [
              ...msgs,
              { from: 'bot', text: current, typing: true }
            ];
          }
        });
        i++;
        timeout = setTimeout(typeNext, 18); // speed in ms
      } else {
        // Finalize message (remove typing flag)
        setChatMessages(msgs => {
          if (msgs.length && msgs[msgs.length - 1].from === 'bot' && msgs[msgs.length - 1].typing) {
            return [
              ...msgs.slice(0, -1),
              { from: 'bot', text: current }
            ];
          }
          return msgs;
        });
        setPendingBotMessage(null);
        setShowSuggestions(true); // Show suggestions after bot finishes typing
      }
    }
    typeNext();
    return () => clearTimeout(timeout);
  }, [pendingBotMessage]);

  // --- Fetch User Info (for profile) ---
  const fetchUserInfo = async () => {
    const token = localStorage.getItem('accessToken');
    try {
      const res = await axios.get('http://localhost:8000/api/user-info/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUserInfo(res.data);
    } catch (err) {
      setUserInfo({ username: '', email: '', first_name: '', last_name: '' });
    }
  };

  // --- Chatbot Resize Handlers ---
  useEffect(() => {
    if (!resizing) return;
    let animationFrame;
    const handleMouseMove = (e) => {
      animationFrame = requestAnimationFrame(() => {
        setChatWidth(Math.max(280, e.clientX - 24)); // 24 = left:6
        setChatHeight(Math.max(320, e.clientY - 96)); // 96 = top:24
      });
      // Prevent text selection while resizing
      document.body.style.userSelect = 'none';
      document.body.style.cursor = 'nwse-resize';
    };
    const handleMouseUp = () => {
      setResizing(false);
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      cancelAnimationFrame(animationFrame);
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    };
  }, [resizing]);
  useEffect(() => {
  if (!user?.id) return; // wait for user to load

  const socketUrl = `ws://localhost:8000/ws/notifications?token=${user.id}`;
  console.log("🔌 Connecting to:", socketUrl);

  ws.current = new WebSocket(socketUrl);

  ws.current.onopen = () => {
    console.log("✅ WebSocket connected");
    ws.current.send("hello from frontend"); // optional
  };

  ws.current.onmessage = (event) => {
  const message = event.data;
  toast(message);

  setNotifications((prev) => {
    const updated = [...prev, message];
    localStorage.setItem("notifications", JSON.stringify(updated));
    return updated;
  });
  };

  ws.current.onclose = () => {
    console.log("❌ WebSocket disconnected");
  };

  ws.current.onerror = (error) => {
    console.error("🚨 WebSocket error:", error);
  };

  return () => {
    if (ws.current) ws.current.close();
  };
}, [user?.id]); // ✅ dependency on user.id
  // --- Clear Chat Handler ---
  const handleClearChat = () => {
    setChatMessages([{ from: 'bot', text: 'Hello! How can I assist you today?' }]);
    setShowSuggestions(false);
    setPendingBotMessage(null);
  };

  // --- Clear All Notifications Handler ---
  const handleClearNotifications = () => setNotifications([]);

  // --- Main Render ---
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pb-10">
      <ToastContainer position="top-right" autoClose={4000} />
      {/* Chatbot UI */}
      <div className="fixed left-6 top-24 z-50">
        <div
          className={`transition-all duration-300 ${
            chatOpen
              ? chatMaximized
                ? 'w-[96vw] h-[90vh] left-0 top-0 fixed'
                : ''
              : 'w-16 h-16'
          } shadow-2xl`}
          style={{
            ...(chatOpen
              ? chatMaximized
                ? {
                    left: 0,
                    top: 0,
                    zIndex: 100,
                    width: '96vw',
                    height: '90vh',
                    maxWidth: 'none',
                    maxHeight: 'none',
                    borderRadius: '1.5rem',
                  }
                : {
                    width: chatWidth,
                    height: chatHeight,
                    minWidth: 280,
                    minHeight: 320,
                    borderRadius: '1.5rem',
                    position: 'relative',
                    background: 'transparent',
                    transition: 'width 0.18s cubic-bezier(0.4,0,0.2,1), height 0.18s cubic-bezier(0.4,0,0.2,1)',
                    // Smooth transition for resizing
                  }
              : {}),
          }}
        >
          {chatOpen ? (
            <div className="flex flex-col h-full bg-white rounded-2xl border border-blue-200 shadow-lg overflow-hidden relative">
              <div className="flex items-center justify-between px-4 py-3 bg-blue-700 text-white rounded-t-2xl">
                <div className="flex items-center gap-2">
                  <FaRobot className="text-yellow-300" />
                  <span className="font-semibold">TaskBot</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    className="text-white hover:text-blue-200 text-lg"
                    onClick={() => setChatMaximized((m) => !m)}
                    title={chatMaximized ? "Minimize" : "Maximize"}
                    style={{ fontSize: '1.25rem', lineHeight: 1 }}
                  >
                    {chatMaximized ? <FiMinimize2 /> : <FiMaximize2 />}
                  </button>
                  {/* Clear Chat Button */}
                  <button
                    className="text-white hover:text-blue-200 text-lg"
                    onClick={handleClearChat}
                    title="Clear Chat"
                    style={{ fontSize: '1.25rem', lineHeight: 1 }}
                  >
                    <FiTrash2 />
                  </button>
                  <button
                    className="text-white hover:text-blue-200 text-lg"
                    onClick={() => setChatOpen(false)}
                    title="Close"
                  >
                    ×
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto px-4 py-3 bg-blue-50 custom-scrollbar">
                {chatMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`mb-3 flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[70%] px-4 py-2 rounded-2xl text-sm shadow
                        ${msg.from === 'user'
                          ? 'bg-blue-600 text-white rounded-br-none self-end ml-12'
                          : 'bg-white text-blue-900 border border-blue-100 rounded-bl-none self-start mr-12'
                        }`}
                      style={{
                        alignSelf: msg.from === 'user' ? 'flex-end' : 'flex-start',
                        textAlign: msg.from === 'user' ? 'right' : 'left',
                        marginLeft: msg.from === 'user' ? 'auto' : undefined,
                        marginRight: msg.from === 'user' ? undefined : 'auto',
                        fontFamily: msg.from === 'bot' ? 'monospace' : undefined,
                        whiteSpace: 'pre-line'
                      }}
                    >
                      {msg.from === 'bot'
                        ? msg.text.split('\n').map((line, i) => (
                            <React.Fragment key={i}>
                              {line}
                              {i < msg.text.split('\n').length - 1 && <br />}
                            </React.Fragment>
                          ))
                        : msg.text}
                      {/* Blinking cursor for typing effect */}
                      {msg.typing && <span className="animate-pulse">|</span>}
                    </div>
                  </div>
                ))}
                {/* Suggestion cards below the last bot message */}
                {showSuggestions && !pendingBotMessage && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {SUGGESTIONS.map((suggestion, i) => (
                      <button
                        key={i}
                        className="flex items-center gap-1 bg-blue-100 hover:bg-blue-200 text-blue-800 px-2 py-1 rounded-lg text-xs font-medium shadow border border-blue-200 transition-all duration-150"
                        onClick={() => handleChatSend(suggestion)}
                        style={{ marginTop: 2, minWidth: 0 }}
                      >
                        <FaRegLightbulb className="text-yellow-400 text-base" />
                        <span>{suggestion}</span>
                      </button>
                    ))}
                  </div>
                )}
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
                {/* Speech icon button (no functionality, just UI) */}
                <button
                  className={`rounded-full p-2 transition ${
                    isListening
                      ? "bg-red-100 hover:bg-red-200 text-red-600"
                      : "bg-blue-100 hover:bg-blue-200 text-blue-600"
                  }`}
                  title={isListening ? "Stop Listening" : "Start Speech Input"}
                  onClick={() => {
                    if (isListening) {
                      stopSpeechRecognition();
                      setIsListening(false);
                    } else {
                      startSpeechRecognition((finalText) => {
                        handleChatSend(finalText); // inject into input field
                        // Optionally auto-send it:
                        // handleChatSend(finalText);
                      });
                      setIsListening(true);
                    }
                  }}
                >
                  <FaMicrophone className="text-lg" />
                </button>
                <button
                  className="bg-blue-600 hover:bg-blue-700 text-white rounded-full p-2 transition"
                  onClick={() => handleChatSend()}
                  title="Send"
                  disabled={aiLoading}
                >
                  <FiSend />
                </button>
              </div>
              {/* Resize handle (only when not maximized) */}
              {!chatMaximized && (
                <div
                  style={{
                    position: 'absolute',
                    right: 2,
                    bottom: 2,
                    width: 24,
                    height: 24,
                    cursor: 'nwse-resize',
                    zIndex: 20,
                    userSelect: 'none',
                    display: chatOpen ? 'block' : 'none',
                  }}
                  onMouseDown={() => setResizing(true)}
                  title="Resize"
                >
                  <svg width="24" height="24" className="text-blue-300" style={{pointerEvents:'none'}}>
                    <polyline points="6,24 24,24 24,6" fill="none" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </div>
              )}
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
          {/* Add buttons for Document Editor and File Upload */}
          <button
            className="flex items-center gap-2 bg-white text-blue-900 font-semibold px-5 py-2 rounded-lg shadow hover:bg-blue-100 transition-all duration-150 border border-blue-200"
            onClick={() => setShowDocumentEditor(true)}
          >
            <FaRegFileAlt className="text-blue-700" />
            Document Editor
          </button>
          <button
            className="flex items-center gap-2 bg-white text-blue-900 font-semibold px-5 py-2 rounded-lg shadow hover:bg-blue-100 transition-all duration-150 border border-blue-200"
            onClick={() => setShowFileUpload(true)}
          >
            <FaRegCommentDots className="text-blue-700" />
            File Upload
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
          {/* Notification Bell with hover/click card */}
          <div className="relative">
            <div className="relative">
              <FiBell
                size={22}
                className="hover:text-blue-300 transition-colors duration-150 cursor-pointer"
                title="Notifications"
                onClick={() => setNotifOpen((prev) => !prev)}
              />
              {/* Notification badge (dot) */}
              {notifications.length > 0 && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
              )}
            </div>
            {/* Notification Card: show if notifOpen */}
            {notifOpen && (
              <div
                className="absolute right-0 mt-2 w-80 bg-white border border-blue-200 rounded-xl shadow-xl z-50 p-4 text-blue-900 text-sm"
                style={{ minWidth: 260 }}
                onMouseEnter={() => setNotifOpen(true)}
                onMouseLeave={() => setNotifOpen(false)}
              >
                <div className="font-semibold text-blue-700 mb-2 flex items-center gap-2">
                  <FiBell className="text-blue-400" /> Notifications
                  {notifications.length > 0 && (
                    <button
                      className="ml-auto text-xs text-blue-500 hover:underline"
                      onClick={handleClearNotifications}
                    >
                      Clear All
                    </button>
                  )}
                </div>
                <div className="divide-y divide-blue-100 max-h-40 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="py-2 text-gray-400 text-center">No notifications</div>
                  ) : (
                    notifications.map((msg, idx) => (
                      <li key={idx}>{msg}</li>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
          {/* Profile Icon */}
          <FiUser
            size={20}
            className="text-blue-200 cursor-pointer"
            title="Profile"
            onClick={() => navigate('/profile')}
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
                        await axios.post(
                          `http://localhost:8000/api/tasks/${activeTask.id}/complete`,
                          { headers: { Authorization: `Bearer ${token}` } }
                        );
                        // Refresh counts and active task after closing
                        const [openRes, completedRes, activeRes, newRes] = await Promise.all([
                          axios.get('http://localhost:8000/api/tasks/?status=open', {
                            headers: { Authorization: `Bearer ${token}` }
                          }),
                          axios.get('http://localhost:8000/api/tasks/?status=completed', {
                            headers: { Authorization: `Bearer ${token}` }
                          }),
                          axios.get('http://localhost:8000/api/tasks/?status=in_progress', {
                            headers: { Authorization: `Bearer ${token}` }
                          }),
                          axios.get('http://localhost:8000/api/tasks/?status=new', {
                            headers: { Authorization: `Bearer ${token}` }
                          }),
                        ]);
                        setOpenCount(openRes.data.length);
                        setCompletedCount(completedRes.data.length);
                        setActiveTask(activeRes.data[0] || null);
                        setNewCount(newRes.data.length);
                        fetchAllTasks();
                        // --- Add notification for completed task ---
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
                        onClick={fetchAIResponse}
                        title="Write with AI"
                        disabled={aiLoading}
                      >
                        <FaRobot className="inline mr-1 text-yellow-300" />
                        {aiLoading ? "Generating..." : "Write with AI"}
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
                <option value="in_progress">In Progress</option>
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
                  // Normalize status and filter value for robust comparison
                  const statusMatch = filterStatus
                    ? (task.status || '').toLowerCase().trim() === filterStatus.toLowerCase().trim()
                    : true;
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
                          : task.status === 'in_progress'
                          ? 'bg-purple-100 text-purple-700'
                          : 'bg-blue-100 text-blue-700'
                        }`}>
                        {task.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                    <div className="flex flex-col gap-2 mt-1">
                      <button
                        className="text-blue-600 text-xs border border-blue-600 px-2 py-1 rounded hover:bg-blue-50 transition-all"
                        onClick={() => navigate(`/tasks/${task.id}/edit`)}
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

      {/* MODAL: Document Editor */}
      {showDocumentEditor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/10 backdrop-blur-sm">
          <div className="bg-white shadow-2xl rounded-xl p-8 w-full max-w-2xl relative animate-modalPop">
            <button
              className="absolute top-3 right-4 text-2xl text-gray-400 hover:text-blue-600 font-bold"
              onClick={() => setShowDocumentEditor(false)}
              aria-label="Close"
              type="button"
            >
              ×
            </button>
            <DocumentEditor onClose={() => setShowDocumentEditor(false)} />
          </div>
        </div>
      )}

      {/* MODAL: File Upload */}
      {showFileUpload && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/10 backdrop-blur-sm">
          <div className="bg-white shadow-2xl rounded-xl p-8 w-full max-w-lg relative animate-modalPop">
            <button
              className="absolute top-3 right-4 text-2xl text-gray-400 hover:text-blue-600 font-bold"
              onClick={() => setShowFileUpload(false)}
              aria-label="Close"
              type="button"
            >
              ×
            </button>
            <Fileupload onClose={() => setShowFileUpload(false)} />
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

