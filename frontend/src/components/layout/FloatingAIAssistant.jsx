import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { askChatbotApi } from '../../api/chatbot.api.js';
import './FloatingAIAssistant.css';

const QUICK_PROMPTS = [
  'Check my active orders',
  'Track orders for 21CS045',
];

export default function FloatingAIAssistant() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [pendingOrderNumber, setPendingOrderNumber] = useState('');
  const [pendingRollNumber, setPendingRollNumber] = useState('');

  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const savedRoll = localStorage.getItem('crave_guest_roll');
    if (savedRoll) setPendingRollNumber(savedRoll);
  }, []);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [isOpen, messages, loading]);

  // Hide floating widget on the dedicated AI Assistant page
  if (location.pathname === '/student/assistant') {
    return null;
  }

  async function sendQuestion(questionText) {
    const q = String(questionText || '').trim();
    if (!q || loading) return;

    setMessages((prev) => [...prev, { id: Date.now(), sender: 'user', text: q }]);
    setInput('');
    setLoading(true);

    try {
      const response = await askChatbotApi(q, {
        orderNumber: pendingOrderNumber,
        rollNumber: pendingRollNumber,
        studentId: user?._id,
      });

      if (response.requiresRollNumber && response.orderNumber) {
        setPendingOrderNumber(response.orderNumber);
      }
      if (response.verified && (response.order || response.orders?.length)) {
        if (response.orderNumber) setPendingOrderNumber(response.orderNumber);
        if (response.rollNumber) {
          setPendingRollNumber(response.rollNumber);
          localStorage.setItem('crave_guest_roll', response.rollNumber);
        }
      }

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'ai',
          text: response.answer,
          orders: response.orders || (response.order ? [response.order] : null),
          orderNumber: response.orderNumber || pendingOrderNumber,
          intent: response.intent,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'ai',
          text: "Sorry, I couldn't check that right now. Please try again.",
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    sendQuestion(input);
  }

  function handleTrackClick(ord) {
    const targetId = ord.orderNumber || ord._id;
    setIsOpen(false);
    navigate(`/student/orders/${targetId}`, {
      state: {
        rollNumber: pendingRollNumber,
        orderNumber: targetId,
        order: ord,
      },
    });
  }

  return (
    <div className="floating-ai-root">
      {isOpen && (
        <section className="floating-ai-popup" role="dialog" aria-label="CRAVE AI Assistant">
          <header className="floating-ai-header">
            <div className="floating-ai-title-wrap">
              <span className="floating-ai-avatar" aria-hidden="true">🔥</span>
              <div>
                <div className="floating-ai-title">CRAVE AI</div>
                <div className="floating-ai-sub">Order Tracking Assistant</div>
              </div>
            </div>
            <div className="floating-ai-header-actions">
              <button
                type="button"
                className="floating-ai-expand-btn"
                onClick={() => {
                  setIsOpen(false);
                  navigate('/student/assistant');
                }}
                title="Open full page"
                aria-label="Open full AI Assistant page"
              >
                ↗
              </button>
              <button
                type="button"
                className="floating-ai-close-btn"
                onClick={() => setIsOpen(false)}
                aria-label="Close AI Assistant"
              >
                ✕
              </button>
            </div>
          </header>

          <div className="floating-ai-messages">
            {messages.length === 0 ? (
              <div className="floating-ai-empty">
                <p>Ask about your active orders using your <strong>Roll #</strong> or <strong>Order #</strong>.</p>
                <div className="floating-ai-chips">
                  {QUICK_PROMPTS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      className="floating-ai-chip"
                      onClick={() => sendQuestion(p)}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`floating-ai-msg ${msg.sender === 'user' ? 'floating-ai-msg--user' : 'floating-ai-msg--ai'}`}
                >
                  <div
                    className="floating-ai-bubble"
                    dangerouslySetInnerHTML={{
                      __html: msg.text
                        .replace(/\n/g, '<br/>')
                        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>'),
                    }}
                  />
                  {msg.sender === 'ai' && msg.orders && msg.orders.length > 0 && !msg.error && (
                    <div className="floating-ai-track-list">
                      {msg.orders.map((ord) => (
                        <button
                          key={ord._id || ord.orderNumber}
                          type="button"
                          className="floating-ai-track-btn"
                          onClick={() => handleTrackClick(ord)}
                        >
                          📦 Track #{ord.orderNumber} ({ord.status?.toUpperCase()})
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
            {loading && (
              <div className="floating-ai-msg floating-ai-msg--ai">
                <div className="floating-ai-bubble">Checking...</div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form className="floating-ai-form" onSubmit={handleFormSubmit}>
            <input
              ref={inputRef}
              type="text"
              className="floating-ai-input"
              placeholder="Enter Roll # or Order #..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              aria-label="Ask CRAVE AI"
            />
            <button
              type="submit"
              className="floating-ai-send"
              disabled={!input.trim() || loading}
              aria-label="Send"
            >
              ➤
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className={`floating-ai-fab ${isOpen ? 'floating-ai-fab--open' : ''}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Close AI Assistant' : 'Open AI Assistant'}
        aria-expanded={isOpen}
        title="CRAVE AI Assistant"
      >
        {isOpen ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        ) : (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        )}
      </button>
    </div>
  );
}
