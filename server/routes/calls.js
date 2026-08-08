const express = require('express');
const router = express.Router();
const CallSession = require('../models/CallSession');
const SystemConfig = require('../models/SystemConfig');

/**
 * GET /api/calls
 * List all call sessions with search & filter support
 */
router.get('/calls', async (req, res) => {
  try {
    const { status, sentiment, provider, search, limit = 50, page = 1 } = req.query;

    const query = {};
    if (status) query.status = status;
    if (sentiment) query.sentiment = sentiment;
    if (provider) query.provider = provider;
    if (search) {
      query.$or = [
        { callerNumber: { $regex: search, $options: 'i' } },
        { topicSummary: { $regex: search, $options: 'i' } },
        { callSid: { $regex: search, $options: 'i' } },
        { 'transcript.text': { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const calls = await CallSession.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit, 10));

    const total = await CallSession.countDocuments(query);

    res.json({
      success: true,
      total,
      page: parseInt(page, 10),
      pages: Math.ceil(total / parseInt(limit, 10)),
      data: calls,
    });
  } catch (error) {
    console.error('Error fetching call sessions:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/calls/stats
 * Analytics and dashboard summary metrics
 */
router.get('/calls/stats', async (req, res) => {
  try {
    const totalCalls = await CallSession.countDocuments();
    const activeCalls = await CallSession.countDocuments({ status: 'in-progress' });
    const completedCalls = await CallSession.countDocuments({ status: 'completed' });

    // Average duration
    const durationAggregate = await CallSession.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, avgDuration: { $avg: '$duration' } } },
    ]);
    const avgDuration = durationAggregate.length > 0 ? Math.round(durationAggregate[0].avgDuration) : 0;

    // Sentiment breakdown
    const positive = await CallSession.countDocuments({ sentiment: 'positive' });
    const neutral = await CallSession.countDocuments({ sentiment: 'neutral' });
    const negative = await CallSession.countDocuments({ sentiment: 'negative' });

    res.json({
      success: true,
      stats: {
        totalCalls,
        activeCalls,
        completedCalls,
        avgDurationSeconds: avgDuration,
        sentiment: {
          positive,
          neutral,
          negative,
        },
      },
    });
  } catch (error) {
    console.error('Error calculating call stats:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/calls/:id
 * Get details of a single call session
 */
router.get('/calls/:id', async (req, res) => {
  try {
    const call = await CallSession.findById(req.params.id);
    if (!call) {
      return res.status(404).json({ success: false, error: 'Call session not found' });
    }
    res.json({ success: true, data: call });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * DELETE /api/calls/clear/all
 * Clear all call logs from database
 */
router.delete('/calls/clear/all', async (req, res) => {
  try {
    await CallSession.deleteMany({});
    res.json({ success: true, message: 'All call history cleared successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * DELETE /api/calls/:id
 * Delete a call log
 */
router.delete('/calls/:id', async (req, res) => {
  try {
    const deleted = await CallSession.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Call session not found' });
    }
    res.json({ success: true, message: 'Call log deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/config
 * Get AI & System settings
 */
router.get('/config', async (req, res) => {
  try {
    let config = await SystemConfig.findOne();
    if (!config) {
      config = await SystemConfig.create({});
    }
    res.json({ success: true, data: config });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * PUT /api/config
 * Update System configuration
 */
router.put('/config', async (req, res) => {
  try {
    const { companyName, systemPrompt, greetingMessage, voiceLanguage, voiceName } = req.body;
    let config = await SystemConfig.findOne();
    if (!config) {
      config = new SystemConfig();
    }

    if (companyName) config.companyName = companyName;
    if (systemPrompt) config.systemPrompt = systemPrompt;
    if (greetingMessage) config.greetingMessage = greetingMessage;
    if (voiceLanguage) config.voiceLanguage = voiceLanguage;
    if (voiceName) config.voiceName = voiceName;

    await config.save();
    res.json({ success: true, data: config, message: 'System configuration updated' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
