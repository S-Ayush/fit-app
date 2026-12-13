import { dateBack, keyOf, score, weekNumber } from './store.js';

export const DEFAULT_GYM = '19:00';
const toMin = t => { const m = /^(\d{1,2}):(\d{2})$/.exec(t || ''); return m ? m[1] * 60 + +m[2] : null; };
export const toTime = m => { const x = ((m % 1440) + 1440) % 1440; return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; };

// A meal can carry its own time (third column). Otherwise it is guessed from the name and gym time.
export function mealTime([label, , time], gym) {
  if (toMin(time) !== null) return toMin(time);
  const g = toMin(gym) ?? toMin(DEFAULT_GYM), l = label.toLowerCase();
  if (l.includes('before gym')) return g - 75;
  if (l.includes('after gym')) return g + 75;
  if (l.includes('breakfast')) return 8 * 60 + 30;
  if (l.includes('lunch')) return 13 * 60 + 30;
  if (l.includes('snack')) return 17 * 60;
  if (l.includes('milk')) return 18 * 60 + 30;
  if (l.includes('dinner')) return 21 * 60;
  return 12 * 60;
}
export function habitTime(text) {
  const t = text.toLowerCase();
  if (t.includes('slept')) return 8 * 60;
  if (t.includes('breaks') || t.includes('every hour')) return 11 * 60;
  if (t.includes('water')) return 15 * 60;
  if (t.includes('steps') || t.includes('walk')) return 21 * 60 + 30;
  return 22 * 60;
}
export const gymMin = gym => toMin(gym) ?? toMin(DEFAULT_GYM);
// Steps grow gently: 4,000 in week 1, then 500 more each week up to 8,000.
export const stepGoal = start => Math.min(8000, 4000 + 500 * (weekNumber(start) - 1));

const GYM_CHALLENGES = [
  'Add 1 rep or a small weight step to one exercise, only if form stays good.',
  'Lower every rep for a slow count of 3 today.',
  'Ask a trainer to check your form on one exercise.',
  'Record one set on your phone and compare it with "How to do it".',
  'Rest the full time between sets. No scrolling until the timer ends.',
  'Pause 1 second at the hardest point of each rep on one exercise.',
  'Write down which exercise felt best today and why.',
  'Do the full cool down, all 5 minutes.',
  'Keep your water bottle with you and finish it at the gym.',
  'Breathe out on every push or pull. Never hold your breath.'
];
const ANY_CHALLENGES = [
  'Walk for 10 minutes right after one meal.',
  'Stand up and do 10 chair sit-to-stands during work.',
  'Have one tea or coffee without sugar.',
  'Do 10 slow chin tucks and a 30 second chest stretch at your desk.',
  'Get to bed 30 minutes earlier than usual.',
  'Take the stairs once instead of the lift.',
  'Add one fruit to your day.',
  'Soak soya chunks or chana early so dinner is easy.',
  'Keep your phone away for the last 30 minutes before sleep.',
  'Pack tomorrow’s gym bag tonight.'
];
export const TIPS = [
  'A new habit took about 66 days on average to become automatic in one study, with a wide range.',
  'Missing one day did not set habit building back much. Just do the next one.',
  'Muscle grows during recovery, so sleep is part of training.',
  'About 1.6 g of protein per kg a day is where extra muscle benefit levels off for most people.',
  'Training each muscle at least twice a week is the current minimum advice.',
  'Writing down what you did is one of the best supported ways to stay active.',
  'Belly fat falls with overall fat loss. Sit-ups alone will not remove it.',
  'Daily weight jumps around with water and food. Look at the weekly average.'
];

const dayNumber = date => Math.round(date.getTime() / 864e5);
export const challengeFor = (date, gymDay) => {
  const list = gymDay ? GYM_CHALLENGES : ANY_CHALLENGES;
  return list[dayNumber(date) % list.length];
};
export const tipFor = date => TIPS[dayNumber(date) % TIPS.length];

// Days with at least half of the list done. They add up and never reset.
export const HABIT_DAYS = 66;
export const shownUp = state => Object.keys(state.days).filter(k => k <= keyOf(dateBack(0)) && score(state, new Date(k + 'T12:00:00')) >= 50).length;

// Calendar file with weekly repeating reminders, in the phone's local time.
export function reminders(state) {
  const codes = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  const gym = gymMin(state.profile.gym);
  const gymDays = state.plan.days.map((d, i) => state.plan.workouts[d.workout]?.ex.length ? i : null).filter(i => i !== null);
  const clean = s => s.replace(/[\;,]/g, '\\$&').replace(/\n/g, ' ');
  const event = (uid, days, minute, title) => {
    const first = dateBack(0);
    while (!days.includes(first.getDay())) first.setDate(first.getDate() + 1);
    const start = keyOf(first).replaceAll('-', '') + 'T' + toTime(minute).replace(':', '') + '00';
    return ['BEGIN:VEVENT', `UID:${uid}@leanfit`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d{3}/g, '')}`, `DTSTART:${start}`, 'DURATION:PT15M',
      `RRULE:FREQ=WEEKLY;BYDAY=${days.map(d => codes[d]).join(',')}`, `SUMMARY:${clean(title)}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${clean(title)}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT'];
  };
  const all = [0, 1, 2, 3, 4, 5, 6];
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lean and Fit//EN',
    ...(gymDays.length ? event('gym', gymDays, gym, 'Gym time. Open Lean & Fit.') : []),
    ...event('dinner', all, 21 * 60, 'Protein at dinner, then tick your day.'),
    ...event('sleep', all, 22 * 60 + 30, 'Wind down for 7 to 8 hours of sleep.'),
    'END:VCALENDAR'].join('\r\n');
}
