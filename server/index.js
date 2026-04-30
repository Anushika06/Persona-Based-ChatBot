import "dotenv/config";
import { GoogleGenAI } from "@google/genai";
import express from "express";
import cors from "cors";
import { SYSTEM_PROMPTS, PERSONA_META } from "./prompts.js";

// ─── Gemini Client ────────────────────────────────────────────────────────────
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// ─── Express App ──────────────────────────────────────────────────────────────
const app = express();
app.use(cors());
app.use(express.json());

const conversationHistories = {
  anshuman: [],
  abhimanyu: [],
  kshitij: [],
};

// ─── Helper: parse reasoning steps out of model response ───────────────────────
function parseResponse(raw) {
  let finalOutput = raw;

  // The model is instructed to put [FINAL_ANSWER] before the actual response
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
    // Fallback: If it didn't use the delimiter, try to strip numbered lists at the start
    finalOutput = raw.replace(/^(\d+\.\s[^\n]+\n)+/gm, "").trim();
    // Strip any remaining thinking/strategizing text that might appear before the real answer
    finalOutput = finalOutput.replace(/^.*?Strategizing complete.*?\n/is, "").trim();
  }

  // Return empty thinking steps so the UI doesn't show them at all
  return { thinkingSteps: [], finalOutput };
}

// ─── Core chat function ───────────────────────────────────────────────────────
async function runChat(persona, history) {
  const systemPrompt = SYSTEM_PROMPTS[persona];
  if (!systemPrompt) throw new Error(`Unknown persona: ${persona}`);

  // Trim to last 10 messages to stay within token limits
  const trimmedHistory = history.slice(-10);

  // Map history to Gemini contents format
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

// ─── GET /personas ─────────────────────────────────────────────────────────────
app.get("/personas", (req, res) => {
  res.json({ personas: PERSONA_META });
});

// ─── POST /chat ────────────────────────────────────────────────────────────────
// Body: { persona: "anshuman"|"abhimanyu"|"kshitij", message: string }
app.post("/chat", async (req, res) => {
  const { persona, message } = req.body;

  if (!persona || !message) {
    return res.status(400).json({ error: "Both 'persona' and 'message' are required." });
  }

  if (!SYSTEM_PROMPTS[persona]) {
    return res.status(400).json({ error: `Unknown persona: "${persona}".` });
  }

  // Append user message to history
  conversationHistories[persona].push({ role: "user", content: message });

  try {
    const { thinkingSteps, finalOutput } = await runChat(
      persona,
      conversationHistories[persona]
    );

    // Append assistant reply to history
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

    // Pop the user message back if the API failed (don't corrupt history)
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

// ─── GET /history/:persona ─────────────────────────────────────────────────────
// Fetch conversation history for a specific persona
app.get("/history/:persona", (req, res) => {
  const { persona } = req.params;
  if (conversationHistories[persona] !== undefined) {
    return res.json({ history: conversationHistories[persona] });
  }
  return res.status(404).json({ error: "Persona not found" });
});

// ─── POST /reset ───────────────────────────────────────────────────────────────
// Clears conversation history for a specific persona (called when user clicks Clear Chat)
app.post("/reset", (req, res) => {
  const { persona } = req.body;
  if (persona && conversationHistories[persona] !== undefined) {
    conversationHistories[persona] = [];
    return res.json({ success: true });
  }
  // Reset all if no persona specified
  Object.keys(conversationHistories).forEach((k) => {
    conversationHistories[k] = [];
  });
  return res.json({ success: true });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Scaler Persona Chatbot backend running on http://localhost:${PORT}`);
});
