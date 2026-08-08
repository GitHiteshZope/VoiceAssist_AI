import React, { useState, useEffect } from 'react';
import { X, Save, Sliders, CheckCircle } from 'lucide-react';
import { api } from '../services/api';

export default function SystemSettings({ onClose, onSaveSuccess }) {
  const [formData, setFormData] = useState({
    companyName: 'Reliable Solution Customer Support',
    systemPrompt: '',
    greetingMessage: '',
    voiceLanguage: 'en-IN',
    voiceName: 'Polly.Aditi',
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const res = await api.getConfig();
      if (res.data.success && res.data.data) {
        setFormData(res.data.data);
      }
    } catch (err) {
      console.error('Error loading system config:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setMessage('');
      const res = await api.updateConfig(formData);
      if (res.data.success) {
        setMessage('System settings saved successfully!');
        if (onSaveSuccess) onSaveSuccess(res.data.data);
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (err) {
      console.error('Error saving config:', err);
      setMessage('Failed to save system settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '580px' }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Sliders size={20} color="var(--accent-primary)" />
            <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)' }}>AI Agent System Configuration</h3>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          {message && (
            <div style={{ background: 'rgba(16,185,129,0.15)', color: 'var(--accent-emerald)', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(16,185,129,0.3)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle size={16} /> {message}
            </div>
          )}

          <div className="form-group">
            <label>Company / Organization Name</label>
            <input
              type="text"
              className="form-control"
              value={formData.companyName || ''}
              onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Telephony Voice Language & Accent</label>
            <select
              className="form-control"
              value={formData.voiceLanguage || 'en-IN'}
              onChange={(e) => setFormData({ ...formData, voiceLanguage: e.target.value })}
            >
              <option value="en-IN">Indian English (en-IN)</option>
              <option value="hi-IN">Hindi (hi-IN)</option>
              <option value="en-US">US English (en-US)</option>
              <option value="en-GB">UK English (en-GB)</option>
            </select>
          </div>

          <div className="form-group">
            <label>Default Call Greeting Message</label>
            <input
              type="text"
              className="form-control"
              value={formData.greetingMessage || ''}
              onChange={(e) => setFormData({ ...formData, greetingMessage: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Gemini AI System Instruction Prompt</label>
            <textarea
              className="form-control"
              rows={4}
              value={formData.systemPrompt || ''}
              onChange={(e) => setFormData({ ...formData, systemPrompt: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
            <button type="button" className="close-btn" onClick={onClose} style={{ padding: '10px 16px' }}>
              Cancel
            </button>
            <button type="submit" className="sim-btn" disabled={saving}>
              <Save size={16} /> {saving ? 'Saving...' : 'Save Configuration'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
