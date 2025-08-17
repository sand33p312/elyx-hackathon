import React, { useEffect, useRef } from 'react';
import './ChatWindow.css'; // We will create this CSS file next

/**
 * A component that displays a list of messages in a chat format.
 * @param {object} props - The component's props.
 * @param {Array<object>} props.messages - The array of message objects to display.
 * @param {string} props.title - The title to display above the chat window.
 */
const ChatWindow = ({ messages, title }) => {
  const endOfMessagesRef = useRef(null);

  // This effect will automatically scroll to the bottom of the chat window
  // whenever new messages are loaded.
  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="chat-window">
      <h2>{title}</h2>
      <div className="message-list">
        {messages.map((msg) => (
          <div
            key={msg.id}
            // Apply a different class based on the sender to align messages left or right
            className={`message ${msg.sender === 'Rohan Patel' ? 'member' : 'elyx'}`}
          >
            <div className="sender-name">{msg.sender}</div>
            <div className="message-bubble">
              <p className="message-text">{msg.message}</p>
            </div>
            <div className="timestamp">{new Date(msg.timestamp).toLocaleString()}</div>
          </div>
        ))}
        {/* This empty div is a reference point to scroll to the bottom */}
        <div ref={endOfMessagesRef} />
      </div>
    </div>
  );
};

export default ChatWindow;
