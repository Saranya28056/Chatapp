import React, { useState, useEffect } from "react";
import io from "socket.io-client";
import UserList from "./userlist";
import MessagesSection from "./message";
import axios from "axios";

// connect socket
const socket = io("http://localhost:5000");

const Chat = ({ currentUser, onLogout }) => {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);

  // Load all users except current
  useEffect(() => {
    if (!currentUser) return;
    axios
      .get(`http://localhost:5000/api/users/${currentUser.id}`)
      .then((res) => setUsers(res.data))
      .catch((err) => console.error(err));
  }, [currentUser]);

  // Load messages when a user is selected
  useEffect(() => {
    if (!selectedUser) return;
    axios
      .get(
        `http://localhost:5000/api/messages/${currentUser.id}/${selectedUser.id}`
      )
      .then((res) => setMessages(res.data))
      .catch((err) => console.error(err));
  }, [selectedUser, currentUser]);

  // Socket listener
  useEffect(() => {
    socket.emit("join", currentUser.id); // join room
    socket.on("receive_message", (msg) => {
      // only add if the message belongs to current chat
      if (
        (msg.sender_id === selectedUser?.id &&
          msg.receiver_id === currentUser.id) ||
        (msg.sender_id === currentUser.id &&
          msg.receiver_id === selectedUser?.id)
      ) {
        setMessages((prev) => [...prev, msg]);
      }
    });

    return () => socket.off("receive_message");
  }, [selectedUser, currentUser]);

  // Send message
  const handleSendMessage = (text) => {
    if (!selectedUser) return;
    const newMessage = {
      from: currentUser.id,
      to: selectedUser.id,
      message: text,
    };

    socket.emit("private_message", newMessage); // send via socket

    // Optimistically update messages
    setMessages((prev) => [
      ...prev,
      {
        sender_id: currentUser.id,
        receiver_id: selectedUser.id,
        message: text,
        created_at: new Date(),
      },
    ]);

    // Save to DB via backend (optional)
    axios
      .post("http://localhost:5000/api/messages", newMessage)
      .catch((err) => console.error(err));
  };

  return (
    <div className="chat-container">
      {/* Left Sidebar */}
      <div className="sidebar">
        <div className="sidebar-header">
          Welcome, <b>{currentUser.username}</b>
        </div>
        <div className="flex-1 overflow-y-auto">
          <UserList
            users={users}
            selectedUser={selectedUser}
            setSelectedUser={setSelectedUser}
          />
        </div>
        <div className="p-4 border-t">
          <button onClick={onLogout} className="sidebar-footer">
            Logout
          </button>
        </div>
      </div>

      {/* Right Chat Window */}
      <div className="chat-window">
        {selectedUser ? (
          <MessagesSection
            messages={messages}
            currentUser={currentUser}
            onSendMessage={handleSendMessage}
            selectedUser={selectedUser}
          />
        ) : (
          <div className="messages empty">
            Select a user to chat
          </div>
        )}
      </div>
    </div>
  );
};

export default Chat;
