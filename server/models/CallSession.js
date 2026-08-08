const mongoose = require('mongoose');

const TranscriptSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ['user', 'assistant', 'system'],
    required: true,
  },
  text: {
    type: String,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

const CallSessionSchema = new mongoose.Schema(
  {
    callSid: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    callerNumber: {
      type: String,
      default: 'Unknown Customer',
    },
    provider: {
      type: String,
      enum: ['twilio', 'browser-simulator'],
      default: 'twilio',
    },
    status: {
      type: String,
      enum: ['initiated', 'in-progress', 'completed', 'failed'],
      default: 'initiated',
    },
    startTime: {
      type: Date,
      default: Date.now,
    },
    endTime: {
      type: Date,
    },
    duration: {
      type: Number,
      default: 0,
    },
    transcript: [TranscriptSchema],
    sentiment: {
      type: String,
      enum: ['positive', 'neutral', 'negative', 'pending'],
      default: 'pending',
    },
    topicSummary: {
      type: String,
      default: 'Ongoing call session...',
    },
    aiModelUsed: {
      type: String,
      default: 'gemini-1.5-flash',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('CallSession', CallSessionSchema);
