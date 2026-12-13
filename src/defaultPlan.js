// Starting plan. Everything here (except HOWTO) can also be edited inside the app.
const workouts = {
  upperA: { name: 'Upper body A', ex: [
    ['Machine chest press', '3 × 8–12', ''], ['Lat pulldown', '3 × 8–12', ''], ['Seated cable row', '3 × 8–12', ''],
    ['Face pull', '3 × 10–12', ''], ['Biceps curl', '3 × 8–12', ''], ['Triceps pushdown', '3 × 8–12', '']] },
  lowerA: { name: 'Lower body + core A', ex: [
    ['Leg press', '3 × 8–12', ''], ['Goblet squat', '3 × 8–12', ''], ['Leg curl', '3 × 8–12', ''],
    ['Calf raise', '3 × 12', ''], ['Plank', '3 × 20–40 sec', ''], ['Bird dog', '3 × 8 each side', '']] },
  upperB: { name: 'Upper body B', ex: [
    ['Incline dumbbell press', '3 × 8–12', ''], ['Chest-supported row', '3 × 8–12', ''], ['Lat pulldown', '3 × 8–12', ''],
    ['Light lateral raise', '3 × 10–12', ''], ['Hammer curl', '3 × 8–12', ''], ['Incline push-up', '3 × 8–12', '']] },
  lowerB: { name: 'Lower body + core B', ex: [
    ['Light Romanian deadlift', '3 × 8–10', ''], ['Split squat', '3 × 8 each leg', ''], ['Leg extension', '3 × 10–12', ''],
    ['Hip thrust', '3 × 8–12', ''], ['Side plank', '3 × 15–30 sec each', ''], ['Dead bug', '3 × 8 each side', '']] }
};

function day(workout, { egg = true, note = '', dinner = 'Soya chunks (50 g dry) sabji + 2 roti + dal' } = {}) {
  const habits = [
    ['Drink 2.5–3 litres of water'], ['Stand and walk 2–3 min every hour at work'],
    ['7,000–8,000 steps (build up slowly)'], ['No soft drinks, sweets or fried snacks'], ['Slept 7–8 hours last night']
  ];
  if (note.includes('walk')) habits.push(['30 min easy walk']);
  return {
    workout, note, habits,
    meals: [
      ['Breakfast', egg ? '3 eggs + 1–2 roti' : '100 g paneer + 1–2 roti'],
      ['Lunch', '2 roti or 1 bowl rice, dal, sabji, curd'],
      workout ? ['Before gym (60–90 min)', '50 g roasted chana + 1 banana'] : ['Evening snack', '50 g roasted chana'],
      [workout ? 'After gym' : 'Milk', '500 ml milk'],
      ['Dinner', dinner]
    ]
  };
}

// After a review: change the plan below, raise PLAN_VERSION by 1 and describe the change.
// The app then offers the new plan on the phone. Logs are never touched.
export const PLAN_VERSION = 1;
export const PLAN_NOTE = '';

export const defaultPlan = {
  workouts,
  // Index 0 = Sunday, matching Date.getDay()
  days: [
    day('', { note: 'Full rest day.', dinner: 'Chicken/fish or soya chunks + 2 roti + dal' }),
    day('upperA'),
    day('lowerA', { egg: false }),
    day('', { note: 'Rest day. Go for an easy walk.' }),
    day('upperB'),
    day('lowerB'),
    day('', { egg: false, note: 'Rest day. Go for an easy walk.' })
  ],
  // month, weight change low, high (kg), waist change best, worst (cm), lean mass gained, fat lost (kg)
  estimate: [
    [0, 0, 0, 0, 0, 0, 0],
    [1, -0.5, 0.5, -1.5, 0, 0.3, 0.5],
    [3, -1.5, 0.5, -3, 0, 1, 1.5],
    [6, -2, 1, -5, -1, 1.8, 2.5],
    [9, -2, 1.5, -6, -1, 2.5, 3],
    [12, -2, 2, -7, -1.5, 3, 3.5]
  ]
};

// name: [how to do it, avoid, easier or safer swap]
export const HOWTO = {
  'Machine chest press': ['Set the handles at mid-chest. Shoulder blades back against the pad. Push out, then lower slowly for 2–3 seconds.', 'Locking elbows hard; shrugging shoulders.', 'Lighter weight and a shorter, pain-free range.'],
  'Lat pulldown': ['Grip slightly wider than shoulders. Chest up, pull elbows down to your sides, bar to upper chest.', 'Pulling behind the neck; swinging the body.', 'Use a neutral (palms facing) grip if shoulders feel it.'],
  'Seated cable row': ['Sit tall, soft knees. Pull the handle to your lower ribs and squeeze shoulder blades.', 'Rounding or rocking the lower back.', 'Chest-supported row if your back hurts.'],
  'Face pull': ['Rope at face height. Pull toward your forehead with elbows high and hands apart.', 'Heavy weight that makes you lean back.', 'Band pull-apart.'],
  'Biceps curl': ['Elbows by your sides. Curl up, lower slowly.', 'Swinging from the hips.', 'Seated dumbbell curl.'],
  'Triceps pushdown': ['Elbows pinned to your sides. Press down until arms are straight.', 'Elbows drifting forward.', 'Lighter rope pushdown.'],
  'Leg press': ['Feet shoulder width on the plate. Lower until knees are about 90°, keeping hips on the pad.', 'Lower back lifting off; locking knees.', 'Reduce the depth.'],
  'Goblet squat': ['Hold one dumbbell at your chest. Sit down between your heels, knees following toes.', 'Heels lifting; chest dropping.', 'Squat to a bench.'],
  'Leg curl': ['Line your knees up with the machine pivot. Curl fully, return slowly.', 'Lifting hips off the pad.', 'Seated leg curl.'],
  'Calf raise': ['Full stretch at the bottom, rise high, pause 1 second.', 'Bouncing.', 'Bodyweight on a step, holding a rail.'],
  'Plank': ['Elbows under shoulders, body in a straight line. Squeeze glutes and breathe.', 'Hips sagging or piked.', 'Knees on the floor, or hands on a bench if shoulders hurt.'],
  'Bird dog': ['On all fours, reach the opposite arm and leg out. Hold 2 seconds.', 'Twisting the hips.', 'Move only the leg.'],
  'Incline dumbbell press': ['Bench at about 30°. Elbows slightly tucked. Lower to chest level and press.', 'Elbows flared straight out; going too deep.', 'Machine chest press if the shoulder hurts.'],
  'Chest-supported row': ['Chest on an incline bench, pull dumbbells toward your hips.', 'Lifting your chest off the bench.', 'Machine row.'],
  'Light lateral raise': ['Very light dumbbells. Raise to shoulder height or lower, slightly in front of you.', 'Going above shoulder height; swinging.', 'Skip it if it hurts.'],
  'Hammer curl': ['Palms facing each other, elbows still.', 'Using momentum.', 'One arm at a time.'],
  'Incline push-up': ['Hands on a bench or bar, body straight. Lower chest to the edge.', 'Hips sagging.', 'Use a higher surface.'],
  'Light Romanian deadlift': ['Soft knees. Push hips back, weights close to legs, back flat. Stop when you feel the hamstrings stretch.', 'Rounding the back; turning it into a squat.', 'Skip it and do a floor glute bridge instead.'],
  'Split squat': ['Staggered stance. Lower the back knee straight down. Start with no weight.', 'Front heel lifting.', 'Shorter range, holding a rail.'],
  'Leg extension': ['Pad just above the ankles. Straighten, pause, lower slowly.', 'Kicking the weight up.', 'Smaller pain-free range.'],
  'Hip thrust': ['Upper back on a bench, feet flat. Drive hips up and squeeze glutes, chin tucked.', 'Arching the lower back at the top.', 'Glute bridge on the floor.'],
  'Side plank': ['Elbow under shoulder, lift hips into a straight line.', 'Hips dropping.', 'Bend your knees; skip if the shoulder hurts.'],
  'Dead bug': ['On your back, lower back pressed down. Extend opposite arm and leg slowly.', 'Lower back arching.', 'Move only the legs.']
};
