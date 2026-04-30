import "dotenv/config";
import { GoogleGenAI } from "@google/genai";
import express from "express";
import cors from "cors";
import { SYSTEM_PROMPTS, PERSONA_META } from "./prompts.js";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const app = express();
app.use(cors());
app.use(express.json());

const conversationHistories = {
  anshuman: [],
  abhimanyu: [],
  kshitij: [],
};

function parseResponse(raw) {
  let finalOutput = raw;

  if (raw.includes("[FINAL_ANSWER]")) {
    const parts = raw.split("[FINAL_ANSWER]");
    finalOutput = parts[parts.length - 1].trim();
  } else if (raw.includes("OUTPUT response:")) {
    const parts = raw.split("OUTPUT response:");
    finalOutput = parts[parts.length - 1].trim();
  } else if (raw.includes("OUTPUT:")) {
    const parts = raw.split("OUTPUT:");
    finalOutput = parts[parts.length - 1].trim();
  } else {
    finalOutput = raw.replace(/^(\d+\.\s[^\n]+\n)+/gm, "").trim();
    finalOutput = finalOutput.replace(/^.*?Strategizing complete.*?\n/is, "").trim();
  }

  return { thinkingSteps: [], finalOutput };
}

async function runChat(persona, history) {
  const systemPrompt = SYSTEM_PROMPTS[persona];
  if (!systemPrompt) throw new Error(`Unknown persona: ${persona}`);

  const trimmedHistory = history.slice(-10);

  const contents = trimmedHistory.map((msg) => ({
    role: msg.role === "assistant" ? "model" : "user",
    parts: [{ text: msg.content }],
  }));

  const result = await ai.models.generateContent({
    model: "gemini-flash-latest",
    contents,
    config: {
      systemInstruction: systemPrompt + "\n\nCRITICAL INSTRUCTION: You MUST output your reasoning steps first. Then, you MUST output the exact string '[FINAL_ANSWER]' on a new line, followed immediately by your final conversational response to the user. Do not include your reasoning after [FINAL_ANSWER]."
    }
  });

  const raw = result.text;
  return parseResponse(raw);
}

app.get("/personas", (req, res) => {
  res.json({ personas: PERSONA_META });
});

app.post("/chat", async (req, res) => {
  const { persona, message } = req.body;

  if (!persona || !message) {
    return res.status(400).json({ error: "Both 'persona' and 'message' are required." });
  }

  if (!SYSTEM_PROMPTS[persona]) {
    return res.status(400).json({ error: `Unknown persona: "${persona}".` });
  }

  conversationHistories[persona].push({ role: "user", content: message });

  try {
    const { thinkingSteps, finalOutput } = await runChat(
      persona,
      conversationHistories[persona]
    );

    conversationHistories[persona].push({
      role: "assistant",
      content: finalOutput,
    });

    return res.json({ reply: finalOutput, thinkingSteps });
  } catch (err) {
    console.error("API Error:", {
      message: err.message,
      status: err.status,
      details: err.errorDetails || "none",
    });

    conversationHistories[persona].pop();

    if (err.status === 429) {
      return res.status(429).json({
        error: "Rate limit reached. Please wait a moment and try again.",
      });
    }

    return res.status(500).json({
      error: "Something went wrong on our end. Please try again.",
    });
  }
});

app.get("/history/:persona", (req, res) => {
  const { persona } = req.params;
  if (conversationHistories[persona] !== undefined) {
    return res.json({ history: conversationHistories[persona] });
  }
  return res.status(404).json({ error: "Persona not found" });
});

app.post("/reset", (req, res) => {
  const { persona } = req.body;
  if (persona && conversationHistories[persona] !== undefined) {
    conversationHistories[persona] = [];
    return res.json({ success: true });
  }
  Object.keys(conversationHistories).forEach((k) => {
    conversationHistories[k] = [];
  });
  return res.json({ success: true });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Scaler Persona Chatbot backend running on http://localhost:${PORT}`);
});
