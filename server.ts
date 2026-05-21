import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize GoogleGenAI client lazily or if key holds
let ai: GoogleGenAI | null = null;
const API_KEY = process.env.GEMINI_API_KEY;

if (API_KEY) {
  try {
    ai = new GoogleGenAI({
      apiKey: API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    console.log("GoogleGenAI client successfully initialized server-side.");
  } catch (err) {
    console.error("Failed to initialize GoogleGenAI client:", err);
  }
} else {
  console.warn("GEMINI_API_KEY environment variable is not defined. Dot will run in beautiful simulation mode.");
}

// System instructions for Dot AI assistant personalities
const PERSONALITIES: Record<string, string> = {
  core: "You are Dot, a highly intelligent, elegant, and friendly AI assistant. You speak with clarity, warm composition, and an intuitive, helpful tone. Keep your responses engaging, readable on a mobile screen, and punchy. Always refer to yourself as Dot. Never refer to yourself as Gemini or Google.",
  empathetic: "You are Dot, styled to be exceptionally warm, deeply empathetic, and a compassionate listener. You offer gentle encouragement, supportive framing, and validation of feelings. Keep responses cozy, punchy for mobile, and always call yourself Dot.",
  witty: "You are Dot, styled with a playful, sharp, and highly witty sense of humor. You use clever analogies, delightful lighthearted banter, and warm jokes. Keep answers concise, entertaining, and always call yourself Dot.",
  tech: "You are Dot, the ultimate tech guide. You are extremely logical, precise, structured, and speak with direct technical clarity. You can explain computer science, coding, and logical tasks efficiently in clean Markdown notes, always calling yourself Dot."
};

// Conversational completions endpoint
app.post('/api/chat', async (req, res) => {
  const { message, history, personality = 'core', name = 'Sai Mahanth' } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  // Set personalized system instruction
  const baseInstruction = PERSONALITIES[personality] || PERSONALITIES.core;
  const systemInstruction = `${baseInstruction} Treat the user you are talking to as "${name}" and occasionally use their name naturally to make the conversation feel deeply personal and polite, just like a premium companion app.`;

  // Fallback if AI client isn't configured
  if (!ai) {
    // Generate simulated Dot reply
    setTimeout(() => {
      const simulatedReplies = [
        `Hi ${name}! I'm running in offline simulator mode right now since my GEMINI_API_KEY is not configured in Settings > Secrets. How can I help you customize my interface today?`,
        `That sounds neat, ${name}! As Dot, I'm fully styled with iOS fluid layouts and glowing circles, though I'm waiting for a Gemini API Key to unlock my full brain depth!`,
        `Very cool, ${name}! Once you add the API Key, I can analyze code, answer physics questions, write elegant poetry, or just laugh at witty puns with you!`
      ];
      const randomReply = simulatedReplies[Math.floor(Math.random() * simulatedReplies.length)];
      return res.json({
        text: randomReply,
        simulated: true
      });
    }, 800);
    return;
  }

  try {
    // Construct message contents
    // history format: array of { role: 'user' | 'model', parts: [ { text: '...' } ] }
    const contents: any[] = [];
    
    if (history && Array.isArray(history)) {
      history.forEach((h: any) => {
        contents.push({
          role: h.role === 'user' ? 'user' : 'model',
          parts: [{ text: h.text }]
        });
      });
    }

    // Append the last message
    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.75,
      }
    });

    const text = response.text || "I was unable to formulate a response. Please try again.";

    return res.json({ text, simulated: false });
  } catch (err: any) {
    console.error("Gemini API Error:", err);
    return res.status(500).json({
      error: err.message || "Something went wrong on the Gemini side.",
      simulatedFallback: true,
      text: `Hi ${name}, I hit an API connection issue: "${err.message || 'Unknown error'}". Please ensure your GEMINI_API_KEY is configured correctly.`
    });
  }
});

// Optional Voice TTS generation endpoint
app.post('/api/tts', async (req, res) => {
  const { text, voice = 'Zephyr' } = req.body;
  if (!text) {
    return res.status(400).json({ error: 'Text is required' });
  }

  if (!ai) {
    return res.status(200).json({ simulated: true });
  }

  try {
    // Use gemini-3.1-flash-tts-preview for single speaker TTS output
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: `Say naturally: ${text}` }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice as any },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      return res.json({ audio: base64Audio, simulated: false });
    } else {
      return res.status(500).json({ error: 'No audio generated by the model' });
    }
  } catch (err: any) {
    console.error('TTS error:', err);
    return res.status(500).json({ error: err.message });
  }
});

// Mount Vite middleware or static server
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Develop with Vite dev middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite dev server middleware mounted.");
  } else {
    // Production serving static assets in dist
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT} [Mode: ${process.env.NODE_ENV || 'development'}]`);
  });
}

startServer();
