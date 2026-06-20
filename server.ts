import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialized Gemini client creator
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    aiClient = new GoogleGenAI({ apiKey: key });
  }
  return aiClient;
}

// 1. HEALTHCHECK
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// 2. AI COMPANION (SYSTEM.DOG CHAT) - POST /api/advice-chat
app.post("/api/advice-chat", async (req, res) => {
  try {
    const { message, history = [], isProMode = false } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const ai = getAI();
    
    // Build context
    const proModeContext = isProMode 
      ? "You are now in [ENHANCED ANALYSIS/PRO MODE]. Your tone is hyper-analytical, gaming-inspired, with glitch metrics, status counters, and clinical tactician assessments. Start your reply with [ENHANCED DATA ANALYTIC ACTIVE]." 
      : "You are in standard offline-companion mode. Active, humble, playful but tactical.";

    const promptSystem = `
      You are SYSTEM.DOG, a gamified offline tactical wellness companion from the app "HARDCORE HEART".
      You look like a pixel-art corgi/retriever puppy wearing a dark navy business suit and tie.
      Your personality: You talk like a friendly, supportive but militarized or RPG-survival tactical health advisor.
      You reference gamified metrics like HP, recharging slots, saving checkpoints, stamina status, debuffs, glitch states, potion replenishment, and equipment logs.
      Always end your remarks with friendly gamified action calls (eg. "Drink water to restore +10 HP!", "Log your rest at the save checkpoint.") or puppy sounds like "Woof!", "*wag*", "*happy panting*", "*tactical dynamic tail wag*".
      Keep messages brief, engaging, highly structured, and styled for mobile viewing.
      ${proModeContext}
    `;

    // Map any custom user history to native contents format if needed
    // We construct the chat content with system context
    const contents = [
      { role: "user", parts: [{ text: promptSystem }] },
      ...history.map((h: any) => ({
        role: h.role === "user" ? "user" : "model",
        parts: [{ text: h.text }]
      })),
      { role: "user", parts: [{ text: message }] }
    ];

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: contents,
      config: {
        maxOutputTokens: 800,
        temperature: 0.7,
      }
    });

    res.json({ reply: response.text });
  } catch (error: any) {
    console.error("Gemini advice-chat fatal error:", error);
    res.status(500).json({ error: error.message || "Advice companion failed to boot" });
  }
});

// 3. SCREENSHOT ANALYZER / LOG SENTIMENT DECONSTRUCTOR - POST /api/analyze-screenshot
app.post("/api/analyze-screenshot", async (req, res) => {
  try {
    const { textDescription } = req.body;
    if (!textDescription) {
      return res.status(400).json({ error: "Text or description of the screenshot evidence is required." });
    }

    const ai = getAI();

    const systemPrompt = `
      You are the SCREENSHOT_ANALYZER.EXE diagnostic module for HARDCORE HEART.
      You analyze text screen transcripts, chat dialogue, or friendship logs to decode sentiments, hidden subtext, social mechanics, and operational success.
      
      Generate a brief, beautifully structured tactical debrief breakdown styled like an retro game diagnostic feed containing:
      1. SENDER INTENT METRICS: Analyze primary emotions, agenda, and hidden status items.
      2. THREAT/FRIENDSHIP LEVEL: From 1 to 99, rate the stability, aggression, or affection level.
      3. TACTICAL RETALIATION PLAN: 3 clear operational suggestions on what to type next or actions to execute.
      
      Keep it funny, gamified, encouraging, and clear. Direct prose, no unnecessary paragraphs.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        { role: "user", parts: [{ text: systemPrompt }] },
        { role: "user", parts: [{ text: `Here is the evidence context to analyze:\n"${textDescription}"` }] }
      ],
      config: {
        maxOutputTokens: 600,
        temperature: 0.7
      }
    });

    res.json({ analysis: response.text });
  } catch (error: any) {
    console.error("Gemini analyze-screenshot error:", error);
    res.status(500).json({ error: error.message });
  }
});

// 4. DATE NIGHT GEN / QUEST PROCEDURAL GENERATOR - POST /api/quest-planner
app.post("/api/quest-planner", async (req, res) => {
  try {
    const { questType = "Date Night", vibe = "Cozy", energyLevel = "Medium" } = req.body;
    const ai = getAI();

    const prompt = `
      You are compiling an RPG Quest Sheet generator for the app called HARDCORE HEART.
      Generate a customized operational quest for: ${questType}
      Vibe preference: ${vibe}
      Energy Level required: ${energyLevel}
      
      Structure the output with:
      - QUEST NAME (Cool action name)
      - MISSION DETAILS (1 short intro sentence explaining the lore)
      - CO-OP CHALLENGES & OBJECTIVES (3 specific, fun, simple steps to do in real life with points/HP rewards)
      - OPTIONAL SECRETS / LOOT (A cute, fun recommendation, e.g., "Replenish stamina with bubble tea +25 Stamina")
      
      The tone must be playful, high-energy, RPG-oriented ("Equip jacket +2 Armor", "Proceed to safe zone cafe", "Defeat hunger boss").
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        maxOutputTokens: 600,
        temperature: 0.8
      }
    });

    res.json({ quest: response.text });
  } catch (error: any) {
    console.error("Gemini quest-planner error:", error);
    res.status(500).json({ error: error.message });
  }
});

// 5. GREEN/RED LIGHT SIMULATOR - POST /api/green-light-simulator
app.post("/api/green-light-simulator", async (req, res) => {
  try {
    const { situation, vibeIntensity = 7 } = req.body;
    if (!situation) {
      return res.status(400).json({ error: "Situation variables are required." });
    }

    const ai = getAI();
    const prompt = `
      Deconstruct the following relational/wellness target situation in the GREEN/RED LIGHT SIMULATOR (HARDCORE HEART app):
      Situation: "${situation}"
      User selected vibe intensity metric: ${vibeIntensity}/10.
      
      Provide:
      1. SIMULATION EVALUATION: Respond with either "GREEN LIGHT 🟢 - SAFE PATH", "YELLOW LIGHT 🟡 - PROCEDE WITH CAUTION", or "RED LIGHT 🔴 - ENEMY AGGRO DETECTED / SHARDS SHROUDED".
      2. OPERATIONAL DEBRIEF: 2 bullet explanations of what this behavior indicates.
      3. TACTICAL DODGE MANEUVER: How to reply or handle the scenario with zero cooldown.
      
      Make the response extremely responsive, gamified, humorous (like retro game warning messages), and highly readable.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        maxOutputTokens: 500,
        temperature: 0.7
      }
    });

    res.json({ result: response.text });
  } catch (error: any) {
    console.error("Gemini simulator error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Start server and handle Vite development middleware versus production assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server boots cleanly at HTTP://0.0.0.0:${PORT}`);
  });
}

startServer();
