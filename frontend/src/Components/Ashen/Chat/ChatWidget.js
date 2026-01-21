import React, { useEffect, useRef, useState } from "react";
import "./chat.css";

function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { from: "bot", text: "Hi! Need help with booking? Ask me anything." }
  ]);
  const listRef = useRef(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open]);

  const send = () => {
    const text = input.trim();
    if (!text) return;
    setMessages(prev => [...prev, { from: "you", text }]);
    setInput("");
    // Very simple bot responses
    setTimeout(() => {
      let reply = "Thanks! Our team will get back soon.";
      if (/price|cost|fee/i.test(text)) reply = "Prices depend on vehicle and visitors. Try Car for 4 seats.";
      if (/date|available|availability/i.test(text)) reply = "Pick a date in the form; unavailable dates are disabled.";
      if (/contact|phone|help|support/i.test(text)) reply = "You can call us from the homepage's contact section.";
      setMessages(prev => [...prev, { from: "bot", text: reply }]);
    }, 600);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter') send();
  };

  return (
    <div className={`chat-wrapper ${open ? 'open' : ''}`}>
      {!open && (
        <button className="chat-toggle" onClick={() => setOpen(true)} aria-label="Open chat">💬</button>
      )}
      {open && (
        <div className="chat-box">
          <div className="chat-header">
            <span>Live Chat</span>
            <button className="chat-close" onClick={() => setOpen(false)} aria-label="Close chat">✕</button>
          </div>
          <div className="chat-list" ref={listRef}>
            {messages.map((m, i) => (
              <div key={i} className={`chat-msg ${m.from}`}>{m.text}</div>
            ))}
          </div>
          <div className="chat-input">
            <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKey} placeholder="Type a message..." />
            <button onClick={send}>Send</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ChatWidget;


