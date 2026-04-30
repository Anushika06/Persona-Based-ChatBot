import { useState, useEffect, useRef } from 'react';
import './index.css';
import anshumanImg from './assets/anshuman.jpg';
import abhimanyuImg from './assets/abhimanyu.png';
import kshitijImg from './assets/kshitij.jpg';

const personaImages = {
  anshuman: anshumanImg,
  abhimanyu: abhimanyuImg,
  kshitij: kshitijImg
};

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function App() {
  const [personas, setPersonas] = useState({});
  const [currentPersonaKey, setCurrentPersonaKey] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Fetch personas on mount
  useEffect(() => {
    fetch(`${API_BASE}/personas`)
      .then((res) => res.json())
      .then((data) => setPersonas(data.personas))
      .catch((err) => console.error('Failed to fetch personas:', err));
  }, []);

  // Auto-scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Handle persona switch
  const handlePersonaSelect = async (key) => {
    if (key === currentPersonaKey) return;
    
    setCurrentPersonaKey(key);
    setIsLoading(true);
    
    try {
      const res = await fetch(`${API_BASE}/history/${key}`);
      const data = await res.json();
      if (res.ok && data.history) {
        setMessages(data.history);
      } else {
        setMessages([]);
      }
    } catch (err) {
      console.error('Failed to fetch history:', err);
      setMessages([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle clear chat
  const handleClearChat = async () => {
    if (!currentPersonaKey) return;
    try {
      await fetch(`${API_BASE}/reset`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ persona: currentPersonaKey }),
      });
      setMessages([]);
    } catch (err) {
      console.error('Failed to clear chat:', err);
    }
  };

  // Handle message submission
  const sendMessage = async (text) => {
    if (!text.trim() || !currentPersonaKey || isLoading) return;

    const userMsg = { role: 'user', content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          persona: currentPersonaKey,
          message: text,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'API Error');
      }

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.reply,
          thinkingSteps: data.thinkingSteps,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `⚠️ Error: ${err.message}`,
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(inputValue);
  };

  const activePersona = currentPersonaKey ? personas[currentPersonaKey] : null;

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <h1>Scaler AI</h1>
        <p className="subtitle">Talk to the Founders & Faculty</p>

        <div className="persona-list">
          {Object.entries(personas).map(([key, data]) => (
            <button
              key={key}
              className={`persona-card ${currentPersonaKey === key ? 'active' : ''}`}
              onClick={() => handlePersonaSelect(key)}
            >
              <div className="avatar-wrapper">
                <img src={personaImages[key]} className="avatar-img" alt={data.name} />
              </div>
              <div className="persona-info">
                <h3>{data.name}</h3>
                <p>{data.focus}</p>
              </div>
            </button>
          ))}
        </div>
      </aside>

      {/* Main Area */}
      <main className="main-area">
        {activePersona ? (
          <>
            <header className="chat-header">
              <div className="header-persona">
                <div className="avatar-wrapper">
                  <img src={personaImages[currentPersonaKey]} className="avatar-img" alt={activePersona.name} />
                </div>
                <div>
                  <h2>{activePersona.name}</h2>
                  <p>{activePersona.title}</p>
                </div>
              </div>
              <button className="reset-btn" onClick={handleClearChat}>
                Clear Chat
              </button>
            </header>

            <div className="chat-container">
              <div className="chat-content">
                {messages.length === 0 ? (
                  <div className="welcome-screen">
                    <h2>Ask {activePersona.name}</h2>
                    <p>Select a suggestion below to start the conversation.</p>
                    <div className="suggestion-chips">
                      {activePersona.chips.map((chip, idx) => (
                        <button
                          key={idx}
                          className="chip"
                          onClick={() => sendMessage(chip)}
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <>
                    {messages.map((msg, idx) => (
                      <div key={idx} className={`message ${msg.role}`}>
                        {msg.role === 'assistant' && (
                          <div className="avatar-wrapper">
                            <img src={personaImages[currentPersonaKey]} className="avatar-img" alt={activePersona.name} />
                          </div>
                        )}
                      
                      <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                        <div className="message-content">
                          {msg.content}
                        </div>
                        
                        {/* Chain of Thought Rendering */}
                        {msg.thinkingSteps && msg.thinkingSteps.length > 0 && (
                          <div className="cot-container">
                            <details>
                              <summary className="cot-header">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <circle cx="12" cy="12" r="10"></circle>
                                  <line x1="12" y1="16" x2="12" y2="12"></line>
                                  <line x1="12" y1="8" x2="12.01" y2="8"></line>
                                </svg>
                                View AI Reasoning
                              </summary>
                              <div className="cot-body">
                                <ol>
                                  {msg.thinkingSteps.map((step, i) => (
                                    <li key={i}>{step}</li>
                                  ))}
                                </ol>
                              </div>
                            </details>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  
                    {isLoading && (
                      <div className="message assistant">
                        <div className="avatar-wrapper">
                          <img src={personaImages[currentPersonaKey]} className="avatar-img" alt={activePersona.name} />
                        </div>
                        <div className="message-content">
                          <div className="typing-indicator">
                            <span></span><span></span><span></span>
                          </div>
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </>
                )}
              </div>
            </div>

            <div className="input-area">
              <form onSubmit={handleSubmit} className="input-container">
                <input
                  type="text"
                  placeholder={`Ask ${activePersona.name} about...`}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  disabled={isLoading}
                />
                <button type="submit" className="send-btn" disabled={!inputValue.trim() || isLoading}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13"></line>
                    <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                  </svg>
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="welcome-screen" style={{ marginTop: 'auto', marginBottom: 'auto' }}>
            <h2>Scaler AI Chatbot</h2>
            <p>Select a persona from the sidebar to begin.</p>
          </div>
        )}
      </main>
    </div>
  );
}
