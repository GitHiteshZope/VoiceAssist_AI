import React, { useEffect, useRef } from 'react';
import { Radio, User, Bot, PhoneOff } from 'lucide-react';

export default function LiveCallFeed({ activeCall }) {
  const streamRef = useRef(null);

  useEffect(() => {
    if (streamRef.current) {
      streamRef.current.scrollTop = streamRef.current.scrollHeight;
    }
  }, [activeCall?.transcript]);

  if (!activeCall) {
    return (
      <div className="glass-card active-call-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '340px', textAlign: 'center', color: 'var(--text-muted)' }}>
        <Radio size={48} style={{ opacity: 0.3, marginBottom: '16px' }} />
        <h3 style={{ color: 'var(--text-secondary)', marginBottom: '6px' }}>No Active Calls In Progress</h3>
        <p style={{ fontSize: '0.85rem', maxWidth: '320px' }}>
          Call your Twilio number or use the Interactive Voice Simulator on the right to start a live support call demo!
        </p>
      </div>
    );
  }

  return (
    <div className="glass-card active-call-card">
      <div className="call-header-info">
        <div className="caller-details">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span className="badge badge-positive">LIVE CALL</span>
            <span className="badge badge-sim">{activeCall.provider?.toUpperCase()}</span>
          </div>
          <h3>{activeCall.callerNumber}</h3>
          <p>Call SID: {activeCall.callSid}</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div className="live-wave-box">
            <div className="wave-bar"></div>
            <div className="wave-bar"></div>
            <div className="wave-bar"></div>
            <div className="wave-bar"></div>
            <div className="wave-bar"></div>
          </div>
        </div>
      </div>

      <div className="section-title" style={{ fontSize: '0.9rem', marginBottom: '12px', color: 'var(--text-secondary)' }}>
        <Radio size={16} color="var(--accent-emerald)" />
        Live Conversation Stream
      </div>

      <div className="transcript-stream" ref={streamRef}>
        {activeCall.transcript && activeCall.transcript.length > 0 ? (
          activeCall.transcript.map((item, idx) => (
            <div
              key={idx}
              className={`chat-bubble ${item.role === 'assistant' ? 'chat-bubble-assistant' : 'chat-bubble-user'}`}
            >
              <div className="bubble-role">
                {item.role === 'assistant' ? (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <Bot size={12} /> AI Agent (Aditi)
                  </span>
                ) : (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <User size={12} /> Caller
                  </span>
                )}
              </div>
              <div>{item.text}</div>
            </div>
          ))
        ) : (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px 0' }}>
            Connecting audio stream...
          </div>
        )}
      </div>
    </div>
  );
}
