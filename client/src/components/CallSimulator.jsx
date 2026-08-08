import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, PhoneCall, PhoneOff, Send, Volume2 } from 'lucide-react';
import { api } from '../services/api';

export default function CallSimulator({ onCallStateChange }) {
  const [inCall, setInCall] = useState(false);
  const [callSid, setCallSid] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [inputText, setInputText] = useState('');
  const [statusMessage, setStatusMessage] = useState('Ready for testing');
  const [speakerActive, setSpeakerActive] = useState(true);

  const recognitionRef = useRef(null);

  // Initialize Web Speech API Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-IN'; // Indian English Speech Recognition

      recognition.onstart = () => {
        setIsListening(true);
        setStatusMessage('Listening to your speech (en-IN)...');
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        console.log('Recognized speech:', transcript);
        setInputText(transcript);
        handleSendSpeech(transcript);
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        setStatusMessage(`Mic notice: ${event.error}. You can also type text below.`);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, [callSid]);

  const speakText = (text) => {
    if (!speakerActive || !window.speechSynthesis) return;
    window.speechSynthesis.cancel(); // Stop ongoing speech

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-IN'; // Indian English accent
    utterance.rate = 1.0;

    // Pick Indian female voice if available in browser
    const voices = window.speechSynthesis.getVoices();
    const indianVoice = voices.find(
      (v) => v.lang.includes('en-IN') || v.lang.includes('hi-IN') || v.name.includes('India') || v.name.includes('Veena') || v.name.includes('Aditi')
    );
    if (indianVoice) {
      utterance.voice = indianVoice;
    }

    window.speechSynthesis.speak(utterance);
  };

  const handleStartCall = async () => {
    try {
      setStatusMessage('Connecting call session...');
      const res = await api.startSimulator({
        callerName: 'Interviewer Demo (+91-Surat)',
      });

      if (res.data.success) {
        setInCall(true);
        setCallSid(res.data.callSid);
        setStatusMessage('Call connected! AI Agent Aditi is on the line.');
        speakText(res.data.greetingMessage);

        if (onCallStateChange) onCallStateChange(res.data.session);
      }
    } catch (err) {
      console.error('Start call error:', err);
      setStatusMessage('Failed to start simulator session.');
    }
  };

  const handleSendSpeech = async (textToSend) => {
    const message = textToSend || inputText;
    if (!message || !message.trim() || !callSid) return;

    try {
      setInputText('');
      setStatusMessage('Sending speech to Gemini AI...');

      const res = await api.sendSimulatorMessage({
        callSid,
        userSpeech: message,
      });

      if (res.data.success) {
        setStatusMessage('AI response received.');
        speakText(res.data.aiResponse);
      }
    } catch (err) {
      console.error('Send message error:', err);
      setStatusMessage('Error processing voice message.');
    }
  };

  const handleToggleMic = () => {
    if (!recognitionRef.current) {
      alert('Browser Speech Recognition is not supported on this browser. Please type your message in the text box below!');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  const handleEndCall = async () => {
    if (!callSid) return;
    try {
      setStatusMessage('Ending call & analyzing sentiment...');
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      if (recognitionRef.current && isListening) recognitionRef.current.stop();

      await api.endSimulator({ callSid });
      setInCall(false);
      setCallSid(null);
      setStatusMessage('Call ended. Session stored in database.');

      if (onCallStateChange) onCallStateChange(null);
    } catch (err) {
      console.error('End call error:', err);
    }
  };

  return (
    <div className="simulator-box glass-card">
      <div className="section-title">
        <PhoneCall size={18} color="var(--accent-primary)" />
        Browser Call Simulator
      </div>
      <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
        Test the complete AI customer support phone call loop right inside your browser!
      </p>

      {!inCall ? (
        <button className="sim-btn" onClick={handleStartCall}>
          <PhoneCall size={18} />
          Start Demo Voice Call
        </button>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              className={`sim-btn ${isListening ? 'sim-btn-danger' : ''}`}
              style={{ flex: 1 }}
              onClick={handleToggleMic}
            >
              {isListening ? <MicOff size={18} /> : <Mic size={18} />}
              {isListening ? 'Listening...' : 'Speak via Mic'}
            </button>

            <button className="sim-btn sim-btn-danger" onClick={handleEndCall}>
              <PhoneOff size={18} />
              End Call
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendSpeech();
            }}
            style={{ display: 'flex', gap: '8px' }}
          >
            <input
              type="text"
              className="form-control"
              placeholder="Or type speech text here..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              style={{ flex: 1 }}
            />
            <button type="submit" className="sim-btn" style={{ padding: '0 16px' }}>
              <Send size={16} />
            </button>
          </form>
        </div>
      )}

      <div style={{ fontSize: '0.78rem', color: 'var(--accent-cyan)', background: 'rgba(6,182,212,0.08)', padding: '8px 12px', borderRadius: '8px', border: '1px solid rgba(6,182,212,0.2)' }}>
        ℹ️ {statusMessage}
      </div>
    </div>
  );
}
