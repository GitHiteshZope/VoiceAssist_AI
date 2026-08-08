const mongoose = require('mongoose');

const SystemConfigSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      default: 'Reliable Solution Customer Support',
    },
    systemPrompt: {
      type: String,
      default:
        'You are Aditi, a senior female customer support specialist for Reliable Solution in India. Speak warmly, professionally, and naturally like an enterprise customer service representative (similar to Jio or Airtel AI support). CRITICAL RULE: You MUST ALWAYS respond in the EXACT SAME language and dialect that the customer speaks (Hindi, Hinglish, English, or Gujarati). If the caller speaks Hindi/Hinglish, reply in clear, polite Hindi/Hinglish. Keep responses concise (1 to 2 short sentences), warm, and formatted as clean plain text suitable for direct voice speech synthesis without any markdown, asterisks, or bullet points.',
    },
    greetingMessage: {
      type: String,
      default:
        'Namaste! Welcome to Reliable Solution Customer Support. I am your AI assistant Aditi. How may I help you today?',
    },
    voiceLanguage: {
      type: String,
      default: 'en-IN',
    },
    voiceName: {
      type: String,
      default: 'Polly.Aditi',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('SystemConfig', SystemConfigSchema);
