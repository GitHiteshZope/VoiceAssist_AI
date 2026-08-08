import React from 'react';
import { PhoneCall, ShieldCheck, Sliders, Sparkles } from 'lucide-react';

export default function Header({ companyName = 'Reliable Solution Support', onOpenSettings }) {
  return (
    <header className="header">
      <div className="brand">
        <div className="brand-icon">
          <PhoneCall size={22} />
        </div>
        <div>
          <div className="brand-title">VoiceAssist AI</div>
          <div className="brand-subtitle">{companyName} Telephony Agent Platform</div>
        </div>
      </div>

      <div className="header-status">
        <div className="status-badge">
          <span className="pulse-dot"></span>
          Telephony System Online
        </div>

        <button 
          onClick={onOpenSettings}
          className="sim-btn"
          style={{ padding: '8px 16px', fontSize: '0.85rem', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', boxShadow: 'none' }}
        >
          <Sliders size={16} />
          AI Prompt Settings
        </button>
      </div>
    </header>
  );
}
