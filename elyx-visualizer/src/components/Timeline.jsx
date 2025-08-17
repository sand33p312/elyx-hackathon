import React, { useState, useMemo } from 'react';
import './Timeline.css';

/**
 * A component that displays a timeline of significant events from the conversation log.
 * @param {object} props - The component's props.
 * @param {Array<object>} props.messages - The full array of message objects.
 * @param {Function} props.onEventSelect - A callback function to run when an event is clicked.
 */
const Timeline = ({ messages, onEventSelect }) => {
  const [selectedEventId, setSelectedEventId] = useState(null);

  // useMemo will cache the filtered events so we don't recalculate on every render.
  const significantEvents = useMemo(() => {
    // --- IMPROVED LOGIC ---
    // We'll look for both specific tags AND keywords in the message text.

    const eventTags = [
      'event:diagnostic_test',
      'event:diagnostic_test_results',
      'event:mri',
      'decision:medication',
      'decision:exercise_update',
      'decision:nutrition_update',
      'milestone:illness',
      'milestone:recovery'
    ];

    const eventKeywords = [
      'blood test', 'blood panel', 'results', 'MRI', 'scan', 'medication',
      'workout plan', 'new routine', 'nutrition', 'supplement', 'sick',
      'illness', 'recovery', 'protocol', 'assessment'
    ];

    return messages.filter(msg => {
      // Check if the message has any of the important tags
      const hasEventTag = msg.tags && msg.tags.some(tag => eventTags.includes(tag));

      // Check if the message text contains any of the important keywords
      const messageText = msg.message.toLowerCase();
      const hasEventKeyword = eventKeywords.some(keyword => messageText.includes(keyword));

      return hasEventTag || hasEventKeyword;
    });
  }, [messages]); // This will only re-run if the 'messages' prop changes.

  const handleEventClick = (event) => {
    setSelectedEventId(event.id);
    onEventSelect(event); // Pass the selected event up to App.jsx
  };

  return (
    <div className="timeline">
      <h2>Key Events Timeline</h2>
      <div className="timeline-list">
        {significantEvents.length > 0 ? (
          significantEvents.map((event) => (
            <div
              key={event.id}
              className={`timeline-event ${selectedEventId === event.id ? 'selected' : ''}`}
              onClick={() => handleEventClick(event)}
            >
              <div className="event-date">
                {new Date(event.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </div>
              <div className="event-details">
                <p className="event-title">{event.message.substring(0, 70)}...</p>
                <p className="event-sender">by {event.sender}</p>
              </div>
            </div>
          ))
        ) : (
          <p className="no-events">Scanning log... No significant events found yet.</p>
        )}
      </div>
    </div>
  );
};

export default Timeline;
