import React from 'react';
import { PhoneCall, Activity, Clock, Smile } from 'lucide-react';

export default function MetricsOverview({ stats = {} }) {
  const {
    totalCalls = 0,
    activeCalls = 0,
    avgDurationSeconds = 0,
    sentiment = { positive: 0, neutral: 0, negative: 0 },
  } = stats;

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="metrics-grid">
      <div className="glass-card metric-card">
        <div className="metric-icon-box metric-icon-indigo">
          <PhoneCall size={24} />
        </div>
        <div>
          <div className="metric-val">{totalCalls}</div>
          <div className="metric-lbl">Total Support Calls</div>
        </div>
      </div>

      <div className="glass-card metric-card">
        <div className="metric-icon-box metric-icon-emerald">
          <Activity size={24} />
        </div>
        <div>
          <div className="metric-val">{activeCalls}</div>
          <div className="metric-lbl">Live Active Calls</div>
        </div>
      </div>

      <div className="glass-card metric-card">
        <div className="metric-icon-box metric-icon-amber">
          <Clock size={24} />
        </div>
        <div>
          <div className="metric-val">{formatDuration(avgDurationSeconds)}</div>
          <div className="metric-lbl">Avg Call Duration</div>
        </div>
      </div>

      <div className="glass-card metric-card">
        <div className="metric-icon-box metric-icon-cyan">
          <Smile size={24} />
        </div>
        <div>
          <div className="metric-val">
            {sentiment.positive + sentiment.neutral + sentiment.negative > 0
              ? `${Math.round((sentiment.positive / (sentiment.positive + sentiment.neutral + sentiment.negative)) * 100)}%`
              : '100%'}
          </div>
          <div className="metric-lbl">Customer Satisfaction Rate</div>
        </div>
      </div>
    </div>
  );
}
