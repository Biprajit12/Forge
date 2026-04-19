import "./loadEnv.js";
import express from "express";
import cors from "cors";
import { generateWorkoutHandler } from "./generateWorkout.js";

if (!process.env.GROQ_API_KEY) {
  console.error("❌  GROQ_API_KEY is not set. Get a free key at https://console.groq.com/keys");
  process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.post("/api/generate-workout", generateWorkoutHandler);

app.listen(3001, () => {
  console.log("✅  AI coach server running on http://localhost:3001");
});
