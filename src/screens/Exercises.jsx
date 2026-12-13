import { lazy, Suspense, useState } from 'react';
import { dateBack, setExercise, targetSets, repLabel, weekNumber } from '../store.js';
import { DEMOS } from '../demo/poses.js';
import { Icon, HowTo } from '../ui.jsx';

const Demo = lazy(() => import('../demo/Demo.jsx'));

// The next day with a workout, for showing on rest days.
function upcoming(plan, date) {
  for (let n = 1; n <= 7; n++) {
    const d = new Date(date);
    d.setDate(d.getDate() + n);
    const w = plan.workouts[plan.days[d.getDay()].workout];
    if (w?.ex.length) return { day: d.toLocaleDateString(undefined, { weekday: 'long' }), workout: w };
  }
  return null;
}

export default function Exercises({ state, update, go, date, dateKey }) {
  const [shown, setShown] = useState(null); // one 3D view at a time
  const today = state.plan.workouts[state.plan.days[date.getDay()].workout];
  const hasToday = !!today?.ex.length;
  const next = hasToday ? null : upcoming(state.plan, date);
  const workout = hasToday ? today : next?.workout;
  const week = weekNumber(state.profile.start);
  const done = state.days[dateKey]?.done || {};
  const skipped = state.days[dateKey]?.skipped || {};
  const count = hasToday ? today.ex.filter(e => done['ex:' + e[0]]).length : 0;
  const started = hasToday && today.ex.some(e => done['ex:' + e[0]] || state.sets[dateKey]?.[e[0]]);
  const past = date < dateBack(0);

  return (
    <section aria-label="Exercise">
      <h2>Exercise {hasToday && <span>{count}/{today.ex.filter(e => !skipped['ex:' + e[0]]).length}</span>}</h2>
      {!workout && <p className="card">No workouts in your plan. Add one in Settings.</p>}
      {workout && <div className="card">
        {hasToday
          ? <><b className="big">{today.name}</b>
            <button className="primary wide" onClick={() => go('Workout/' + dateKey)}>{count === today.ex.length ? 'Review workout' : started ? 'Continue workout' : 'Start workout'}</button></>
          : <><b className="big">{past ? 'That was a rest day' : 'Rest day today'}</b>
            <small>Next: {workout.name} on {next.day}. You can look at the positions now.</small></>}
        <ul className="tasks exercises">{workout.ex.map(([name, sets, note]) => {
          const open = shown === name;
          const text = <span className="text"><b>{name}</b><small>{hasToday && skipped['ex:' + name] ? 'Skipped for pain' : `${targetSets(sets, week)} sets · ${repLabel(sets)}`}</small></span>;
          return (
            <li key={name} className={hasToday && done['ex:' + name] ? 'done' : ''}>
              <div className="exercise">
                {hasToday
                  ? <label>
                    <input type="checkbox" checked={!!done['ex:' + name]} onChange={e => update(s => setExercise(s, date, name, targetSets(sets, week), e.target.checked))} />
                    <span className="box"><Icon name="check" /></span>
                    {text}
                  </label>
                  : <div className="plainrow">{text}</div>}
                {DEMOS[name] && <button className="secondary" aria-expanded={open} aria-label={`${open ? 'Hide' : 'See'} position for ${name}`}
                  onClick={() => setShown(open ? null : name)}>{open ? 'Hide' : 'See position'}</button>}
              </div>
              {open && <Suspense fallback={<p className="note">Loading 3D coach…</p>}><Demo name={name} /></Suspense>}
              <HowTo name={name} note={note} />
            </li>
          );
        })}</ul>
      </div>}
    </section>
  );
}
