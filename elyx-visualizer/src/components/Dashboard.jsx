import React, { useMemo } from 'react';
import './Dashboard.css';

/**
 * A component that displays key health metrics and internal team metrics.
 * @param {object} props - The component's props.
 * @param {Array<object>} props.messages - The full array of message objects.
 */
const Dashboard = ({ messages }) => {
  // Memoized calculation for Rohan's personal health metrics.
  const latestHealthMetrics = useMemo(() => {
    const metrics = {};
    const messagesWithData = messages.filter(msg => msg.dataPayload);

    messagesWithData.forEach(msg => {
      const { type, ...data } = msg.dataPayload;
      if (type === 'Blood Panel Summary' && data.markers) {
        data.markers.forEach(marker => {
          metrics[marker.name] = {
            value: marker.value,
            unit: marker.unit,
            status: marker.status,
            timestamp: msg.timestamp,
          };
        });
      } else if (type === 'Wearable Daily Summary') {
        Object.keys(data).forEach(key => {
          metrics[key] = {
            value: data[key],
            unit: '',
            timestamp: msg.timestamp,
          };
        });
      }
    });
    return metrics;
  }, [messages]);

  // --- NEW: Memoized calculation for internal team metrics ---
  const internalTeamMetrics = useMemo(() => {
    const interactionCounts = {
      'Dr. Warren (Medical)': 0,
      'Advik (Performance)': 0,
      'Carla (Nutritionist)': 0,
      'Rachel (PT)': 0,
      'Ruby (Concierge)': 0,
      'Neel (Lead)': 0,
    };

    messages.forEach(msg => {
      // We check the start of the sender's name to count interactions
      if (msg.sender.startsWith('Dr. Warren')) interactionCounts['Dr. Warren (Medical)']++;
      if (msg.sender.startsWith('Advik')) interactionCounts['Advik (Performance)']++;
      if (msg.sender.startsWith('Carla')) interactionCounts['Carla (Nutritionist)']++;
      if (msg.sender.startsWith('Rachel')) interactionCounts['Rachel (PT)']++;
      if (msg.sender.startsWith('Ruby')) interactionCounts['Ruby (Concierge)']++;
      if (msg.sender.startsWith('Neel')) interactionCounts['Neel (Lead)']++;
    });

    // We can make an assumption for "hours spent", e.g., 15 minutes per interaction
    const hoursSpent = Object.keys(interactionCounts).reduce((acc, key) => {
      acc[key] = (interactionCounts[key] * 15) / 60; // Convert minutes to hours
      return acc;
    }, {});

    return {
      interactionCounts,
      hoursSpent
    };
  }, [messages]);


  const healthMetricKeys = Object.keys(latestHealthMetrics);
  const teamInteractionKeys = Object.keys(internalTeamMetrics.interactionCounts);

  return (
    <div className="dashboard">
      <div className="dashboard-section">
        <h2>Latest Health Metrics</h2>
        <div className="metrics-grid">
          {healthMetricKeys.length > 0 ? (
            healthMetricKeys.map(key => (
              <div key={key} className="metric-card">
                <h4 className="metric-name">{key.replace(/_/g, ' ')}</h4>
                <p className="metric-value">
                  {latestHealthMetrics[key].value}
                  <span className="metric-unit">{latestHealthMetrics[key].unit}</span>
                </p>
                <p className="metric-timestamp">
                  As of {new Date(latestHealthMetrics[key].timestamp).toLocaleDateString()}
                </p>
              </div>
            ))
          ) : (
            <p className="no-metrics">No metric data found.</p>
          )}
        </div>
      </div>

      {/* --- NEW: Internal Metrics Section --- */}
      <div className="dashboard-section">
        <h2 className="internal-header">Internal Team Metrics</h2>
        <div className="metrics-grid">
          {teamInteractionKeys.map(key => (
            <div key={key} className="metric-card internal-card">
              <h4 className="metric-name">{key} Interactions</h4>
              <p className="metric-value internal-value">
                {internalTeamMetrics.interactionCounts[key]}
              </p>
              <p className="metric-timestamp">
                Approx. {internalTeamMetrics.hoursSpent[key].toFixed(1)} hours spent
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
