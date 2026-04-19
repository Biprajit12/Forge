import type { Exercise } from '../types'

export const EXERCISES: Exercise[] = [
  // CHEST (4)
  {
    id: 'bench-press',
    name: 'Barbell Bench Press',
    muscleGroup: 'chest',
    equipment: 'barbell',
    instructions:
      'Lie flat on a bench, grip the bar just outside shoulder-width, and lower it to your mid-chest. Press the bar back up explosively, keeping your shoulder blades retracted throughout.',
    isCustom: false,
  },
  {
    id: 'incline-db-press',
    name: 'Incline Dumbbell Press',
    muscleGroup: 'chest',
    equipment: 'dumbbell',
    instructions:
      'Set a bench to 30–45° incline, hold dumbbells at chest level with palms forward, and press them upward until arms are extended. Lower slowly with control to stretch the upper chest.',
    isCustom: false,
  },
  {
    id: 'cable-fly',
    name: 'Cable Fly',
    muscleGroup: 'chest',
    equipment: 'cable',
    instructions:
      'Stand between two high cable pulleys, grab the handles and step forward. With a slight bend in the elbows, bring your hands together in a wide arc in front of your chest, then return slowly.',
    isCustom: false,
  },
  {
    id: 'dip',
    name: 'Chest Dip',
    muscleGroup: 'chest',
    equipment: 'bodyweight',
    instructions:
      'Grip parallel bars with arms straight and lean your torso forward slightly. Lower yourself until your upper arms are parallel to the floor, then press back up. The forward lean emphasises the chest over the triceps.',
    isCustom: false,
  },

  // BACK (5)
  {
    id: 'pull-up',
    name: 'Pull-Up',
    muscleGroup: 'back',
    equipment: 'bodyweight',
    instructions:
      'Hang from a bar with an overhand grip slightly wider than shoulder-width. Pull yourself up until your chin clears the bar, then lower with control. Avoid swinging or kipping.',
    isCustom: false,
  },
  {
    id: 'barbell-row',
    name: 'Barbell Row',
    muscleGroup: 'back',
    equipment: 'barbell',
    instructions:
      'Hinge at the hips until your torso is nearly parallel to the floor. Pull the bar into your lower chest, driving your elbows back and squeezing your shoulder blades together at the top.',
    isCustom: false,
  },
  {
    id: 'lat-pulldown',
    name: 'Lat Pulldown',
    muscleGroup: 'back',
    equipment: 'machine',
    instructions:
      'Sit at a lat pulldown machine and grip the bar wider than shoulder-width. Pull the bar down to your upper chest while leaning back slightly, then let it rise slowly with control.',
    isCustom: false,
  },
  {
    id: 'chest-supported-row',
    name: 'Chest-Supported Row',
    muscleGroup: 'back',
    equipment: 'machine',
    instructions:
      'Lie chest-down on an incline bench or supported row machine and grip the handles. Row the weight toward your hips, pinching your shoulder blades together, then lower smoothly.',
    isCustom: false,
  },
  {
    id: 'seated-cable-row',
    name: 'Seated Cable Row',
    muscleGroup: 'back',
    equipment: 'cable',
    instructions:
      'Sit at a low-pulley cable station with your feet on the platform and knees slightly bent. Pull the handle into your lower abdomen, keeping your torso upright and squeezing your shoulder blades together, then extend your arms with control.',
    isCustom: false,
  },
  {
    id: 'deadlift',
    name: 'Deadlift',
    muscleGroup: 'full_body',
    equipment: 'barbell',
    instructions:
      'Stand over the bar with feet hip-width apart and grip just outside your legs. Keep your back flat and chest up as you drive through your heels to pull the bar to hip height, then hinge back down with control.',
    isCustom: false,
  },

  // SHOULDERS (3)
  {
    id: 'overhead-press',
    name: 'Overhead Press',
    muscleGroup: 'shoulders',
    equipment: 'barbell',
    instructions:
      'Hold the bar at shoulder height with a grip just outside shoulder-width. Press the bar overhead to full arm extension, keeping your core braced, then lower it back to shoulder level.',
    isCustom: false,
  },
  {
    id: 'db-shoulder-press',
    name: 'Dumbbell Shoulder Press',
    muscleGroup: 'shoulders',
    equipment: 'dumbbell',
    instructions:
      'Sit on an upright bench holding dumbbells at ear level with palms facing forward. Press both dumbbells up until they almost touch overhead, then lower them back to the starting position.',
    isCustom: false,
  },
  {
    id: 'lateral-raise',
    name: 'Lateral Raise',
    muscleGroup: 'shoulders',
    equipment: 'dumbbell',
    instructions:
      'Stand with dumbbells at your sides and a slight bend in your elbows. Raise your arms out to the sides until they reach shoulder height, leading with your pinkies, then lower slowly.',
    isCustom: false,
  },
  {
    id: 'face-pull',
    name: 'Face Pull',
    muscleGroup: 'shoulders',
    equipment: 'cable',
    instructions:
      'Attach a rope to a high cable pulley. Pull the rope toward your face, separating the ends as your hands reach ear level and externally rotating your shoulders. This strengthens the rear delts and rotator cuff.',
    isCustom: false,
  },

  // BICEPS (2)
  {
    id: 'barbell-curl',
    name: 'Barbell Curl',
    muscleGroup: 'biceps',
    equipment: 'barbell',
    instructions:
      'Stand holding a barbell with an underhand grip at hip width. Curl the bar toward your shoulders by flexing your elbows, keeping your upper arms stationary, then lower with control.',
    isCustom: false,
  },
  {
    id: 'db-hammer-curl',
    name: 'Dumbbell Hammer Curl',
    muscleGroup: 'biceps',
    equipment: 'dumbbell',
    instructions:
      'Hold dumbbells with a neutral (hammer) grip at your sides. Curl them upward keeping your palms facing each other throughout the movement. This targets the brachialis and brachioradialis alongside the biceps.',
    isCustom: false,
  },

  // TRICEPS (2)
  {
    id: 'skull-crusher',
    name: 'Skull Crusher',
    muscleGroup: 'triceps',
    equipment: 'barbell',
    instructions:
      "Lie on a flat bench holding a barbell or EZ-bar at arm's length above your chest. Bend your elbows to lower the bar toward your forehead, then press back to full extension without flaring your elbows out.",
    isCustom: false,
  },
  {
    id: 'tricep-pushdown',
    name: 'Tricep Pushdown',
    muscleGroup: 'triceps',
    equipment: 'cable',
    instructions:
      'Attach a straight bar or rope to a high cable pulley. With elbows tucked at your sides, push the attachment down until your arms are fully extended, then return slowly to the starting position.',
    isCustom: false,
  },

  // CORE (3)
  {
    id: 'plank',
    name: 'Plank',
    muscleGroup: 'core',
    equipment: 'bodyweight',
    instructions:
      'Hold a push-up position on your forearms, keeping your body in a straight line from head to heels. Brace your core and glutes and hold the position for the desired duration without letting your hips sag or rise.',
    isCustom: false,
  },
  {
    id: 'hanging-leg-raise',
    name: 'Hanging Leg Raise',
    muscleGroup: 'core',
    equipment: 'bodyweight',
    instructions:
      "Hang from a pull-up bar with straight arms. Keeping legs together and relatively straight, raise them until they're parallel to the floor (or higher), then lower with control. Avoid swinging.",
    isCustom: false,
  },
  {
    id: 'cable-crunch',
    name: 'Cable Crunch',
    muscleGroup: 'core',
    equipment: 'cable',
    instructions:
      'Kneel below a high cable pulley holding a rope attachment behind your head. Flex your spine to crunch your elbows toward your knees, focusing on moving through your abs rather than your hip flexors.',
    isCustom: false,
  },

  // QUADS (3)
  {
    id: 'barbell-back-squat',
    name: 'Barbell Back Squat',
    muscleGroup: 'quads',
    equipment: 'barbell',
    instructions:
      'Position the bar across your upper traps, stand with feet shoulder-width apart and toes slightly out. Squat down until your thighs are at least parallel to the floor, then drive through your heels to stand back up.',
    isCustom: false,
  },
  {
    id: 'leg-press',
    name: 'Leg Press',
    muscleGroup: 'quads',
    equipment: 'machine',
    instructions:
      'Sit in a leg press machine with your feet shoulder-width apart on the platform. Lower the platform until your knees reach 90°, then press back up without locking out your knees at the top.',
    isCustom: false,
  },
  {
    id: 'bulgarian-split-squat',
    name: 'Bulgarian Split Squat',
    muscleGroup: 'quads',
    equipment: 'dumbbell',
    instructions:
      "Stand a stride's length in front of a bench and place your rear foot on top. Hold dumbbells at your sides and lower your back knee toward the floor, keeping your front shin vertical, then push back up.",
    isCustom: false,
  },

  // HAMSTRINGS (2)
  {
    id: 'romanian-deadlift',
    name: 'Romanian Deadlift',
    muscleGroup: 'hamstrings',
    equipment: 'barbell',
    instructions:
      'Stand holding a barbell at hip height with a hip-width grip. Hinge at the hips with a slight knee bend, lowering the bar along your legs until you feel a deep hamstring stretch, then drive your hips forward to return.',
    isCustom: false,
  },
  {
    id: 'nordic-curl',
    name: 'Nordic Curl',
    muscleGroup: 'hamstrings',
    equipment: 'bodyweight',
    instructions:
      'Kneel on a pad with your ankles secured. Lower your torso toward the floor as slowly as possible by extending your knees, keeping your hips extended. Use your hands to push up if needed before curling back.',
    isCustom: false,
  },

  // GLUTES (2)
  {
    id: 'hip-thrust',
    name: 'Hip Thrust',
    muscleGroup: 'glutes',
    equipment: 'barbell',
    instructions:
      'Sit with your upper back against a bench and a barbell over your hips. Drive through your heels to raise your hips until your body forms a straight line from knees to shoulders, squeezing your glutes hard at the top.',
    isCustom: false,
  },
  {
    id: 'cable-kickback',
    name: 'Cable Kickback',
    muscleGroup: 'glutes',
    equipment: 'cable',
    instructions:
      'Attach an ankle strap to a low cable pulley. Face the machine, brace your core, and kick your working leg back and up by extending at the hip until fully contracted. Squeeze the glute and return slowly.',
    isCustom: false,
  },

  // CALVES (1)
  {
    id: 'calf-raise',
    name: 'Calf Raise',
    muscleGroup: 'calves',
    equipment: 'machine',
    instructions:
      'Stand on the platform of a calf raise machine with your shoulders under the pads. Rise onto the balls of your feet as high as possible, pause at the top, then lower your heels below the platform for a full stretch.',
    isCustom: false,
  },
]
