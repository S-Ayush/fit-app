import { useEffect, useState } from 'react';
import { defaultPlan, PLAN_VERSION } from './defaultPlan.js';

const KEY = 'leanfit.v1';

export const dateBack = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d; };
export const keyOf = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const nice = d => d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' });

export const fresh = () => ({
  profile: { start: keyOf(new Date()), weight: 65, waist: '' },
  plan: structuredClone(defaultPlan),
  days: {}, body: [], lifts: {}, sets: {}, challenges: {}, checkins: [], planVersion: PLAN_VERSION
});

// Accepts saved or imported data only if it has the expected shape.
export function valid(s) {
  const rows = a => Array.isArray(a) && a.every(Array.isArray);
  return !!(s && s.profile && s.days && s.lifts && Array.isArray(s.body) && s.plan &&
    s.plan.workouts && Object.values(s.plan.workouts).every(w => rows(w.ex)) &&
    s.plan.days?.length === 7 && s.plan.days.every(d => rows(d.meals) && rows(d.habits)) &&
    rows(s.plan.estimate));
}
// Data saved by the earlier version has no set counts.
export const upgrade = s => ({ ...s, sets: s.sets || {}, challenges: s.challenges || {}, checkins: s.checkins || [], planVersion: s.planVersion || 1 });

export function useStore() {
  const [loaded] = useState(() => {
    let raw = null;
    try {
      raw = localStorage.getItem(KEY);
      const s = JSON.parse(raw);
      if (valid(s)) return { state: upgrade(s) };
    } catch { /* handled below */ }
    if (raw) try { localStorage.setItem(KEY + '.unreadable', raw); } catch { /* storage full */ }
    return { state: fresh(), unreadable: !!raw };
  });
  const [state, setState] = useState(loaded.state);
  useEffect(() => { navigator.storage?.persist?.(); }, []);
  const [saveFailed, setSaveFailed] = useState(false);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); setSaveFailed(false); }
    catch { setSaveFailed(true); }
  }, [state]);
  // update(draft => { ...change draft... })
  const update = change => setState(old => { const next = structuredClone(old); change(next); return next; });
  return { state, update, replace: setState, saveFailed, unreadable: loaded.unreadable };
}

export function taskIds(plan, date) {
  const day = plan.days[date.getDay()];
  const ex = plan.workouts[day.workout]?.ex || [];
  return [...new Set([
    ...day.meals.map(m => 'meal:' + m[0]),
    ...ex.map(e => 'ex:' + e[0]),
    ...day.habits.map(h => 'habit:' + h[0])
  ])];
}

export function setDone(draft, date, id, value) {
  const k = keyOf(date);
  const rec = draft.days[k] || (draft.days[k] = { done: {}, ids: [] });
  // A past day keeps the list it already had.
  if (k === keyOf(new Date()) || !rec.ids.length) rec.ids = taskIds(draft.plan, date);
  rec.done[id] = value;
  if (rec.skipped) delete rec.skipped[id];
}

export function skipForPain(draft, date, id) {
  setDone(draft, date, id, false);
  const rec = draft.days[keyOf(date)];
  (rec.skipped || (rec.skipped = {}))[id] = true;
}

// Ticking or unticking an exercise by hand keeps its set count in step.
export function setExercise(draft, date, name, total, value) {
  const k = keyOf(date);
  (draft.sets[k] || (draft.sets[k] = {}))[name] = value ? total : 0;
  setDone(draft, date, 'ex:' + name, value);
}

export function renameExercise(draft, from, to) {
  if (!from || !to || from === to) return;
  if (draft.lifts[from] && !draft.lifts[to]) { draft.lifts[to] = draft.lifts[from]; delete draft.lifts[from]; }
  const k = keyOf(new Date()), rec = draft.days[k], a = 'ex:' + from, b = 'ex:' + to;
  if (draft.sets[k]?.[from] != null) { draft.sets[k][to] = draft.sets[k][from]; delete draft.sets[k][from]; }
  if (!rec) return;
  for (const map of [rec.done, rec.skipped]) if (map && a in map) { map[b] = map[a]; delete map[a]; }
}

export function repLabel(text) {
  const reps = String(text).replace(/^\s*\d+\s*[×x]\s*/, '');
  return /sec|min|rep/i.test(reps) ? reps : reps.replace(/^(\d+(\s*–\s*\d+)?)/, '$1 reps');
}
export const usesWeight = name => !/plank|bird dog|dead bug|push-?up/i.test(name);

// Past days keep the task list they were ticked against, so editing the plan does not rewrite history.
export function score(state, date) {
  const rec = state.days[keyOf(date)];
  if (!rec) return 0;
  const all = keyOf(date) === keyOf(new Date()) ? taskIds(state.plan, date) : rec.ids;
  const ids = all.filter(i => !rec.skipped?.[i]);
  return ids.length ? Math.round(100 * ids.filter(i => rec.done[i]).length / ids.length) : 0;
}

export const ON_TRACK = 80;
export const daysOnTrack = state => [0, 1, 2, 3, 4, 5, 6].filter(i => score(state, dateBack(i)) >= ON_TRACK).length;

// A workout counts when every exercise listed for that day was ticked.
export const workoutComplete = rec => {
  const ex = rec?.ids.filter(i => i.startsWith('ex:') && !rec.skipped?.[i]) || [];
  return ex.length > 0 && ex.every(i => rec.done[i]);
};

export function weekNumber(start) {
  const days = Math.round((dateBack(0) - new Date(start + 'T12:00:00')) / 864e5);
  return Math.max(1, Math.floor(days / 7) + 1);
}

export function phase(week) {
  if (week <= 2) return { name: 'Learn the form', text: 'Do 2 sets with light weight.', maxSets: 2 };
  if (week % 8 === 0) return { name: 'Easy week', text: 'Do 2 lighter sets so your body recovers.', maxSets: 2 };
  return { name: 'Build', text: 'Add weight when you reach the top of the rep range.', maxSets: Infinity };
}

export function targetSets(text, week) {
  const n = Number(String(text).match(/^\s*(\d+)\s*[×x]/)?.[1]) || 1;
  return Math.min(n, phase(week).maxSets);
}
