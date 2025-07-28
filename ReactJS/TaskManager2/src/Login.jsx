import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
  e.preventDefault();
  setError('');
  try {
    const params = new URLSearchParams();
    params.append('username', username);
    params.append('password', password);

    const res = await axios.post('http://localhost:8000/token', params.toString(), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });
    const token = res.data.access_token;
    localStorage.setItem('accessToken', token);

    toast.success('Login successful!', { /* your toast options */ });
    setTimeout(() => {
      if (onLogin) onLogin();
      navigate('/home');
    }, 2000);
  } catch (err) {
    console.error('Login error:', err.response?.data || err.message);
    setError(err.response?.data?.detail || 'Invalid credentials');
  }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-sky-100 via-indigo-100 to-pink-100">
      <ToastContainer />
      {/* Header */}
      <div className="bg-gradient-to-r from-red-400 via-blue-500 to-yellow-400 text-white px-8 py-6 rounded-xl shadow-xl text-4xl font-extrabold tracking-wide border-4 border-white mb-10">
        Welcome to <span className="text-yellow-200">Task Management</span>
      </div>

      {/* Login Box */}
      <div className="w-full max-w-sm bg-white p-8 rounded-2xl shadow-lg border border-gray-200">
        <h2 className="text-2xl font-bold text-center text-gray-700 mb-6">Login to your account</h2>
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-gray-600 font-semibold mb-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
              placeholder="Enter your username"
              required
            />
          </div>
          <div>
            <label className="block text-gray-600 font-semibold mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 outline-none"
              placeholder="Enter your password"
              required
            />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-all font-semibold shadow-md"
          >
            Login
          </button>
        </form>
      </div>
      <p className="text-center text-sm mt-4">
        Don't have an account?{' '}
          <span onClick={() => navigate('/signup')}
          className="text-blue-600 cursor-pointer font-semibold hover:underline">
        Sign Up
        </span>
        </p>
    </div>
  );
}
export default Login;
