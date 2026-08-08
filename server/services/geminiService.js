const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini Client
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === '' || apiKey === 'YOUR_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenerativeAI(apiKey);
};

/**
 * Generate AI agent response for a given call conversation history
 */
const generateResponse = async (transcriptHistory = [], newUserText = '', customSystemPrompt = null) => {
  const genAI = getGeminiClient();
  const defaultPrompt =
    customSystemPrompt ||
    'You are Aditi, a senior female customer support specialist for Reliable Solution in India. Speak warmly, professionally, and naturally like an enterprise customer service representative (similar to Jio or Airtel AI support). CRITICAL RULE: You MUST ALWAYS respond in the EXACT SAME language and dialect that the customer speaks (Hindi, Hinglish, English, or Gujarati). If the caller speaks Hindi/Hinglish, reply in clear, polite Hindi/Hinglish. Keep responses concise (1 to 2 short sentences), warm, and formatted as clean plain text suitable for direct voice speech synthesis without any markdown, asterisks, or bullet points.';

  if (!genAI) {
    console.log('⚠️ GEMINI_API_KEY not configured. Using intelligent language-aware fallback assistant logic.');
    return generateFallbackResponse(newUserText, transcriptHistory);
  }

  try {
    let model;
    try {
      model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    } catch (e) {
      model = genAI.getGenerativeModel({ model: 'gemini-pro' });
    }

    // Format chat history into Gemini format
    const formattedHistory = transcriptHistory
      .filter((t) => t.role === 'user' || t.role === 'assistant')
      .map((t) => ({
        role: t.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: t.text }],
      }));

    const chat = model.startChat({
      history: formattedHistory,
      systemInstruction: defaultPrompt,
    });

    const result = await chat.sendMessage(newUserText);
    const responseText = result.response.text().trim();
    return responseText;
  } catch (error) {
    console.error('Gemini API Error:', error.message);
    return generateFallbackResponse(newUserText, transcriptHistory);
  }
};

/**
 * Perform automated post-call summary & sentiment analysis
 */
const analyzeCall = async (transcript = []) => {
  if (!transcript || transcript.length === 0) {
    return {
      sentiment: 'neutral',
      summary: 'Call ended with no customer dialogue.',
    };
  }

  const conversationText = transcript
    .map((t) => `${t.role.toUpperCase()}: ${t.text}`)
    .join('\n');

  const genAI = getGeminiClient();
  if (!genAI) {
    return generateFallbackAnalysis(transcript);
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `Analyze this customer support call transcript and return JSON ONLY matching this format:
{
  "sentiment": "positive" | "neutral" | "negative",
  "summary": "Short 1-2 sentence executive summary of customer issue and resolution."
}

Transcript:
${conversationText}`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text().trim();
    const cleanJson = responseText.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(cleanJson);
    return {
      sentiment: ['positive', 'neutral', 'negative'].includes(parsed.sentiment) ? parsed.sentiment : 'neutral',
      summary: parsed.summary || 'Summary unavailable',
    };
  } catch (error) {
    console.error('Gemini Call Analysis Error:', error.message);
    return generateFallbackAnalysis(transcript);
  }
};

/**
 * Helper to detect if user/history conversation is in Hindi or Hinglish
 */
function isHindiOrHinglish(userInput = '', history = []) {
  const conversationString = (userInput + ' ' + history.map((h) => h.text).join(' ')).toLowerCase();
  const keywords = [
    'kya', 'aap', 'mujhe', 'bata', 'batao', 'sakte', 'ho', 'hai', 'hain', 'kaise', 'kab',
    'kaha', 'kar', 'karo', 'bhai', 'namaste', 'shukriya', 'dhanyawad', 'mera', 'meri',
    'mere', 'de', 'do', 'chahiye', 'kuch', 'dene', 'mil', 'milega', 'nahin', 'nahi', 'samajh'
  ];
  return keywords.some((kw) => conversationString.includes(kw));
}

/**
 * Intelligent language-aware local fallback when Gemini API key is missing or model fails
 */
function generateFallbackResponse(userInput, history = []) {
  const text = (userInput || '').toLowerCase();
  const isHindi = isHindiOrHinglish(userInput, history);

  if (isHindi) {
    if (text.includes('hello') || text.includes('hi') || text.includes('namaste') || text.includes('kaise')) {
      return 'Namaste! Reliable Solution Support mein aapka swagat hai. Main aapki kya sahayata kar sakti hoon?';
    }
    if (text.includes('order') || text.includes('track') || text.includes('status') || text.includes('kahan')) {
      return 'Haan bilkul! Main aapke order ka status check kar sakti hoon. Kripya apna 6-digit order number batayen?';
    }
    if (text.includes('refund') || text.includes('return') || text.includes('cancel') || text.includes('wapas')) {
      return 'Hum 5 se 7 working days mein return aur refund process karte hain. Kya aap recent invoice ke liye return initiating request chahte hain?';
    }
    if (text.includes('hours') || text.includes('time') || text.includes('location') || text.includes('surat') || text.includes('samay')) {
      return 'Hamara main Surat support center Monday se Saturday, subah 9 baje se shaam 7 baje tak khula rehta hai.';
    }
    if (text.includes('bye') || text.includes('thank') || text.includes('dhanyawad') || text.includes('shukriya') || text.includes('bus')) {
      return 'Reliable Solution ko call karne ke liye aapka bohot dhanyawad! Aapka din shubh ho.';
    }

    return `Main samajh gayi ki aap "${userInput}" ke baare mein pooch rahe hain. Main aapki poori madad karungi. Kya aap thoda aur detail bata sakte hain?`;
  }

  // English Fallbacks
  if (text.includes('hello') || text.includes('hi') || text.includes('namaste')) {
    return 'Namaste! Thank you for calling Reliable Solution Support. How can I assist you with your order or service today?';
  }
  if (text.includes('order') || text.includes('track') || text.includes('status')) {
    return 'I can help check your order status. Could you please state your 6-digit order number?';
  }
  if (text.includes('refund') || text.includes('return') || text.includes('cancel')) {
    return 'We process returns and refunds within 5 to 7 business days. Would you like me to initiate a return request for your recent invoice?';
  }
  if (text.includes('hours') || text.includes('time') || text.includes('location') || text.includes('surat')) {
    return 'Our main Surat support branch operates Monday through Saturday, from 9:00 AM to 7:00 PM IST.';
  }
  if (text.includes('bye') || text.includes('thank') || text.includes('stop')) {
    return 'Thank you for choosing Reliable Solution. Have a wonderful day ahead!';
  }

  return `I understand you are asking about "${userInput}". Our support team is happy to assist you. Is there anything specific regarding account or product services I can clarify?`;
}

function generateFallbackAnalysis(transcript) {
  const allText = transcript.map((t) => t.text).join(' ').toLowerCase();
  let sentiment = 'neutral';
  if (allText.includes('thank') || allText.includes('great') || allText.includes('good') || allText.includes('awesome')) {
    sentiment = 'positive';
  } else if (allText.includes('bad') || allText.includes('worst') || allText.includes('refund') || allText.includes('delay') || allText.includes('complaint')) {
    sentiment = 'negative';
  }

  const userMessages = transcript.filter((t) => t.role === 'user').map((t) => t.text);
  const summary = userMessages.length > 0 
    ? `Customer inquired about: "${userMessages[0]}". AI provided interactive voice guidance.` 
    : 'Brief customer call session recorded.';

  return { sentiment, summary };
}

module.exports = {
  generateResponse,
  analyzeCall,
};
