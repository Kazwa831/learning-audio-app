import express from "express";
import cors from "cors";
import { ttsRouter } from "./routes/tts.js";
import { materialsRouter } from "./routes/materials.js";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use("/api", ttsRouter);
app.use("/api", materialsRouter);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`Backend server listening on http://localhost:${PORT}`);
});
