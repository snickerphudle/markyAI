import { useState, useEffect, useRef } from 'react';
import { apiClient } from '../api/client';
import './AgentChat.css';

export function AgentChat({ campaignId, onComplete }) {
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState('initializing');
  const [question, setQuestion] = useState(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const chatEndRef = useRef(null);
  const pollingIntervalRef = useRef(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, question]);

  useEffect(() => {
    if (!campaignId) return;

    const pollStatus = async () => {
      try {
        const data = await apiClient.getCampaign(campaignId);
        
        // Update messages
        if (data.campaign.messages) {
          setMessages(data.campaign.messages);
        }

        // Handle status changes
        if (data.campaign.status === 'waiting_for_input') {
          setStatus('waiting_for_input');
          setQuestion(data.campaign.question);
        } else if (data.assets && data.copy && data.creative) {
           // If we have all the artifacts, we are done
           // (Or check status === 'completed' if we set that)
           if (status !== 'completed') { // Prevent loop
             onComplete(data);
           }
        } else {
          setStatus('processing');
        }

      } catch (err) {
        console.error('Polling error:', err);
      }
    };

    // Initial poll
    pollStatus();

    // Start polling
    pollingIntervalRef.current = setInterval(pollStatus, 2000);

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, [campaignId, onComplete, status]);

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    if (!userAnswer.trim()) return;

    setIsSubmitting(true);
    try {
      // Optimistically add user message
      setMessages(prev => [...prev, {
        sender: 'User',
        content: userAnswer,
        timestamp: new Date()
      }]);

      await apiClient.resumeCampaign(campaignId, userAnswer);
      setStatus('processing'); // Reset status to resume polling logic properly
      setQuestion(null);
    } catch (err) {
      console.error('Failed to submit answer:', err);
      alert('Failed to submit answer. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="agent-chat-overlay">
      <div className="agent-chat-container">
        <div className="chat-header">
          <h3>🤖 Marky AI Team</h3>
          <span className="status-indicator">
            {status === 'waiting_for_input' ? 'Waiting for you...' : 'Working...'}
          </span>
        </div>

        <div className="chat-messages">
          {messages.map((msg, idx) => (
            <div key={idx} className={`message ${msg.sender === 'User' ? 'message-user' : 'message-agent'}`}>
              <div className="message-sender">{msg.sender}</div>
              <div className="message-content">{msg.content}</div>
              <div className="message-time">
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          ))}
          
          {status === 'processing' && (
            <div className="typing-indicator">
              <span>●</span><span>●</span><span>●</span>
            </div>
          )}

          {status === 'waiting_for_input' && question && (
            <div className="message message-system">
              <div className="message-sender">System</div>
              <div className="message-content">
                <strong>Clarification Needed:</strong> {question}
              </div>
            </div>
          )}
          
          <div ref={chatEndRef} />
        </div>

        {status === 'waiting_for_input' && (
          <form onSubmit={handleSubmitAnswer} className="chat-input-area">
            <input
              type="text"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder="Type your answer here..."
              disabled={isSubmitting}
              autoFocus
            />
            <button type="submit" disabled={isSubmitting || !userAnswer.trim()}>
              {isSubmitting ? 'Sending...' : 'Send'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
