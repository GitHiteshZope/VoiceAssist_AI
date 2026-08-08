import React, { useState } from 'react';
import { Search, Eye, Trash2, Calendar, Phone } from 'lucide-react';

export default function CallHistoryTable({ calls = [], onSelectCall, onDeleteCall, onClearAll }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filteredCalls = calls.filter((call) => {
    const matchesSearch =
      !searchTerm ||
      call.callerNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      call.topicSummary?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      call.callSid?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = !statusFilter || call.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const formatDuration = (secs) => {
    if (!secs) return '0s';
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    const d = new Date(dateStr);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ', ' + d.toLocaleDateString();
  };

  return (
    <div className="glass-card" style={{ marginTop: '16px' }}>
      <div className="section-header">
        <div className="section-title">
          <Phone size={18} color="var(--accent-cyan)" />
          Call Sessions History
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-control"
              placeholder="Search calls by number/topic..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: '36px', width: '220px' }}
            />
          </div>

          <select
            className="form-control"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="completed">Completed</option>
            <option value="in-progress">In-Progress</option>
            <option value="failed">Failed</option>
          </select>

          {calls.length > 0 && (
            <button
              className="sim-btn sim-btn-danger"
              style={{ padding: '6px 14px', fontSize: '0.8rem', boxShadow: 'none' }}
              onClick={onClearAll}
            >
              <Trash2 size={14} /> Clear All History
            </button>
          )}
        </div>
      </div>

      <div className="table-container">
        <table className="custom-table">
          <thead>
            <tr>
              <th>Caller</th>
              <th>Provider</th>
              <th>Status</th>
              <th>Duration</th>
              <th>Sentiment</th>
              <th>AI Topic Summary</th>
              <th>Time</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCalls.length > 0 ? (
              filteredCalls.map((call) => (
                <tr key={call._id || call.callSid}>
                  <td style={{ fontWeight: '600' }}>{call.callerNumber}</td>
                  <td>
                    <span className={`badge ${call.provider === 'twilio' ? 'badge-twilio' : 'badge-sim'}`}>
                      {call.provider}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${call.status === 'in-progress' ? 'badge-positive' : 'badge-neutral'}`}>
                      {call.status}
                    </span>
                  </td>
                  <td>{formatDuration(call.duration)}</td>
                  <td>
                    <span className={`badge badge-${call.sentiment || 'neutral'}`}>
                      {call.sentiment || 'pending'}
                    </span>
                  </td>
                  <td style={{ maxWidth: '280px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--text-secondary)' }}>
                    {call.topicSummary || 'Session in progress...'}
                  </td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{formatDate(call.startTime)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        className="sim-btn"
                        style={{ padding: '6px 10px', fontSize: '0.78rem', background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', boxShadow: 'none' }}
                        onClick={() => onSelectCall(call)}
                      >
                        <Eye size={14} /> Transcript
                      </button>
                      <button
                        className="sim-btn sim-btn-danger"
                        style={{ padding: '6px 10px', fontSize: '0.78rem', boxShadow: 'none' }}
                        onClick={() => onDeleteCall(call._id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '30px' }}>
                  No call logs match your query.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
