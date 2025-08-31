import React, { useState, useRef, useEffect } from "react";

const MessagesSection = ({ messages, currentUser, onSendMessage, selectedUser }) => {
  const [text, setText] = useState("");
  const messagesEndRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSendMessage(text);
    setText("");
  };

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex flex-col h-full">
      {/* Chat Header */}
      <div className="chat-header">
        Chat with {selectedUser.username}
      </div>

      {/* Messages */}
      <div className="messages">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`message ${
              msg.sender_id === currentUser.id
                ? "bg-blue-500 text-white ml-auto"
                : "bg-gray-200 text-black mr-auto"
            }`}
          >
            {msg.sender_id === currentUser.id ? "You: " : `${selectedUser.username}: `}
            {msg.message}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="message-input">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message"
          className="flex-1 border rounded px-3 py-2 mr-2"
        />
        <button type="submit">Send</button>
      </form>
    </div>
  );
};

export default MessagesSection;
