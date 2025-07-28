import React, { useState } from "react";
import axios from "axios";

export default function ResumeUpload() {
  const [file, setFile] = useState(null);
  const [feedback, setFeedback] = useState("");

  const handleSubmit = async () => {
    const formData = new FormData();
    formData.append("resume", file);

    const res = await axios.post("http://localhost:8000/api/upload-resume/", formData);
    setFeedback(res.data.feedback);
  };

  return (
    <div className="p-4">
      <h2>Upload Resume</h2>
      <input type="file" onChange={e => setFile(e.target.files[0])} />
      <button onClick={handleSubmit}>Submit</button>
      <pre class = "resume-upload-response">{feedback}</pre>
    </div>
  );
}
