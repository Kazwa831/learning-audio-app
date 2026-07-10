import { Router } from "express";
import { textToSpeech } from "../services/ttsService.js";

export const ttsRouter = Router();

ttsRouter.post("/tts", async (req, res) => {
  const { text, speaker } = req.body;

  if (!text || !text.trim()) {
    return res.status(400).json({ error: "text is required" });
  }

  try {
    const audioBuffer = await textToSpeech(text, speaker);
    res.set("Content-Type", "audio/wav");
    res.send(audioBuffer);
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
});
