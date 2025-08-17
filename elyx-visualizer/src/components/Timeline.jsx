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

  const significantEvents = useMemo(() => {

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
      const hasEventTag = msg.tags && msg.tags.some(tag => eventTags.includes(tag));

      const messageText = msg.message.toLowerCase();
      const hasEventKeyword = eventKeywords.some(keyword => messageText.includes(keyword));

      return hasEventTag || hasEventKeyword;
    });
  }, [messages]);

  const handleEventClick = (event) => {
    setSelectedEventId(event.id);
    onEventSelect(event);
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
