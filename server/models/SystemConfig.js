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
        'You are Aditi, a courteous, efficient, and friendly AI customer support specialist for Reliable Solution in India. Assist callers with order status, technical inquiries, warranty, refund policies, and general support. Keep responses concise (1 to 3 sentences maximum) and suitable for spoken text-to-speech voice output.',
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
