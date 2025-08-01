import React, { useState, useRef, useEffect } from 'react';
import { Upload, Send, FileText, MessageCircle, Loader2, Trash2, Download, Info, CheckSquare, Square } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import ReactMarkdown from 'react-markdown';
import axios from 'axios';
import config from './config';
import './App.css';

function App() {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedDocuments, setUploadedDocuments] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedDocuments, setSelectedDocuments] = useState([]);
  const [userId] = useState(`user_${Date.now()}`); // Simple user ID generation
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Load existing documents for this user
    loadUserDocuments();
  }, []);

  const loadUserDocuments = async () => {
    try {
      const response = await axios.get(`${config.API_BASE_URL}/upload/documents/${userId}`);
      setUploadedDocuments(response.data.documents || []);
    } catch (error) {
      console.error('Error loading documents:', error);
    }
  };

  const onDrop = async (acceptedFiles) => {
    setIsUploading(true);
    
    try {
      const uploadPromises = acceptedFiles.map(async (file) => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('user_id', userId);
        
        const response = await axios.post(`${config.API_BASE_URL}/upload`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        
        return {
          id: response.data.filename,
          name: file.name,
          size: file.size,
          type: file.type,
          status: 'processing'
        };
      });
      
      const newFiles = await Promise.all(uploadPromises);
      setUploadedDocuments(prev => [...prev, ...newFiles]);
      
      // Add welcome message
      setMessages(prev => [...prev, {
        id: Date.now(),
        type: 'system',
        content: `📄 Uploaded ${acceptedFiles.length} file(s): ${acceptedFiles.map(f => f.name).join(', ')}. Processing in background...`
      }]);

      // Poll for document updates
      setTimeout(loadUserDocuments, 2000);
      
    } catch (error) {
      console.error('Upload error:', error);
      setMessages(prev => [...prev, {
        id: Date.now(),
        type: 'system',
        content: `❌ Error uploading files: ${error.response?.data?.detail || error.message}`
      }]);
    } finally {
      setIsUploading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: config.ALLOWED_FILE_TYPES
  });

  const sendMessage = async () => {
    if (!inputMessage.trim()) return;
    
    // Check if documents are uploaded
    if (uploadedDocuments.length === 0) {
      setMessages(prev => [...prev, {
        id: Date.now(),
        type: 'system',
        content: '📄 Please upload some documents first before asking questions.'
      }]);
      return;
    }
    
    // Check if documents are selected
    if (selectedDocuments.length === 0) {
      setMessages(prev => [...prev, {
        id: Date.now(),
        type: 'system',
        content: '📋 Please select one or more documents to search in before asking questions.'
      }]);
      return;
    }

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputMessage
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await axios.post(`${config.API_BASE_URL}/query`, {
        user_id: userId,
        query: inputMessage,
        doc_ids: selectedDocuments,
        top_k: 5
      });
      
      const aiMessage = {
        id: Date.now() + 1,
        type: 'ai',
        content: response.data.answer,
        sources: response.data.sources || []
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Query error:', error);
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        type: 'system',
        content: `❌ Error getting response: ${error.response?.data?.detail || error.message}`
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const deleteDocument = async () => {
    try {
      await axios.delete(`${config.API_BASE_URL}/upload/documents/${userId}`);
      setUploadedDocuments([]);
      setSelectedDocuments([]);
      setMessages(prev => [...prev, {
        id: Date.now(),
        type: 'system',
        content: '🗑️ All documents deleted successfully.'
      }]);
    } catch (error) {
      console.error('Delete error:', error);
      setMessages(prev => [...prev, {
        id: Date.now(),
        type: 'system',
        content: `❌ Error deleting documents: ${error.response?.data?.detail || error.message}`
      }]);
    }
  };

  const toggleDocumentSelection = (docId) => {
    setSelectedDocuments(prev => 
      prev.includes(docId) 
        ? prev.filter(id => id !== docId)
        : [...prev, docId]
    );
  };

  const selectAllDocuments = () => {
    const allDocIds = uploadedDocuments.map(doc => doc.doc_id || doc.id);
    setSelectedDocuments(allDocIds);
  };

  const deselectAllDocuments = () => {
    setSelectedDocuments([]);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <div className="creator-section">
            <button className="creator-btn" onClick={() => window.open('mailto:shyampethakamsetty6@gmail.com', '_blank')}>
              <div className="creator-info">
                <span className="creator-name">Shyam Pethakamsetty</span>
                <span className="creator-email">shyampethakamsetty6@gmail.com</span>
              </div>
            </button>
          </div>
          <div className="header-main">
            <h1>🤖 Chat with Your Docs</h1>
            <p>Upload documents and ask questions powered by AI</p>
          </div>
        </div>
      </header>

      <div className="main-container">
        {/* Document Management Panel */}
        <div className="documents-panel">
          <div className="panel-header">
            <h3>📚 Documents</h3>
            <button 
              onClick={deleteDocument} 
              className="delete-btn"
              disabled={uploadedDocuments.length === 0}
            >
              <Trash2 size={16} />
              Clear All
            </button>
          </div>

          {/* Upload Area */}
          <div 
            {...getRootProps()} 
            className={`upload-area ${isDragActive ? 'drag-active' : ''}`}
          >
            <input {...getInputProps()} />
            {isUploading ? (
              <div className="upload-loading">
                <Loader2 className="spin" size={24} />
                <p>Processing...</p>
              </div>
            ) : (
              <div className="upload-content">
                <Upload size={32} />
                <p>Drop files here or click to upload</p>
                <p className="upload-hint">Supports PDF, DOCX, TXT, MD</p>
              </div>
            )}
          </div>

          {/* Document Selection Controls */}
          {uploadedDocuments.length > 0 && (
            <div className="selection-controls">
              <button 
                onClick={selectAllDocuments}
                className="select-all-btn"
                disabled={selectedDocuments.length === uploadedDocuments.length}
              >
                <CheckSquare size={14} />
                Select All
              </button>
              <button 
                onClick={deselectAllDocuments}
                className="deselect-all-btn"
                disabled={selectedDocuments.length === 0}
              >
                <Square size={14} />
                Deselect All
              </button>
            </div>
          )}

          {/* Document List */}
          <div className="document-list">
            {uploadedDocuments.map((doc) => (
              <div 
                key={doc.doc_id || doc.id} 
                className={`document-item ${selectedDocuments.includes(doc.doc_id || doc.id) ? 'selected' : ''}`}
                onClick={() => toggleDocumentSelection(doc.doc_id || doc.id)}
              >
                <div className="document-info">
                  <FileText size={16} />
                  <span className="document-name">{doc.filename || doc.name}</span>
                  <span className="document-chunks">({doc.total_chunks || 0} chunks)</span>
                </div>
                <div className="document-meta">
                  {doc.size && <span>{formatFileSize(doc.size)}</span>}
                </div>
              </div>
            ))}
          </div>

          {selectedDocuments.length > 0 && (
            <div className="selection-info">
              <Info size={14} />
              <span>{selectedDocuments.length} document(s) selected</span>
            </div>
          )}
        </div>

        {/* Chat Interface */}
        <div className="chat-container">
          <div className="chat-header">
            <h3>
              <MessageCircle size={20} />
              Chat
            </h3>
          </div>
          <div className="messages">
            {messages.length === 0 ? (
              <div className="welcome-message">
                <MessageCircle size={48} />
                <h3>Welcome to Chat with Your Docs!</h3>
                <p>Upload some documents and start asking questions.</p>
              </div>
            ) : (
              messages.map((message) => (
                <div key={message.id} className={`message ${message.type}`}>
                  <div className="message-content">
                    <ReactMarkdown>{message.content}</ReactMarkdown>
                    
                    {/* Show sources for AI responses */}
                    {message.sources && message.sources.length > 0 && (
                      <div className="sources">
                        <h4>📖 Sources:</h4>
                        {message.sources.map((source, index) => (
                          <div key={index} className="source-item">
                            <strong>{source.filename}</strong>
                            <p>{source.text}</p>
                            {source.similarity && (
                              <span className="similarity">
                                Relevance: {(source.similarity * 100).toFixed(1)}%
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
            
            {isLoading && (
              <div className="message ai">
                <div className="message-content">
                  <div className="loading-indicator">
                    <Loader2 className="spin" size={20} />
                    <span>Thinking...</span>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          <div className="input-container">
            <div className="input-wrapper">
              <textarea
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask a question about your documents..."
                disabled={uploadedDocuments.length === 0 || isLoading}
                rows={1}
              />
              <button 
                onClick={sendMessage}
                disabled={!inputMessage.trim() || uploadedDocuments.length === 0 || isLoading}
                className="send-button"
              >
                <Send size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;

