import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { FiUser, FiMail, FiPhone, FiArrowLeft, FiLogOut, FiEdit, FiSave } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
  const [userInfo, setUserInfo] = useState({
    username: '',
    email: '',
    phone_number: '',
    department: '',
  });
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserInfo = async () => {
      const token = localStorage.getItem('accessToken');
      try {
        const res = await axios.get('http://localhost:8000/users/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setUserInfo(res.data);
      } catch (err) {
        console.error("Failed to fetch user info", err);
      }
      setLoading(false);
    };
    fetchUserInfo();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    navigate('/login');
  };

  const handleInputChange = (e) => {
    setUserInfo({ ...userInfo, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    const token = localStorage.getItem('accessToken');
    try {
      const updatedData = {
        email: userInfo.email,
        phone_number: userInfo.phone_number,
        department: userInfo.department,
      };
      await axios.put('http://localhost:8000/users/me', updatedData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEditMode(false);
      alert('Profile updated successfully');
    } catch (err) {
      console.error("Failed to update profile", err);
      alert('Failed to update profile');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-200 flex flex-col items-center justify-center py-12">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 relative animate-profilePop">
        <button
          className="absolute top-4 left-4 text-blue-500 hover:text-blue-700 text-xl"
          onClick={() => navigate(-1)}
          title="Back"
        >
          <FiArrowLeft />
        </button>

        <div className="flex flex-col items-center">
          <img
            src="https://i.pravatar.cc/120"
            alt="Profile"
            className="w-28 h-28 rounded-full border-4 border-blue-200 shadow-lg mb-4"
          />
          <h2 className="text-2xl font-bold text-blue-800 mb-1">
            @{userInfo.username}
          </h2>
        </div>

        <div className="mt-6 space-y-4">
          {/* Email */}
          <div className="flex items-center gap-3 text-blue-700">
            <FiMail className="text-xl" />
            <span className="font-semibold w-28">Email:</span>
            {editMode ? (
              <input
                type="email"
                name="email"
                value={userInfo.email || ''}
                onChange={handleInputChange}
                className="border border-gray-300 rounded px-2 py-1 text-blue-900 w-full"
              />
            ) : (
              <span className="text-blue-900">{userInfo.email || <span className="text-gray-400">N/A</span>}</span>
            )}
          </div>

          {/* Phone Number */}
          <div className="flex items-center gap-3 text-blue-700">
            <FiPhone className="text-xl" />
            <span className="font-semibold w-28">Phone:</span>
            {editMode ? (
              <input
                type="text"
                name="phone_number"
                value={userInfo.phone_number || ''}
                onChange={handleInputChange}
                className="border border-gray-300 rounded px-2 py-1 text-blue-900 w-full"
              />
            ) : (
              <span className="text-blue-900">{userInfo.phone_number || <span className="text-gray-400">N/A</span>}</span>
            )}
          </div>

          {/* Department */}
          <div className="flex items-center gap-3 text-blue-700">
            <FiUser className="text-xl" />
            <span className="font-semibold w-28">Department:</span>
            {editMode ? (
              <input
                type="text"
                name="department"
                value={userInfo.department || ''}
                onChange={handleInputChange}
                className="border border-gray-300 rounded px-2 py-1 text-blue-900 w-full"
              />
            ) : (
              <span className="text-blue-900">{userInfo.department || <span className="text-gray-400">N/A</span>}</span>
            )}
          </div>
        </div>

        <div className="mt-8 flex justify-between items-center gap-4">
          {editMode ? (
            <>
              <button
                onClick={() => setEditMode(false)}
                className="w-1/2 bg-gray-400 hover:bg-gray-500 text-white font-semibold py-2 rounded-lg shadow"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="w-1/2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg shadow"
              >
                <FiSave className="inline mr-2" /> Save
              </button>
            </>
          ) : (
            <button
              onClick={() => setEditMode(true)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg shadow"
            >
              <FiEdit className="inline mr-2" /> Edit Profile
            </button>
          )}
        </div>

        <button
          className="mt-4 w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2 rounded-lg shadow"
          onClick={handleLogout}
        >
          <FiLogOut className="inline mr-2" /> Logout
        </button>

        {loading && (
          <div className="absolute inset-0 bg-white/70 flex items-center justify-center rounded-2xl">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-400"></div>
          </div>
        )}
      </div>

      <style>
        {`
          @keyframes profilePop {
            0% { opacity: 0; transform: scale(0.9);}
            100% { opacity: 1; transform: scale(1);}
          }
          .animate-profilePop {
            animation: profilePop 0.3s cubic-bezier(0.4,0,0.2,1);
          }
        `}
      </style>
    </div>
  );
};

export default Profile;
