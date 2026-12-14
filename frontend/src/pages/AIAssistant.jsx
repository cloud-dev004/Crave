/**
 * CRAVE — AI Assistant Page
 * Order tracking assistant interface with live database verification & conversational prompts.
 */
import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { askChatbotApi } from '../api/chatbot.api.js';
import './AIAssistant.css';

const SUGGESTIONS = [
  "Check my active orders",
  "Track orders for 21CS045",
  "Where is my order C-8529?",
  "Is my food ready for pickup?",
];

export default function AIAssistant() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  // Contextual order tracking state across conversation turns
  const [pendingOrderNumber, setPendingOrderNumber] = useState('');
  const [pendingRollNumber, setPendingRollNumber] = useState('');
  const [verifiedOrder, setVerifiedOrder] = useState(null);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-fill roll number from localStorage on mount
  useEffect(() => {
    const savedRoll = localStorage.getItem('crave_guest_roll');
    if (savedRoll) {
      setPendingRollNumber(savedRoll);
    }
  }, []);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  useEffect(() => {
    if (window.innerWidth > 768) {
      inputRef.current?.focus();
    }
  }, []);

  async function handleSubmit(e) {
    if (e) e.preventDefault();
    const q = input.trim();
    if (!q || loading) return;

    // Add user message
    const userMsg = { id: Date.now(), sender: 'user', text: q };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await askChatbotApi(q, {
        orderNumber: pendingOrderNumber,
        rollNumber: pendingRollNumber,
        studentId: user?._id,
      });

      // Update pending tracking state based on API response
      if (response.requiresRollNumber && response.orderNumber) {
        setPendingOrderNumber(response.orderNumber);
      }

      if (response.verified && (response.order || response.orders?.length)) {
        if (response.order) setVerifiedOrder(response.order);
        if (response.orderNumber) setPendingOrderNumber(response.orderNumber);
        if (response.rollNumber) {
          setPendingRollNumber(response.rollNumber);
          localStorage.setItem('crave_guest_roll', response.rollNumber);
        }
      }

      const aiMsg = {
        id: Date.now() + 1,
        sender: 'ai',
        text: response.answer,
        sources: response.sources,
        intent: response.intent,
        order: response.order || (response.verified ? verifiedOrder : null),
        orders: response.orders || (response.order ? [response.order] : null),
        orderNumber: response.orderNumber || pendingOrderNumber,
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      const errMsg = {
        id: Date.now() + 1,
        sender: 'ai',
        text: "Sorry, I couldn't check your request right now. Please try again later.",
        error: true,
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setLoading(false);
      if (window.innerWidth > 768) {
        inputRef.current?.focus();
      }
    }
  }

  function handleSuggestionClick(suggestion) {
    setInput(suggestion);
    setTimeout(() => {
      const form = document.getElementById('ai-chat-form');
      if (form) form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    }, 0);
  }

  function handleViewTracking(orderNumber, order) {
    const targetId = orderNumber || order?.orderNumber || order?._id;
    navigate(`/student/orders/${targetId}`, {
      state: {
        rollNumber: pendingRollNumber,
        orderNumber: targetId,
        order,
      },
    });
  }

  return (
    <div className="ai-page page-enter">
      <div className="ai-header">
        <div className="ai-header-brand">
          <span className="ai-header-icon">🔥</span>
          <div>
            <h1 className="ai-header-title">CRAVE AI</h1>
            <p className="ai-header-sub">Conversational Order-Tracking Assistant</p>
          </div>
        </div>
      </div>

      <div className="ai-chat-container">
        <div className="ai-messages">
          {messages.length === 0 ? (
            <div className="ai-empty-state">
              <div className="ai-empty-icon">🤖</div>
              <h2>Where is your food?</h2>
              <p>Ask me about your order status, items ordered, or live prep updates.</p>

              <div className="ai-suggestions">
                {SUGGESTIONS.map((sug, i) => (
                  <button key={i} className="ai-suggestion-chip" onClick={() => handleSuggestionClick(sug)}>
                    {sug}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="ai-message-list">
              {messages.map((msg) => (
                <div key={msg.id} className={`ai-message-row ${msg.sender === 'user' ? 'ai-message-row--user' : 'ai-message-row--ai'}`}>
                  {msg.sender === 'ai' && (
                    <div className="ai-avatar">🔥</div>
                  )}
                  <div className={`ai-bubble ${msg.sender === 'user' ? 'ai-bubble--user' : 'ai-bubble--ai'} ${msg.error ? 'ai-bubble--error' : ''}`}>
                    <div
                      className="ai-bubble-text"
                      dangerouslySetInnerHTML={{
                        __html: msg.text.replace(/\n/g, '<br/>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>'),
                      }}
                    />

                    {/* Compact Tracking Action Button(s) */}
                    {msg.sender === 'ai' && !msg.error && (
                      msg.orders && msg.orders.length > 0 ? (
                        <div className="ai-bubble-action" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                          {msg.orders.map((ord) => (
                            <button
                              key={ord._id || ord.orderNumber}
                              className="btn btn-secondary btn-sm ai-track-btn"
                              onClick={() => handleViewTracking(ord.orderNumber, ord)}
                            >
                              📦 Track #{ord.orderNumber} ({ord.status?.toUpperCase()})
                            </button>
                          ))}
                        </div>
                      ) : msg.orderNumber && (msg.order || msg.intent === 'ORDER_STATUS') ? (
                        <div className="ai-bubble-action">
                          <button
                            className="btn btn-secondary btn-sm ai-track-btn"
                            onClick={() => handleViewTracking(msg.orderNumber, msg.order)}
                          >
                            📦 View Live Order Tracking #{msg.orderNumber}
                          </button>
                        </div>
                      ) : null
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="ai-message-row ai-message-row--ai">
                  <div className="ai-avatar">🔥</div>
                  <div className="ai-bubble ai-bubble--ai">
                    <div className="ai-typing">
                      <span></span><span></span><span></span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        <div className="ai-input-area">
          <form id="ai-chat-form" className="ai-form" onSubmit={handleSubmit}>
            <input
              ref={inputRef}
              type="text"
              className="ai-input"
              placeholder="Ask about your active orders using Roll # or Order # (e.g. 21CS045)..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              aria-label="Ask CRAVE AI"
            />
            <button
              type="submit"
              className="ai-send-btn"
              disabled={!input.trim() || loading}
              aria-label="Send message"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13"/>
                <polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
