// src/components/FileUpload.jsx
import React, { useState } from 'react';
import axios from 'axios';

const FileUpload = ({ onUploadSuccess, onClose }) => {
    const [uploadMsg, setUploadMsg] = useState('');
    const [isError, setIsError] = useState(false);

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await axios.post('http://localhost:8000/api/files/upload', formData);
            setUploadMsg('Upload successful!');
            setIsError(false);
            if (onUploadSuccess) onUploadSuccess(res.data.filename);
            setTimeout(() => {
                setUploadMsg('');
                if (onClose) onClose();
            }, 1200);
        } catch (error) {
            let msg = 'Upload failed';
            if (error.response?.data?.detail) {
                msg += ': ' + error.response.data.detail;
            }
            setUploadMsg(msg);
            setIsError(true);
            console.error("Upload failed", error);
        }
    };
    return (
        <div>
            <input type="file" onChange={handleFileChange} />
            {uploadMsg && (
                <div className={`mt-2 ${isError ? 'text-red-600' : 'text-green-600'}`}>
                    {uploadMsg}
                </div>
            )}
            {onClose && (
                <button className="mt-4 px-4 py-2 bg-gray-200 rounded" onClick={onClose}>
                    Close
                </button>
            )}
        </div>
    );
};
export default FileUpload;