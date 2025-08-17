import { useState, useEffect } from 'react';
import ChatWindow from './components/ChatWindow';
import Timeline from './components/Timeline';
import DecisionTracker from './components/DecisionTracker';
import Dashboard from './components/Dashboard';
import './App.css';

function App() {
  // State to hold the entire conversation log
  const [messages, setMessages] = useState([]);
  // State to manage the loading status while fetching data
  const [loading, setLoading] = useState(true);
  // State to store the currently selected event from the timeline
  const [selectedEvent, setSelectedEvent] = useState(null);
  // State to store messages that provide context/rationale for the selected event
  const [relatedMessages, setRelatedMessages] = useState([]);

  // useEffect hook to fetch the conversation data when the app loads
  useEffect(() => {
    fetch('/conversations.json') // Fetches the JSON file from the 'public' folder
      .then(response => {
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        return response.json();
      })
      .then(data => {
        // Add a unique ID to each message for better state management
        const messagesWithIds = data.map((msg, index) => ({ ...msg, id: index }));
        setMessages(messagesWithIds);
        setLoading(false);
      })
      .catch(error => {
        console.error("Error fetching conversation data:", error);
        setLoading(false);
      });
  }, []); // The empty dependency array ensures this effect runs only once on mount

  /**
   * Handles the selection of an event from the Timeline component.
   * This is the core logic for the "why" feature.
   * @param {object} eventMessage - The message object corresponding to the selected event.
   */
  const handleEventSelect = (eventMessage) => {
    setSelectedEvent(eventMessage);

    // --- Rationale-Finding Logic ---
    // This is a simple implementation. A more advanced version could use the 'tags'
    // you generated to find more specific connections.
    // Here, we find messages that occurred in the 3 days leading up to the event.
    const eventTime = new Date(eventMessage.timestamp).getTime();
    const threeDaysInMillis = 3 * 24 * 60 * 60 * 1000;

    const relevantMessages = messages.filter(msg => {
      const msgTime = new Date(msg.timestamp).getTime();
      // Filter for messages that are before the event and within the 3-day window
      return msgTime < eventTime && (eventTime - msgTime) <= threeDaysInMillis;
    });

    // We'll show the last 5 relevant messages as context
    setRelatedMessages(relevantMessages.slice(-5));
  };

  // Display a loading message while the data is being fetched
  if (loading) {
    return <div className="loading-screen">Loading Member Journey...</div>;
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Elyx Hackathon: Rohan Patel's Health Journey</h1>
        <p>A visualization of an 8-month, AI-generated member dialogue.</p>
      </header>

      <main className="main-content">
        {/* Left Panel: Timeline and Decision Tracker */}
        <div className="left-panel">
          <Timeline messages={messages} onEventSelect={handleEventSelect} />
          <DecisionTracker event={selectedEvent} contextMessages={relatedMessages} />
        </div>

        {/* Middle Panel: The full conversation log */}
        <div className="middle-panel">
          <ChatWindow messages={messages} title="Full Conversation Log" />
        </div>

        {/* Right Panel: Data Dashboards */}
        <div className="right-panel">
          <Dashboard messages={messages} />
        </div>
      </main>
    </div>
  );
}

export default App;
