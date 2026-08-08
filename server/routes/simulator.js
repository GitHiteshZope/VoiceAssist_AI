const express = require('express');
const router = express.Router();
const CallSession = require('../models/CallSession');
const SystemConfig = require('../models/SystemConfig');
const geminiService = require('../services/geminiService');
const socketService = require('../services/socketService');

async function getConfig() {
  let config = await SystemConfig.findOne();
  if (!config) {
    config = await SystemConfig.create({});
  }
  return config;
}

/**
 * 1. START BROWSER SIMULATED CALL
 */
router.post('/start', async (req, res) => {
  try {
    const { callerName = 'Interviewer Demo Caller (+91 98765 43210)' } = req.body;
    const callSid = `sim-${Date.now()}`;
    const config = await getConfig();

    const session = await CallSession.create({
      callSid: callSid,
      callerNumber: callerName,
      provider: 'browser-simulator',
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

    // Notify Dashboard
    socketService.emitEvent('call_started', session);

    res.json({
      success: true,
      callSid: callSid,
      greetingMessage: config.greetingMessage,
      session,
    });
  } catch (error) {
    console.error('Error starting simulator call:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * 2. PROCESS SPEECH MESSAGE FROM BROWSER SIMULATOR
 */
router.post('/message', async (req, res) => {
  try {
    const { callSid, userSpeech } = req.body;
    const config = await getConfig();

    if (!callSid || !userSpeech) {
      return res.status(400).json({ success: false, error: 'callSid and userSpeech are required' });
    }

    const session = await CallSession.findOne({ callSid });
    if (!session) {
      return res.status(404).json({ success: false, error: 'Session not found' });
    }

    // 1. Save user input
    session.transcript.push({
      role: 'user',
      text: userSpeech,
      timestamp: new Date(),
    });
    await session.save();

    // Socket update for User speech
    socketService.emitEvent('transcript_update', {
      callSid,
      role: 'user',
      text: userSpeech,
      timestamp: new Date(),
    });

    // 2. Query Gemini AI for response
    const aiResponseText = await geminiService.generateResponse(
      session.transcript,
      userSpeech,
      config.systemPrompt
    );

    // 3. Save AI response
    session.transcript.push({
      role: 'assistant',
      text: aiResponseText,
      timestamp: new Date(),
    });
    await session.save();

    // Socket update for AI response
    socketService.emitEvent('transcript_update', {
      callSid,
      role: 'assistant',
      text: aiResponseText,
      timestamp: new Date(),
    });

    res.json({
      success: true,
      aiResponse: aiResponseText,
      session,
    });
  } catch (error) {
    console.error('Error in simulator message:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * 3. END BROWSER SIMULATED CALL
 */
router.post('/end', async (req, res) => {
  try {
    const { callSid } = req.body;

    const session = await CallSession.findOne({ callSid });
    if (!session) {
      return res.status(404).json({ success: false, error: 'Session not found' });
    }

    const endTime = new Date();
    const durationSeconds = Math.round((endTime - new Date(session.startTime)) / 1000);

    session.status = 'completed';
    session.endTime = endTime;
    session.duration = durationSeconds;

    // AI Post-Call Analysis
    const analysis = await geminiService.analyzeCall(session.transcript);
    session.sentiment = analysis.sentiment;
    session.topicSummary = analysis.summary;
    await session.save();

    // Socket update for Call Ended
    socketService.emitEvent('call_ended', session);

    res.json({
      success: true,
      message: 'Simulated call ended successfully',
      session,
      analysis,
    });
  } catch (error) {
    console.error('Error ending simulated call:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
