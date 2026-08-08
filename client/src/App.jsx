import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import MetricsOverview from './components/MetricsOverview';
import LiveCallFeed from './components/LiveCallFeed';
import CallSimulator from './components/CallSimulator';
import CallHistoryTable from './components/CallHistoryTable';
import TranscriptModal from './components/TranscriptModal';
import SystemSettings from './components/SystemSettings';
import { api, socket } from './services/api';

export default function App() {
  const [stats, setStats] = useState({
    totalCalls: 0,
    activeCalls: 0,
    avgDurationSeconds: 0,
    sentiment: { positive: 0, neutral: 0, negative: 0 },
  });
  const [calls, setCalls] = useState([]);
  const [activeCall, setActiveCall] = useState(null);
  const [selectedCallModal, setSelectedCallModal] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [config, setConfig] = useState({ companyName: 'Reliable Solution Customer Support' });

  useEffect(() => {
    fetchInitialData();

    // Listen to real-time socket events
    socket.on('connect', () => {
      console.log('Connected to real-time telephony server via Socket.io');
    });

    socket.on('call_started', (session) => {
      console.log('⚡ Socket event [call_started]:', session);
      setActiveCall(session);
      fetchStats();
      fetchCalls();
    });

    socket.on('transcript_update', (data) => {
      console.log('⚡ Socket event [transcript_update]:', data);
      setActiveCall((prev) => {
        if (!prev) return prev;
        if (prev.callSid !== data.callSid) return prev;

        const updatedTranscript = [...(prev.transcript || []), { role: data.role, text: data.text, timestamp: data.timestamp }];
        return { ...prev, transcript: updatedTranscript };
      });
    });

    socket.on('call_ended', (session) => {
      console.log('⚡ Socket event [call_ended]:', session);
      setActiveCall((prev) => (prev?.callSid === session.callSid ? null : prev));
      fetchStats();
      fetchCalls();
    });

    return () => {
      socket.off('call_started');
      socket.off('transcript_update');
      socket.off('call_ended');
    };
  }, []);

  const fetchInitialData = async () => {
    await Promise.all([fetchStats(), fetchCalls(), fetchConfig()]);
  };

  const fetchStats = async () => {
    try {
      const res = await api.getStats();
      if (res.data.success) {
        setStats(res.data.stats);
      }
    } catch (err) {
      console.error('Error loading stats:', err);
    }
  };

  const fetchCalls = async () => {
    try {
      const res = await api.getCalls({ limit: 50 });
      if (res.data.success) {
        setCalls(res.data.data);

        // Check if there is an active in-progress call
        const inProgress = res.data.data.find((c) => c.status === 'in-progress');
        if (inProgress && !activeCall) {
          setActiveCall(inProgress);
        }
      }
    } catch (err) {
      console.error('Error loading calls:', err);
    }
  };

  const fetchConfig = async () => {
    try {
      const res = await api.getConfig();
      if (res.data.success && res.data.data) {
        setConfig(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching system config:', err);
    }
  };

  const handleDeleteCall = async (id) => {
    if (!window.confirm('Are you sure you want to delete this call record?')) return;
    try {
      await api.deleteCall(id);
      fetchCalls();
      fetchStats();
    } catch (err) {
      console.error('Error deleting call:', err);
    }
  };

  const handleClearAllHistory = async () => {
    if (!window.confirm('Are you sure you want to clear all call history?')) return;
    try {
      await api.clearAllCalls();
      fetchCalls();
      fetchStats();
    } catch (err) {
      console.error('Error clearing call history:', err);
    }
  };

  return (
    <div className="app-container">
      <Header
        companyName={config.companyName || 'Reliable Solution Support'}
        onOpenSettings={() => setShowSettings(true)}
      />

      <main className="main-content">
        {/* Top Analytics Metrics */}
        <MetricsOverview stats={stats} />

        {/* Dashboard Main Grid: Active Call Stream + Browser Call Simulator */}
        <div className="dashboard-grid">
          <div>
            <LiveCallFeed activeCall={activeCall} />
          </div>
          <div>
            <CallSimulator onCallStateChange={(session) => setActiveCall(session)} />
          </div>
        </div>

        {/* Call Sessions History Table */}
        <CallHistoryTable
          calls={calls}
          onSelectCall={(call) => setSelectedCallModal(call)}
          onDeleteCall={handleDeleteCall}
          onClearAll={handleClearAllHistory}
        />
      </main>

      {/* Transcript View Modal */}
      {selectedCallModal && (
        <TranscriptModal
          call={selectedCallModal}
          onClose={() => setSelectedCallModal(null)}
        />
      )}

      {/* AI System Settings Modal */}
      {showSettings && (
        <SystemSettings
          onClose={() => setShowSettings(false)}
          onSaveSuccess={(newConfig) => setConfig(newConfig)}
        />
      )}
    </div>
  );
}
