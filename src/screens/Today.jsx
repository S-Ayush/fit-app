import { useState } from 'react';
import { dateBack, keyOf, nice, score, taskIds, setDone, weekNumber, phase } from '../store.js';
import { challengeFor, tipFor, shownUp, HABIT_DAYS, mealTime, habitTime, gymMin, toTime, stepGoal, DEFAULT_GYM } from '../daily.js';
import { Icon, Ring } from '../ui.jsx';
import Exercises from './Exercises.jsx';
import { defaultPlan, PLAN_VERSION, PLAN_NOTE } from '../defaultPlan.js';

function Setup({ state, update }) {
  const [form, setForm] = useState({ weight: state.profile.weight, waist: state.profile.waist, gym: state.profile.gym || DEFAULT_GYM });
  const input = (key, label, type) => (
    <label className="field">{label}
      <input type={type} step={type === 'number' ? '0.1' : undefined} inputMode={type === 'number' ? 'decimal' : undefined}
        value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} />
    </label>
  );
  return (
    <form className="card" onSubmit={e => {
      e.preventDefault();
      update(s => { Object.assign(s.profile, form, { weight: form.weight || s.profile.weight, setup: true }); });
    }}>
      <b className="big">Set up in 30 seconds</b>
      {input('weight', 'Weight (kg)', 'number')}
      {input('waist', 'Waist at belly button (cm), if you know it', 'number')}
      {input('gym', 'When do you usually go to the gym?', 'time')}
      <button className="primary wide">Save and show my day</button>
    </form>
  );
}

export default function Today({ state, update, go, undoable }) {
  const [offset, setOffset] = useState(0);
  const date = dateBack(offset), k = keyOf(date);
  const day = state.plan.days[date.getDay()];
  const workout = state.plan.workouts[day.workout];
  const done = state.days[k]?.done || {};
  const skipped = state.days[k]?.skipped || {};
  const ids = (offset && state.days[k]?.ids.length ? state.days[k].ids : taskIds(state.plan, date)).filter(i => !skipped[i]);
  const count = ids.filter(i => done[i]).length;
  const pct = score(state, date);
  const week = weekNumber(state.profile.start);
  const gym = state.profile.gym || DEFAULT_GYM;
  const days = shownUp(state);
  const hasGym = !!workout?.ex.length;
  const exLeft = workout?.ex.filter(e => !done['ex:' + e[0]] && !skipped['ex:' + e[0]]).length || 0;
  const started = workout?.ex.some(e => done['ex:' + e[0]] || state.sets[k]?.[e[0]]);
  const challenge = challengeFor(date, hasGym);
  const challengeDone = !!state.challenges?.[k];

  const tick = (id, value) => update(s => setDone(s, date, id, value));
  const items = [
    ...day.meals.map(m => ({ id: 'meal:' + m[0], at: mealTime(m, gym), title: m[0], detail: m[1] })),
    ...day.habits.map(([text]) => ({ id: 'habit:' + text, at: habitTime(text), title: text,
      detail: /steps/i.test(text) ? `This week aim for ${stepGoal(state.profile.start).toLocaleString()}` : '' })),
    ...(hasGym ? [{ id: 'gym', at: gymMin(gym), title: workout.name, detail: `${workout.ex.length} exercises · about 60 minutes`, gym: true }] : [])
  ].sort((a, b) => a.at - b.at);
  const isDone = item => item.gym ? !exLeft : !!done[item.id];

  // The next thing to do: the first open item from an hour ago onwards, else the oldest open one.
  const now = new Date(), minute = now.getHours() * 60 + now.getMinutes();
  const open = items.filter(i => !isDone(i));
  const next = open.find(i => i.at >= minute - 60) || open[0];

  return (
    <>
      <div className="strip" role="group" aria-label="Choose a day">
        {[6, 5, 4, 3, 2, 1, 0].map(i => {
          const d = dateBack(i), p = score(state, d);
          return (
            <button key={i} aria-pressed={i === offset} aria-label={`${nice(d)}, ${p}% done`} onClick={() => setOffset(i)}>
              <small>{d.toLocaleDateString(undefined, { weekday: 'narrow' })}</small>
              <Ring value={p} size={34} stroke={3}>{d.getDate()}</Ring>
            </button>
          );
        })}
      </div>

      {PLAN_VERSION > (state.planVersion || 1) && <section className="card now">
        <b className="big">Your plan has an update</b>
        <p>{PLAN_NOTE}</p>
        <button className="primary wide" onClick={() => undoable('New plan applied', s => { s.plan = structuredClone(defaultPlan); s.planVersion = PLAN_VERSION; })}>Use the new plan</button>
        <button className="link" onClick={() => update(s => { s.planVersion = PLAN_VERSION; })}>Keep my current plan</button>
      </section>}

      {!state.profile.setup && <Setup state={state} update={update} />}

      {state.profile.setup && !offset && <section className="card now">
        <div className="hero">
          <div>
            <small>{next ? `Do this now · ${toTime(next.at)}` : 'Today'}</small>
            <b className="big">{next ? next.title : ids.length ? 'All done. Rest well.' : 'Nothing planned today.'}</b>
            {next && <small>{next.detail}</small>}
          </div>
          <Ring value={pct} size={72} stroke={7}><b>{pct}%</b></Ring>
        </div>
        {next && (next.gym
          ? <button className="primary wide huge" onClick={() => go('Workout/' + k)}>{started ? 'Continue workout' : 'Start workout'}</button>
          : <button className="primary wide huge" onClick={() => tick(next.id, true)}>Done</button>)}
      </section>}

      <Exercises key={k} state={state} update={update} go={go} date={date} dateKey={k} />

      <section className="card challenge">
        <small>{offset ? 'Challenge for that day' : 'Today’s challenge'} · bonus</small>
        <p>{challenge}</p>
        <button className="secondary" aria-pressed={challengeDone}
          onClick={() => update(s => { (s.challenges || (s.challenges = {}))[k] = !challengeDone; })}>
          {challengeDone ? 'Challenge done' : 'Mark challenge done'}
        </button>
      </section>

      <section className="card">
        <div className="row"><b>{days < HABIT_DAYS ? `Day ${days} of ${HABIT_DAYS}` : `${days} days and counting`}</b><small>habit journey</small></div>
        <progress max={HABIT_DAYS} value={Math.min(days, HABIT_DAYS)} aria-label="Habit journey" />
        <small>A day counts when you do half your list. Missed days never reset it.</small>
      </section>

      <h2>{offset ? nice(date) : 'Your day'} <span>{count}/{ids.length}</span></h2>
      <ul className="card tasks">
        {items.map(item => item.gym
          ? <li key="gym" className={!exLeft ? 'done' : ''}>
              <div className="gym">
                <span className="time">{toTime(item.at)}</span>
                <span className="text"><b>{item.title}</b><small>Week {week}: {phase(week).name}</small></span>
                <button className="secondary" onClick={() => go('Workout/' + k)}>{!exLeft ? 'Review' : started ? 'Continue' : 'Start'}</button>
              </div>
            </li>
          : <li key={item.id} className={done[item.id] ? 'done' : ''}>
              <label>
                <input type="checkbox" checked={!!done[item.id]} onChange={e => tick(item.id, e.target.checked)} />
                <span className="box"><Icon name="check" /></span>
                <span className="time">{toTime(item.at)}</span>
                <span className="text"><b>{item.title}</b>{item.detail && <small>{item.detail}</small>}</span>
              </label>
            </li>)}
      </ul>

      {!hasGym && <p className="note">{day.note || 'Rest day. Muscle grows while you recover.'}</p>}
      <p className="note"><b>Good to know:</b> {tipFor(date)}</p>
    </>
  );
}
