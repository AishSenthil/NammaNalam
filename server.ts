import http from 'http';
import express from 'express';
import { fileURLToPath } from 'url';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json());

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// API Route for AI meal plan customization / advice
app.post('/api/gemini-recommend', async (req, res) => {
  try {
    const { prompt, profileType, healthCondition } = req.body;
    
    const fullPrompt = `You are an expert South Indian Clinical Nutritionist, Ayurvedic Dietary Consultant, and Pediatric Nutrition Specialist.
User Profile: ${profileType || 'General Family'}
Health Focus: ${healthCondition || 'General Wellness & Therapeutic South Indian Diet'}
User Request / Question: ${prompt}

Provide a detailed, practical, delicious, and authentic South Indian recommendation. Include:
1. Nutritional benefits tailored to the condition (e.g. cholesterol lowering, thyroid support, kidney/liver friendly, gut health, or kid nutrition).
2. Key authentic ingredients (e.g., millets, red rice, moringa/drumstick, moong dal, fenugreek/methi, garlic, turmeric, buttermilk).
3. Easy preparation steps or modifications.
4. Professional dietary tips (what to avoid, what to include).
Format cleanly with clear headings and bullet points.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: fullPrompt,
    });

    res.json({ success: true, text: response.text });
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    res.status(500).json({ success: false, error: error.message || 'Failed to generate recommendation' });
  }
});

async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production';
  const port = Number(process.env.PORT) || 3000;
  const httpServer = http.createServer(app);

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

startServer();
