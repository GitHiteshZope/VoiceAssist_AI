import React from 'react';
import { X, Bot, User, Clock, ShieldAlert, FileText } from 'lucide-react';

export default function TranscriptModal({ call, onClose }) {
  if (!call) return null;

  const formatTime = (ts) => {
    if (!ts) return '';
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)' }}>Call Transcript Details</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              SID: {call.callSid} | Caller: {call.callerNumber}
            </p>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {/* Executive Summary Box */}
          <div style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', padding: '16px', borderRadius: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', fontWeight: '600', color: 'var(--accent-primary)', fontSize: '0.85rem' }}>
              <FileText size={16} /> AI Executive Call Summary
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: '1.4' }}>
              {call.topicSummary || 'Summary unavailable'}
            </p>

            <div style={{ display: 'flex', gap: '12px', marginTop: '12px', fontSize: '0.8rem' }}>
              <span className={`badge badge-${call.sentiment || 'neutral'}`}>
                Sentiment: {call.sentiment?.toUpperCase() || 'NEUTRAL'}
              </span>
              <span className="badge badge-twilio">
                Duration: {call.duration || 0} seconds
              </span>
              <span className="badge badge-sim">
                Provider: {call.provider}
              </span>
            </div>
          </div>

          {/* Transcript History */}
          <div style={{ fontWeight: '600', fontSize: '0.9rem', marginTop: '8px', color: 'var(--text-secondary)' }}>
            Full Conversation Log:
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {call.transcript && call.transcript.length > 0 ? (
              call.transcript.map((msg, index) => (
                <div
                  key={index}
                  className={`chat-bubble ${msg.role === 'assistant' ? 'chat-bubble-assistant' : 'chat-bubble-user'}`}
                  style={{ maxWidth: '90%' }}
                >
                  <div className="bubble-role" style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>
                      {msg.role === 'assistant' ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Bot size={12} /> AI Support Agent (Aditi)
                        </span>
                      ) : (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <User size={12} /> Customer
                        </span>
                      )}
                    </span>
                    <span style={{ opacity: 0.5, fontSize: '0.7rem' }}>{formatTime(msg.timestamp)}</span>
                  </div>
                  <div>{msg.text}</div>
                </div>
              ))
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No transcript recorded for this session.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
