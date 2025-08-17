import React from 'react';
import './DecisionTracker.css';

/**
 * A component to display the rationale behind a selected timeline event.
 * @param {object} props - The component's props.
 * @param {object | null} props.event - The selected event object from the timeline.
 * @param {Array<object>} props.contextMessages - An array of messages that provide context.
 */
const DecisionTracker = ({ event, contextMessages }) => {
  // If no event is selected, display a placeholder message.
  if (!event) {
    return (
      <div className="decision-tracker placeholder">
        <h2>Decision Rationale</h2>
        <p>Select an event from the timeline above to see the conversation that led to it.</p>
      </div>
    );
  }

  return (
    <div className="decision-tracker">
      <h2>Rationale for Decision</h2>
      <div className="decision-summary">
        <p className="decision-title"><strong>Event:</strong> {event.message}</p>
        <p className="decision-timestamp"><strong>Date:</strong> {new Date(event.timestamp).toLocaleString()}</p>
      </div>
      <h3 className="context-header">Leading Conversation Context:</h3>
      <div className="context-messages">
        {contextMessages.length > 0 ? (
          contextMessages.map(msg => (
            <div key={msg.id} className="context-message">
              <span className="context-sender">{msg.sender}:</span>
              <span className="context-text">"{msg.message}"</span>
            </div>
          ))
        ) : (
          <p>No specific preceding context found in the recent conversation log.</p>
        )}
      </div>
    </div>
  );
};

export default DecisionTracker;
