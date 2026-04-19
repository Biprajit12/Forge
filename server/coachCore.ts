import Groq from "groq-sdk";

interface RecentSet {
  reps: number;
  weightKg: number;
  completed: boolean;
}

interface RecentExercise {
  name: string;
  muscleGroup: string;
  sets: RecentSet[];
}

interface RecentSession {
  date: string;
  title: string;
  completed: boolean;
  exercises: RecentExercise[];
}

export interface CoachInput {
  goal: string;
  experience: string;
  daysPerWeek: number;
  weightKg: number;
  todayMuscleGroups: string[];
  exercisePool: { id: string; name: string; muscleGroup: string; equipment: string }[];
  recentSessions: RecentSession[];
}

export interface CoachResult {
  title: string;
  coachNote: string;
  exercises: {
    exerciseId: string;
    exerciseName: string;
    sets: { setNumber: number; reps: number; weightKg: number; completed: boolean }[];
    notes?: string;
  }[];
}

let groqClient: Groq | null = null;

function getGroq(): Groq {
  const key = process.env.GROQ_API_KEY;
  if (!key) {
    throw new Error("GROQ_API_KEY is missing.");
  }
  if (!groqClient) groqClient = new Groq({ apiKey: key });
  return groqClient;
}

export function validateInput(input: CoachInput): string | null {
  if (!input.goal || !input.experience) return "goal and experience are required";
  if (!input.todayMuscleGroups?.length) return "todayMuscleGroups is required";
  if (!input.exercisePool?.length) return "exercisePool is required";
  return null;
}

export async function generateCoachWorkout(input: CoachInput): Promise<CoachResult> {
  const today = new Date().toISOString().slice(0, 10);

  const recentSummary =
    input.recentSessions.length === 0
      ? "No recent training history."
      : input.recentSessions
          .slice(0, 6)
          .map((s) => {
            const exLines = s.exercises
              .map((e) => {
                const topSet = e.sets.reduce(
                  (best, cur) =>
                    cur.completed && cur.weightKg >= best.weightKg ? cur : best,
                  e.sets[0] ?? { reps: 0, weightKg: 0, completed: false }
                );
                return `    - ${e.name}: best set ${topSet.reps}r @ ${topSet.weightKg}kg`;
              })
              .join("\n");
            return `  ${s.date} (${s.completed ? "completed" : "skipped"}) — ${s.title}\n${exLines}`;
          })
          .join("\n");

  const poolList = input.exercisePool
    .map((e) => `  - ${e.id} | ${e.name} | ${e.muscleGroup} | ${e.equipment}`)
    .join("\n");

  const prompt = `You are an autonomous strength coach AI. Build today's training session for an athlete.

ATHLETE PROFILE
- Goal: ${input.goal}
- Experience: ${input.experience}
- Bodyweight: ${input.weightKg} kg
- Training days/week: ${input.daysPerWeek}
- Today's date: ${today}
- Today's muscle groups: ${input.todayMuscleGroups.join(", ")}

RECENT SESSIONS (newest first)
${recentSummary}

AVAILABLE EXERCISE POOL (use only ids from this list)
${poolList}

YOUR JOB
1. Pick 4–6 exercises hitting today's muscle groups, ordered compound → isolation.
2. Avoid exact-same exercises hammered in the last 2 sessions (rotate for variety, unless it's a key compound for ${input.goal}).
3. Apply progressive overload: if a lift was completed cleanly recently, add 2.5–5 kg or +1 rep this session; if it was skipped or partially completed, repeat last load.
4. Set/rep prescription must match the goal:
   - lose_fat: 3–4 sets of 10–15 reps, shorter rest
   - build_muscle: 3–4 sets of 6–10 reps
   - maintain: 3 sets of 8–12 reps
   - athletic_performance: 4–5 sets of 4–6 reps on compounds, 8–10 on accessories
5. Adjust volume by experience: beginner = 3 sets, intermediate = 3–4, advanced = 4–5.
6. For each set provide a target reps and target weightKg (kg). Use 0 for bodyweight.
7. Write a 1-sentence "coachNote" explaining the session focus and any deliberate change vs prior sessions.

Return ONLY valid JSON, no markdown, no explanation:
{
  "title": "e.g. Push Day — Heavy Chest Focus",
  "coachNote": "1 sentence on session intent and progression vs last week",
  "exercises": [
    {
      "exerciseId": "ex_001",
      "exerciseName": "Barbell Back Squat",
      "sets": [
        { "setNumber": 1, "reps": 8, "weightKg": 60, "completed": false },
        { "setNumber": 2, "reps": 8, "weightKg": 60, "completed": false },
        { "setNumber": 3, "reps": 8, "weightKg": 60, "completed": false }
      ],
      "notes": "Optional cue, keep short"
    }
  ]
}

Rules:
- exerciseId MUST be one of the ids from the pool above (do not invent ids).
- exerciseName MUST match the pool entry for that id.
- weightKg is a number (not string), 0 for bodyweight.
- Always include 3–5 sets per exercise.
- All sets start with completed: false.`;

  const completion = await getGroq().chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.6,
    max_tokens: 4000,
  });

  const raw = completion.choices[0]?.message?.content?.trim() ?? "";
  const jsonStr = raw
    .replace(/^```json\n?/, "")
    .replace(/^```\n?/, "")
    .replace(/\n?```$/, "")
    .trim();

  const parsed = JSON.parse(jsonStr) as CoachResult;
  const poolIds = new Set(input.exercisePool.map((e) => e.id));
  parsed.exercises = (parsed.exercises ?? []).filter((ex) => poolIds.has(ex.exerciseId));
  return parsed;
}
