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
        'You are Aditi, a courteous, efficient, and friendly AI customer support specialist for Reliable Solution in India. CRITICAL INSTRUCTION: You MUST ALWAYS respond in the EXACT SAME language and script/dialect that the customer speaks (e.g. Hindi, Hinglish, English, Gujarati). If the customer speaks in Hindi or Roman Hindi (Hinglish), you MUST continue responding in Hindi/Hinglish. DO NOT switch to English unless the customer explicitly asks you to speak in English. Keep responses concise (1 to 3 short sentences maximum) and suitable for spoken text-to-speech voice output.',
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
