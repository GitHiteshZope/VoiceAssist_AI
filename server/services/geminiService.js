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
    'You are Aditi, an Indian customer support agent for Reliable Solution. Keep responses concise (1 to 3 short sentences), polite, natural for spoken voice output, and directly address the user query.';

  if (!genAI) {
    console.log('⚠️ GEMINI_API_KEY not configured. Using intelligent fallback assistant logic.');
    return generateFallbackResponse(newUserText, transcriptHistory);
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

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
 * Intelligent local fallback when Gemini API key is missing/unreachable
 */
function generateFallbackResponse(userInput, history) {
  const text = (userInput || '').toLowerCase();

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
