import type { Request, Response } from "express";
import { generateCoachWorkout, validateInput, type CoachInput } from "./coachCore.js";

export async function generateWorkoutHandler(req: Request, res: Response) {
  const input = req.body as CoachInput;
  const err = validateInput(input);
  if (err) {
    res.status(400).json({ error: err });
    return;
  }

  try {
    const result = await generateCoachWorkout(input);
    res.json(result);
  } catch (e) {
    console.error("Groq API error:", e);
    res.status(500).json({ error: "Failed to generate workout" });
  }
}
