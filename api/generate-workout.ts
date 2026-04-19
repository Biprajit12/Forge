import type { VercelRequest, VercelResponse } from "@vercel/node";
import { generateCoachWorkout, validateInput, type CoachInput } from "../server/coachCore.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const input = req.body as CoachInput;
  const err = validateInput(input);
  if (err) {
    return res.status(400).json({ error: err });
  }

  try {
    const result = await generateCoachWorkout(input);
    return res.json(result);
  } catch (e) {
    console.error("Groq API error:", e);
    return res.status(500).json({ error: "Failed to generate workout" });
  }
}
