import { useState } from 'react';
import './App.css';
import ResumeUpload from './ResumeUpload.jsx';
import resumeIcon from './assets/resume-icon-png-19036.png';

function App() {
  return (
    <div className="app-container">
      {/* Header Section */}
      <header className="header">
        <div className="header-content">
          <img src={resumeIcon} alt="Resume Icon" className="resume-icon" />
          <h1 className="title">Resume Reviewer</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="main">
        <div className="content">
          {/* Description */}
          <div className="description">
            <p>
              Upload your resume and get instant feedback to improve it
            </p>
          </div>

          {/* Resume Upload Container */}
          <div className="resume-upload-container">
            <ResumeUpload />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
