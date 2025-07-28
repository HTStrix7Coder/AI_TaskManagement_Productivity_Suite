import React, { useEffect, useState } from 'react';
import axios from 'axios';
import LiveDateTime from './LiveTimeDate.jsx';
import { useNavigate } from 'react-router-dom';
import { FiFolder, FiCheckSquare, FiBell, FiClock, FiMapPin, FiLogOut, FiUser, FiFileText } from 'react-icons/fi';
import { FaRegStar, FaRegClock } from 'react-icons/fa';

const Timesheet = () => {
  const [entries, setEntries] = useState([]);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    navigate('/login');
  };

  useEffect(() => {
    const fetchEntries = async () => {
      const token = localStorage.getItem('accessToken');
      try {
        const res = await axios.get('http://localhost:8000/api/timesheet/', {
          headers: { Authorization: `Token ${token}` }
        });
        setEntries(res.data);
      } catch (err) {
        console.error('Error fetching timesheets:', err);
      }
    };
    fetchEntries();
  }, []);

  const formatDateTime = (dt) => new Date(dt).toLocaleString();
  const formatDuration = (secs) => `${Math.floor(secs / 60)} min ${secs % 60} sec`;

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      {/* Blue top bar */}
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

      <div className="p-8">
        <div className="flex items-center gap-2 mb-6">
          <FiClock size={28} className="text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-800">Task Timesheet Log</h2>
        </div>

        {entries.length === 0 ? (
          <p className="text-gray-500 text-center mt-12">No time entries found.</p>
        ) : (
          <div className="overflow-x-auto shadow-md rounded-lg">
            <table className="min-w-full divide-y divide-gray-200 bg-white">
              <thead className="bg-blue-600 text-white">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">Task ID</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">Task Name</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">Start</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">End</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">Duration</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {entries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-800">{entry.task_id || '—'}</td>
                    <td className="px-6 py-4 text-sm text-gray-800">
                      {entry.task_name || entry.task?.name || entry.task || '—'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{formatDateTime(entry.start_time)}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{formatDateTime(entry.end_time)}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{formatDuration(entry.duration)}</td>
                    <td className="px-6 py-4 text-sm text-gray-700 italic flex items-center gap-2">
                      <FiFileText className="text-blue-400" /> {entry.notes || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {entries.length > 0 && (
          <div className="mt-12">
            <h3 className="text-lg font-semibold mb-4 text-blue-700 flex items-center gap-2">
              <FiClock /> Gantt Chart View
            </h3>
            <div
              className="overflow-x-auto bg-white rounded-lg shadow p-4"
              style={{ maxHeight: 420, overflowY: 'auto' }}
            >
              <div className="relative">
                {(() => {
                  const minWidthPerHour = 60;

                  const byDate = {};
                  entries.forEach(entry => {
                    const dateStr = new Date(entry.start_time).toISOString().slice(0, 10);
                    if (!byDate[dateStr]) byDate[dateStr] = [];
                    byDate[dateStr].push(entry);
                  });

                  // Show 00:00 to 23:00 (12:00 AM), grid lines till 12:00 AM only
                  const minHour = 0;
                  const maxHour = 23;
                  const totalMinutes = (maxHour + 1 - minHour) * 60;

                  const getMinutes = (date) =>
                    (date.getHours() - minHour) * 60 + date.getMinutes();

                  // 12-hour format with AM/PM, wider label cell, AM/PM inline
                  const timeLabels = [];
                  for (let h = minHour; h <= maxHour + 1; h++) {
                    let hour = h % 12 === 0 ? 12 : h % 12;
                    let ampm = h < 12 || h === 24 ? 'AM' : 'PM';
                    if (h === 24) hour = 12;
                    timeLabels.push(`${hour}:00 ${ampm}`);
                  }
                  return (
                    <div>
                      {/* X axis time labels */}
                      <div
                        className="flex text-xs text-gray-400 mb-2 sticky top-0 bg-white z-10"
                        style={{
                          minWidth: minWidthPerHour * (maxHour + 2) + 128,
                          height: '24px',
                          borderBottom: '1px solid #e5e7eb'
                        }}
                      >
                        <div className="w-32" />
                        {timeLabels.map((label, idx) => (
                          <div
                            key={label + idx}
                            style={{
                              width: minWidthPerHour + 10,
                              textAlign: 'center',
                              borderLeft: idx === 0 ? 'none' : '1px solid #e5e7eb',
                              borderRight: '1px solid #e5e7eb',
                              height: '100%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              background: '#fff',
                              position: 'relative'
                            }}
                            className="font-bold text-sm text-black"
                          >
                            {label}
                            {/* Expander/handle between grids except last */}
                            {idx !== timeLabels.length - 1 && (
                              <span
                                style={{
                                  position: 'absolute',
                                  right: '-8px',
                                  top: '50%',
                                  transform: 'translateY(-50%)',
                                  width: '16px',
                                  height: '24px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  pointerEvents: 'none', // Make it non-interactive
                                  zIndex: 2
                                }}
                              >
                                <svg width="10" height="20" viewBox="0 0 10 20" fill="none">
                                  <rect x="4" y="4" width="2" height="12" rx="1" fill="#d1d5db"/>
                                  <rect x="7" y="7" width="2" height="6" rx="1" fill="#d1d5db"/>
                                  <rect x="1" y="7" width="2" height="6" rx="1" fill="#d1d5db"/>
                                </svg>
                              </span>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Gantt rows with vertical grid lines */}
                      <div className="space-y-3">
                        {Object.keys(byDate).sort().map(dateStr => (
                          <div key={dateStr} className="flex items-center">
                            <div className="w-32 text-xs text-gray-700 font-semibold">
                              {new Date(dateStr).toLocaleDateString()}
                            </div>
                            <div
                              className="relative flex-1 h-8"
                              style={{
                                minWidth: minWidthPerHour * (maxHour + 2),
                                background:
                                  `repeating-linear-gradient(
                                    to right,
                                    #f3f4f6 0px,
                                    #f3f4f6 1px,
                                    transparent 1px,
                                    transparent ${minWidthPerHour + 10}px
                                  )`
                              }}
                            >
                              {/* Vertical grid lines till 12:00 AM only */}
                              {Array.from({ length: maxHour + 2 }).map((_, idx) => (
                                <div
                                  key={idx}
                                  style={{
                                    position: 'absolute',
                                    left: `${(idx * (minWidthPerHour + 10))}px`,
                                    top: 0,
                                    bottom: 0,
                                    width: '1px',
                                    background: '#e5e7eb',
                                    zIndex: 0
                                  }}
                                />
                              ))}
                              {/* Expander/handle between grids */}
                              {Array.from({ length: maxHour + 1 }).map((_, idx) => (
                                <span
                                  key={idx}
                                  style={{
                                    position: 'absolute',
                                    left: `${((idx + 1) * (minWidthPerHour + 10)) - 8}px`,
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    width: '16px',
                                    height: '24px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    pointerEvents: 'none', // Make it non-interactive
                                    zIndex: 2
                                  }}
                                >
                                  <svg width="10" height="20" viewBox="0 0 10 20" fill="none">
                                    <rect x="4" y="4" width="2" height="12" rx="1" fill="#d1d5db"/>
                                    <rect x="7" y="7" width="2" height="6" rx="1" fill="#d1d5db"/>
                                    <rect x="1" y="7" width="2" height="6" rx="1" fill="#d1d5db"/>
                                  </svg>
                                </span>
                              ))}
                              {/* Task bars */}
                              {byDate[dateStr].map((entry) => {
                                const start = new Date(entry.start_time);
                                const end = new Date(entry.end_time);
                                const left = (getMinutes(start) / totalMinutes) * 100;
                                const width = (Math.max(getMinutes(end) - getMinutes(start), 5) / totalMinutes) * 100;
                                return (
                                  <div
                                    key={entry.id}
                                    className="absolute h-7 rounded bg-blue-400 hover:bg-blue-600 transition-all duration-150 shadow flex items-center"
                                    style={{
                                      left: `${left}%`,
                                      width: `${width}%`,
                                      minWidth: 40,
                                      top: 0,
                                      zIndex: 1
                                    }}
                                    title={`Task ID: ${entry.task_id || '—'} | Task: ${entry.task?.name || entry.task || '—'} (${start.toLocaleTimeString()} - ${end.toLocaleTimeString()})`}
                                  >
                                    <span className="text-white text-xs pl-2 font-semibold truncate">
                                      {entry.task_id ? `${entry.task_id} ` : ''}
                                      {entry.task_name || entry.task?.name || entry.task || '—'}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
export default Timesheet;
