import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { uploadPPT } from '../services/api';
import { useQuiz } from '../context/QuizContext';

export default function Upload() {
  const { state, dispatch } = useQuiz();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const dropZoneRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewText, setPreviewText] = useState('');

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      validateAndSetFile(files[0]);
    }
  };

  const handleFileSelect = (e) => {
    const files = e.target.files;
    if (files.length > 0) {
      validateAndSetFile(files[0]);
    }
  };

  const validateAndSetFile = (file) => {
    const validTypes = [
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    ];
    const validExtensions = ['.ppt', '.pptx'];
    const ext = '.' + file.name.split('.').pop().toLowerCase();

    if (!validTypes.includes(file.type) && !validExtensions.includes(ext)) {
      toast.error('Invalid file type. Please upload a .ppt or .pptx file.');
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      toast.error('File size exceeds 50MB limit.');
      return;
    }

    setSelectedFile(file);
    dispatch({ type: 'SET_FILE', payload: file });
    toast.success(`Selected: ${file.name}`);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error('Please select a file first.');
      return;
    }

    dispatch({ type: 'SET_UPLOADING', payload: true });

    try {
      const result = await uploadPPT(selectedFile, (progress) => {
        dispatch({ type: 'SET_UPLOAD_PROGRESS', payload: progress });
      });

      if (result.success) {
        dispatch({ type: 'SET_EXTRACTED_DATA', payload: result.data });
        setPreviewText(result.data.fullText.substring(0, 500));
        toast.success(`Successfully extracted ${result.data.slideCount} slides!`);
        navigate('/configure');
      } else {
        throw new Error(result.error || 'Upload failed');
      }
    } catch (error) {
      const errorMsg = error.response?.data?.error || error.message || 'Failed to upload file';
      dispatch({ type: 'SET_UPLOAD_ERROR', payload: errorMsg });
      toast.error(errorMsg);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Upload Your <span className="gradient-text">Presentation</span>
          </h1>
          <p className="text-gray-400 text-lg">
            Drag and drop your PowerPoint file below, or click to browse.
          </p>
        </motion.div>

        {/* Upload Area */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div
            ref={dropZoneRef}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => !selectedFile && fileInputRef.current?.click()}
            className={`card text-center cursor-pointer transition-all duration-300 ${
              dragActive
                ? 'border-primary-500 bg-primary-500/10'
                : selectedFile
                ? 'border-green-500/50 bg-green-500/5'
                : 'hover:border-primary-500/30'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".ppt,.pptx"
              onChange={handleFileSelect}
              className="hidden"
            />

            {!selectedFile ? (
              <div className="py-12">
                <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-primary-500/20 to-accent-500/20 border border-primary-500/10 flex items-center justify-center">
                  <svg className="w-10 h-10 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-2">
                  {dragActive ? 'Drop your file here' : 'Drag & drop your PPT file'}
                </h3>
                <p className="text-gray-500 mb-4">or click to browse</p>
                <p className="text-gray-600 text-sm">Supports .ppt and .pptx files up to 50MB</p>
              </div>
            ) : (
              <div className="py-8">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/10 flex items-center justify-center">
                  <svg className="w-8 h-8 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold mb-1">{selectedFile.name}</h3>
                <p className="text-gray-500 text-sm mb-4">{formatFileSize(selectedFile.size)}</p>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedFile(null);
                    dispatch({ type: 'SET_FILE', payload: null });
                  }}
                  className="text-sm text-red-400 hover:text-red-300 transition-colors"
                >
                  Remove file
                </button>
              </div>
            )}
          </div>
        </motion.div>

        {/* Upload Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-8 text-center"
        >
          {state.isUploading ? (
            <div className="card p-6 max-w-md mx-auto">
              <div className="flex items-center gap-4 mb-4">
                <div className="loading-spinner w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full" />
                <span className="text-gray-400">Uploading and extracting content...</span>
              </div>
              <div className="w-full bg-white/5 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-primary-500 to-accent-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${state.uploadProgress}%` }}
                />
              </div>
              <p className="text-sm text-gray-500 mt-2">{state.uploadProgress}%</p>
            </div>
          ) : (
            <button
              onClick={handleUpload}
              disabled={!selectedFile}
              className="btn-primary text-lg px-10 py-4 inline-flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
              Upload & Extract
            </button>
          )}
        </motion.div>

        {/* Preview */}
        {previewText && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8"
          >
            <div className="card">
              <div className="flex items-center gap-2 mb-4">
                <svg className="w-5 h-5 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="font-semibold">Content Preview</h3>
              </div>
              <div className="bg-white/5 rounded-xl p-4 max-h-60 overflow-y-auto">
                <pre className="text-sm text-gray-400 whitespace-pre-wrap font-sans">{previewText}...</pre>
              </div>
            </div>
          </motion.div>
        )}

        {/* Error display */}
        {state.uploadError && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6"
          >
            <div className="card border-red-500/30 bg-red-500/5">
              <div className="flex items-center gap-3">
                <svg className="w-5 h-5 text-red-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-red-400 text-sm">{state.uploadError}</p>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}