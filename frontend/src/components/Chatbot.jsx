import React, { useState } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';
import axios from 'axios';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: "Hi! I'm your FinGuide Assistant. Ask me a financial question!", sender: 'bot' }
  ]);
  const [input, setInput] = useState('');

  React.useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener('openChatbot', handleOpen);
    return () => window.removeEventListener('openChatbot', handleOpen);
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { text: input, sender: 'user' };
    setMessages(prev => [...prev, userMessage]);
    setInput('');

    try {
      const res = await axios.post('http://127.0.0.1:5000/api/chat/', { message: input });
      setMessages(prev => [...prev, { text: res.data.reply, sender: 'bot' }]);
    } catch (err) {
      setMessages(prev => [...prev, { text: "Sorry, I'm having trouble connecting to the server.", sender: 'bot' }]);
    }
  };

  if (!isOpen) {
    return (
      <button 
        className="btn btn-primary" 
        style={{ position: 'fixed', bottom: '24px', right: '24px', borderRadius: '50%', width: '60px', height: '60px', padding: 0 }}
        onClick={() => setIsOpen(true)}
      >
        <MessageCircle size={28} />
      </button>
    );
  }

  return (
    <div className="glass-panel chatbot-widget animate-fade-in">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-primary" style={{ margin: 0 }}>FinGuide Assistant</h3>
        <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
          <X size={20} />
        </button>
      </div>
      
      <div style={{ flex: 1, overflowY: 'auto', marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {messages.map((msg, idx) => (
          <div key={idx} style={{ 
            alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
            background: msg.sender === 'user' ? 'var(--primary)' : 'var(--bg-card)',
            color: msg.sender === 'user' ? '#ffffff' : 'var(--text-main)',
            border: msg.sender === 'user' ? 'none' : '1px solid var(--glass-border)',
            padding: '8px 12px',
            borderRadius: '12px',
            maxWidth: '80%',
            fontSize: '0.9rem'
          }}>
            {msg.text}
          </div>
        ))}
      </div>
      
      <form onSubmit={handleSend} className="flex gap-2">
        <input 
          type="text" 
          className="form-control" 
          style={{ flex: 1, padding: '8px 12px' }}
          placeholder="Ask something..." 
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" className="btn btn-primary" style={{ padding: '8px 12px' }}>
          <Send size={18} />
        </button>
      </form>
    </div>
  );
};

export default Chatbot;
