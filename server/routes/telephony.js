const express = require('express');
const router = express.Router();
const twilio = require('twilio');
const CallSession = require('../models/CallSession');
const SystemConfig = require('../models/SystemConfig');
const geminiService = require('../services/geminiService');
const socketService = require('../services/socketService');

/**
 * Helper to fetch system config or default values
 */
async function getConfig() {
  let config = await SystemConfig.findOne();
  if (!config) {
    config = await SystemConfig.create({});
  }
  return config;
}

/**
 * 1. INCOMING CALL WEBHOOK
 * Twilio POSTs to this endpoint when a call is received.
 */
router.post('/incoming-call', async (req, res) => {
  try {
    const { CallSid, From, FromCity, FromCountry } = req.body;
    const callId = CallSid || `twilio-${Date.now()}`;
    const callerNumber = From || 'Customer (+91-Surat)';
    const config = await getConfig();

    console.log(`📞 Incoming call from ${callerNumber} (CallSid: ${callId})`);

    // Create session in MongoDB
    const session = await CallSession.create({
      callSid: callId,
      callerNumber: callerNumber,
      provider: 'twilio',
      status: 'in-progress',
      startTime: new Date(),
      transcript: [
        {
          role: 'assistant',
          text: config.greetingMessage,
          timestamp: new Date(),
        },
      ],
    });

    // Notify React Dashboard via Socket.io
    socketService.emitEvent('call_started', session);

    // Build TwiML response
    const twiml = new twilio.twiml.VoiceResponse();
    twiml.say(
      {
        voice: config.voiceName || 'Polly.Aditi',
        language: config.voiceLanguage || 'en-IN',
      },
      config.greetingMessage
    );

    // Gather Speech Input
    const gather = twiml.gather({
      input: 'speech',
      language: config.voiceLanguage || 'en-IN',
      action: `/api/telephony/process-speech?callSid=${encodeURIComponent(callId)}`,
      method: 'POST',
      timeout: 4,
      speechTimeout: 'auto',
    });

    twiml.say(
      {
        voice: config.voiceName || 'Polly.Aditi',
        language: config.voiceLanguage || 'en-IN',
      },
      'I did not hear any input. Thank you for calling Reliable Solution Support. Goodbye!'
    );
    twiml.hangup();

    res.type('text/xml');
    return res.send(twiml.toString());
  } catch (error) {
    console.error('Error handling incoming call webhook:', error);
    const twiml = new twilio.twiml.VoiceResponse();
    twiml.say('An error occurred on our server. Please try calling again later.');
    twiml.hangup();
    res.type('text/xml');
    return res.send(twiml.toString());
  }
});

/**
 * 2. PROCESS SPEECH WEBHOOK
 * Twilio POSTs SpeechResult after user speaks into the call.
 */
router.post('/process-speech', async (req, res) => {
  try {
    const callSid = req.query.callSid || req.body.CallSid;
    const speechResult = req.body.SpeechResult;
    const config = await getConfig();

    console.log(`🎙️ Speech received for call ${callSid}: "${speechResult}"`);

    const twiml = new twilio.twiml.VoiceResponse();

    if (!speechResult || speechResult.trim() === '') {
      twiml.say(
        {
          voice: config.voiceName || 'Polly.Aditi',
          language: config.voiceLanguage || 'en-IN',
        },
        'Sorry, I could not hear you clearly. Could you please repeat?'
      );

      twiml.gather({
        input: 'speech',
        language: config.voiceLanguage || 'en-IN',
        action: `/api/telephony/process-speech?callSid=${encodeURIComponent(callSid)}`,
        method: 'POST',
        timeout: 4,
        speechTimeout: 'auto',
      });

      res.type('text/xml');
      return res.send(twiml.toString());
    }

    // Find Call Session in DB
    const session = await CallSession.findOne({ callSid });
    if (!session) {
      console.warn(`Session not found for callSid: ${callSid}`);
    }

    // 1. Add User speech to DB transcript
    if (session) {
      session.transcript.push({
        role: 'user',
        text: speechResult,
        timestamp: new Date(),
      });
      await session.save();

      // Emit live transcript update to UI
      socketService.emitEvent('transcript_update', {
        callSid,
        role: 'user',
        text: speechResult,
        timestamp: new Date(),
      });
    }

    // Check for call ending keywords
    const lowerSpeech = speechResult.toLowerCase();
    const isGoodbye =
      lowerSpeech.includes('bye') ||
      lowerSpeech.includes('goodbye') ||
      lowerSpeech.includes('thank you that is all') ||
      lowerSpeech.includes('no that is all');

    // 2. Generate AI Response via Gemini
    const history = session ? session.transcript : [];
    const aiResponseText = await geminiService.generateResponse(
      history,
      speechResult,
      config.systemPrompt
    );

    // 3. Add AI response to DB transcript
    if (session) {
      session.transcript.push({
        role: 'assistant',
        text: aiResponseText,
        timestamp: new Date(),
      });
      await session.save();

      // Emit live AI response to UI
      socketService.emitEvent('transcript_update', {
        callSid,
        role: 'assistant',
        text: aiResponseText,
        timestamp: new Date(),
      });
    }

    // Return TwiML with AI speech response
    twiml.say(
      {
        voice: config.voiceName || 'Polly.Aditi',
        language: config.voiceLanguage || 'en-IN',
      },
      aiResponseText
    );

    if (isGoodbye) {
      twiml.say(
        {
          voice: config.voiceName || 'Polly.Aditi',
          language: config.voiceLanguage || 'en-IN',
        },
        'Thank you for calling Reliable Solution. Have a wonderful day!'
      );
      twiml.hangup();
    } else {
      // Continue gathering customer speech for multi-turn conversation
      twiml.gather({
        input: 'speech',
        language: config.voiceLanguage || 'en-IN',
        action: `/api/telephony/process-speech?callSid=${encodeURIComponent(callSid)}`,
        method: 'POST',
        timeout: 4,
        speechTimeout: 'auto',
      });
    }

    res.type('text/xml');
    return res.send(twiml.toString());
  } catch (error) {
    console.error('Error processing speech webhook:', error);
    const twiml = new twilio.twiml.VoiceResponse();
    twiml.say('I encountered an issue processing your response. Let me transfer you.');
    twiml.hangup();
    res.type('text/xml');
    return res.send(twiml.toString());
  }
});

/**
 * 3. CALL STATUS WEBHOOK
 * Twilio POSTs when call status changes (e.g., completed).
 */
router.post('/call-status', async (req, res) => {
  try {
    const { CallSid, CallStatus, CallDuration } = req.body;
    console.log(`📌 Call status update: CallSid ${CallSid} -> ${CallStatus} (${CallDuration}s)`);

    const session = await CallSession.findOne({ callSid: CallSid });

    if (session) {
      session.status = 'completed';
      session.endTime = new Date();
      session.duration = parseInt(CallDuration || '0', 10);

      // Perform AI Sentiment & Summary analysis
      const analysis = await geminiService.analyzeCall(session.transcript);
      session.sentiment = analysis.sentiment;
      session.topicSummary = analysis.summary;
      await session.save();

      // Emit event to Dashboard
      socketService.emitEvent('call_ended', session);
    }

    res.status(200).send('OK');
  } catch (error) {
    console.error('Error handling call status webhook:', error);
    res.status(500).send('Error');
  }
});

module.exports = router;
