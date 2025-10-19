import React, { useState, useEffect } from 'react';
import { Editor } from '@tinymce/tinymce-react';
import axios from 'axios';

const DocumentEditor = ({ filename: initialFilename, onClose }) => {
  const [content, setContent] = useState('');
  const [filename, setFilename] = useState(initialFilename || '');
  const [fileList, setFileList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalSize, setModalSize] = useState({ width: 1000, height: 700 });
  const [isResizing, setIsResizing] = useState(false);
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0 });
  const [resizeDirection, setResizeDirection] = useState('');

  useEffect(() => {
    axios
      .get('http://localhost:8000/api/files/list')
      .then(res => setFileList(res.data.files || []))
      .catch(() => setFileList([]));
  }, []);

  useEffect(() => {
    if (!filename) return;
    
    setLoading(true);
    axios
      .get(`http://localhost:8000/api/files/content/${filename}`)
      .then(res => setContent(res.data.content))
      .catch(err => console.error('Failed to fetch content', err))
      .finally(() => setLoading(false));
  }, [filename]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isResizing) return;
      
      const deltaX = e.clientX - resizeStart.x;
      const deltaY = e.clientY - resizeStart.y;
      
      // Get the parent modal element and resize it instead
      const modalElement = document.querySelector('[style*="position: fixed"]') || 
                          document.querySelector('[class*="modal"]') ||
                          e.target.closest('[data-modal]');
      
      if (modalElement) {
        const currentWidth = modalElement.offsetWidth;
        const currentHeight = modalElement.offsetHeight;
        
        let newWidth = currentWidth;
        let newHeight = currentHeight;
        
        // Apply resize based on direction
        if (resizeDirection.includes('right')) {
          newWidth = Math.max(400, currentWidth + deltaX);
        }
        if (resizeDirection.includes('bottom')) {
          newHeight = Math.max(300, currentHeight + deltaY);
        }
        
        modalElement.style.width = newWidth + 'px';
        modalElement.style.height = newHeight + 'px';
      }
      
      setResizeStart({ x: e.clientX, y: e.clientY });
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      setResizeDirection('');
    };

    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = resizeDirection === 'right' ? 'ew-resize' : 
                                   resizeDirection === 'bottom' ? 'ns-resize' : 
                                   'nw-resize';
      document.body.style.userSelect = 'none';
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizing, resizeStart, resizeDirection]);

  const handleResizeStart = (direction) => (e) => {
    e.preventDefault();
    setIsResizing(true);
    setResizeDirection(direction);
    setResizeStart({ x: e.clientX, y: e.clientY });
  };

  const handleSave = () => {
    axios
      .post(`http://localhost:8000/api/files/save/${filename}`, { content })
      .then(() => alert('Saved!'))
      .catch(err => console.error('Failed to save', err));
  };

  return (
    <div 
      style={{ 
        padding: '20px', 
        width: '100%',
        height: '100%',
        position: 'relative',
        boxSizing: 'border-box'
      }}
    >
      {/* Resize handles */}
      {/* Bottom-right corner resize */}
      <div
        onMouseDown={handleResizeStart('bottom-right')}
        style={{
          position: 'absolute',
          bottom: '5px',
          right: '5px',
          width: '20px',
          height: '20px',
          cursor: 'nw-resize',
          background: 'linear-gradient(-45deg, transparent 0%, transparent 40%, #666 40%, #666 60%, transparent 60%)',
          zIndex: 1000
        }}
        title="Drag to resize both directions"
      />
      
      {/* Right edge resize */}
      <div
        onMouseDown={handleResizeStart('right')}
        style={{
          position: 'absolute',
          top: '20px',
          right: '0px',
          width: '8px',
          height: 'calc(100% - 40px)',
          cursor: 'ew-resize',
          backgroundColor: 'transparent',
          zIndex: 999
        }}
        title="Drag to resize width"
      />
      
      {/* Bottom edge resize */}
      <div
        onMouseDown={handleResizeStart('bottom')}
        style={{
          position: 'absolute',
          bottom: '0px',
          left: '20px',
          width: 'calc(100% - 40px)',
          height: '8px',
          cursor: 'ns-resize',
          backgroundColor: 'transparent',
          zIndex: 999
        }}
        title="Drag to resize height"
      />
      
      {onClose && (
        <button 
          className="mb-4 px-4 py-2 bg-gray-200 rounded hover:bg-gray-300" 
          onClick={onClose}
        >
          Close
        </button>
      )}
      
      {!filename ? (
        <div>
          <label className="block mb-2 font-semibold">
            Select a file to edit:
          </label>
          <select
            className="border px-2 py-1 rounded"
            onChange={e => setFilename(e.target.value)}
            defaultValue=""
          >
            <option value="" disabled>
              Select file...
            </option>
            {fileList.map(f => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <div>
          <div className="mb-2 font-semibold">
            Editing: {filename}
          </div>
          
          {loading ? (
            <div>Loading...</div>
          ) : (
            <>
              <Editor
                apiKey="zszmzirbs47ws6vsxztn3zy371iwjze4chf9l6irs7ntdpz1"
                value={content}
                onEditorChange={setContent}
                init={{
                  height: 400,
                  width: '100%',
                  menubar: true,
                  plugins: 'anchor autolink charmap codesample emoticons image link lists media searchreplace table visualblocks wordcount',
                  toolbar: 'undo redo | blocks fontfamily fontsize | bold italic underline strikethrough | link image media table | align lineheight | numlist bullist indent outdent | emoticons charmap | removeformat',
                  resize: true,
                  branding: false,
                }}
              />
              <button 
                onClick={handleSave} 
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded"
              >
                Save Document
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default DocumentEditor;