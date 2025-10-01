import React, { useState, useEffect, useRef } from 'react';
import { chatAPI } from '../services/api';

const Chat = () => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [currentChat, setCurrentChat] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    fetchChatHistory();
  }, []);

  const fetchChatHistory = async () => {
    try {
      const response = await chatAPI.getHistory();
      const chats = response?.data?.data?.chats || [];
      setChatHistory(chats);
    } catch (error) {
      console.error('Failed to fetch chat history:', error);
      setChatHistory([]); // Set empty array on error
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || loading) return;

    const userMessage = {
      role: 'user',
      content: inputMessage,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setLoading(true);

    try {
      const response = await chatAPI.sendMessage(inputMessage);
      const chat = response?.data?.data?.chat;
      
      if (chat) {
        // Update messages with the complete chat
        setMessages(chat.messages || []);
        setCurrentChat(chat);
      }
      
      // Refresh chat history
      fetchChatHistory();
    } catch (error) {
      console.error('Failed to send message:', error);
      // Remove the user message if sending failed
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = async () => {
    if (window.confirm('Are you sure you want to clear all chat history? This action cannot be undone.')) {
      try {
        setLoading(true);
        console.log('Attempting to clear chat history...');
        
        const response = await chatAPI.clearHistory();
        console.log('Clear history response:', response);
        
        if (response.data.success) {
          setMessages([]);
          setCurrentChat(null);
          setChatHistory([]);
          
          // Show success message
          console.log('Chat history cleared successfully');
          alert('Chat history cleared successfully!');
        } else {
          console.error('Clear history failed:', response.data.message);
          alert(`Failed to clear chat history: ${response.data.message}`);
        }
      } catch (error) {
        console.error('Failed to clear history:', error);
        console.error('Error details:', error.response?.data);
        const errorMessage = error.response?.data?.message || error.message || 'Unknown error occurred';
        alert(`Failed to clear chat history: ${errorMessage}`);
      } finally {
        setLoading(false);
      }
    }
  };

  const selectChat = (chat) => {
    setCurrentChat(chat);
    setMessages(chat?.messages || []);
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getUserInitials = (name) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';
  };

  return (
    <div className="chat-container">
      {/* Chat Sidebar */}
      <div className="chat-sidebar">
        <div className="chat-sidebar-header">
          <h3>Chat History</h3>
          <button 
            onClick={handleClearHistory}
            className="btn btn-danger"
            style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
            disabled={loading}
          >
            {loading ? 'Clearing...' : 'Clear All'}
          </button>
        </div>
        <div className="chat-history">
          {(!chatHistory || chatHistory.length === 0) ? (
            <p style={{ textAlign: 'center', color: '#666', marginTop: '2rem' }}>
              No chat history yet. Start a conversation!
            </p>
          ) : (
            chatHistory.map((chat) => (
              <div
                key={chat._id}
                className={`chat-history-item ${currentChat?._id === chat._id ? 'active' : ''}`}
                onClick={() => selectChat(chat)}
              >
                <h4>{chat.title || 'New Chat'}</h4>
                <p>{new Date(chat.updatedAt).toLocaleDateString()}</p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Chat Main */}
      <div className="chat-main">
        <div className="chat-messages">
          {(!messages || messages.length === 0) ? (
            <div style={{ textAlign: 'center', marginTop: '2rem', color: '#666' }}>
              <h3>Welcome to AI Chatbot!</h3>
              <p>Start a conversation by typing a message below.</p>
            </div>
          ) : (
            messages.map((message, index) => (
              <div key={index} className={`message ${message.role}`}>
                {message.role === 'assistant' && (
                  <div className="message-avatar">AI</div>
                )}
                <div className="message-content">
                  {message.content}
                  <div className="message-time">
                    {formatTime(message.timestamp)}
                  </div>
                </div>
                {message.role === 'user' && (
                  <div className="message-avatar">
                    {getUserInitials('User')}
                  </div>
                )}
              </div>
            ))
          )}
          {loading && (
            <div className="message assistant">
              <div className="message-avatar">AI</div>
              <div className="message-content">
                <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#007bff', animation: 'pulse 1.5s ease-in-out infinite' }}></div>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#007bff', animation: 'pulse 1.5s ease-in-out infinite 0.1s' }}></div>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#007bff', animation: 'pulse 1.5s ease-in-out infinite 0.2s' }}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input */}
        <div className="chat-input-container">
          <form onSubmit={handleSendMessage} className="chat-input-form">
            <textarea
              className="chat-input"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Type your message here..."
              rows="1"
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage(e);
                }
              }}
            />
            <button 
              type="submit" 
              className="send-button"
              disabled={loading || !inputMessage.trim()}
            >
              {loading ? '...' : 'Send'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Chat;