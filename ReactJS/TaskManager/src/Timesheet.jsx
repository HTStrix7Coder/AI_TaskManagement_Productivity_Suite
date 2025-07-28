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
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">Task</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">Start</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">End</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">Duration</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {entries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-800">{entry.task}</td>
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

                  let minTime = null, maxTime = null;
                  entries.forEach(entry => {
                    const start = new Date(entry.start_time);
                    const end = new Date(entry.end_time);
                    if (!minTime || start < minTime) minTime = start;
                    if (!maxTime || end > maxTime) maxTime = end;
                  });

                  const minHour = minTime ? minTime.getHours() : 0;
                  const maxHour = maxTime ? maxTime.getHours() + 1 : 24;
                  const totalMinutes = (maxHour - minHour) * 60;

                  const getMinutes = (date) =>
                    (date.getHours() - minHour) * 60 + date.getMinutes();

                  const timeLabels = [];
                  for (let h = minHour; h <= maxHour; h++) {
                    timeLabels.push(h.toString().padStart(2, '0') + ':00');
                  }
                  console.log('Hello',timeLabels);
                  return (
                    <div>
                      {/* X axis time labels */}
                      <div
                        className="flex text-xs text-gray-400 mb-2 sticky top-0 bg-white z-10"
                        style={{
                          minWidth: minWidthPerHour * (maxHour - minHour + 1) + 128,
                          height: '20px'
                        }}
                      >
                        <div className="w-32" /> {/* Use Tailwind w-32 for date column space */}
                        {timeLabels.map((label) => (
                          <div key={label} style={{ width: minWidthPerHour, textAlign: 'center' }}>{label}</div>
                        ))}
                      </div>

                      {/* Gantt rows */}
                      <div className="space-y-3">
                        {Object.keys(byDate).sort().map(dateStr => (
                          <div key={dateStr} className="flex items-center">
                            <div className="w-32 text-xs text-gray-700 font-semibold">
                              {new Date(dateStr).toLocaleDateString()}
                            </div>
                            <div
                              className="relative flex-1 h-8"
                              style={{ minWidth: minWidthPerHour * (maxHour - minHour + 1) }}
                            >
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
                                    }}
                                    title={`Task: ${entry.task} (${start.toLocaleTimeString()} - ${end.toLocaleTimeString()})`}
                                  >
                                    <span className="text-white text-xs pl-2 font-semibold truncate">
                                      {entry.task}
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
