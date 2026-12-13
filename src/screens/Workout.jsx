import { useEffect, useState } from 'react';
import { HOWTO } from '../defaultPlan.js';
import { keyOf, nice, setDone, skipForPain, weekNumber, targetSets, repLabel, usesWeight } from '../store.js';
import { Icon, HowTo } from '../ui.jsx';
import FormDemo from '../demo/FormDemo.jsx';

const LONG_REST = /press|row|pulldown|squat|deadlift|thrust/i;

const WARMUP = ['5 minutes easy cycling or brisk walking', '10 arm circles forward and back', '10 hip circles each way', '10 slow bodyweight squats to a bench', '1 light set of your first exercise'];
const COOLDOWN = ['3 minutes easy walking', 'Chest stretch in a doorway, 30 seconds', 'Hip flexor stretch, 30 seconds each side', 'Hamstring stretch, 30 seconds each side'];
const formVideo = name => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(name + ' proper form beginner');

export default function Workout({ state, update, go, date }) {
  const k = keyOf(date);
  const workout = state.plan.workouts[state.plan.days[date.getDay()].workout];
  const list = workout?.ex || [];
  const done = state.days[k]?.done || {};
  const sets = state.sets[k] || {};
  const skipped = state.days[k]?.skipped || {};
  const isPast = k !== keyOf(new Date());
  const week = weekNumber(state.profile.start);
  const firstOpen = list.findIndex(e => !done['ex:' + e[0]] && !skipped['ex:' + e[0]]);
  const [i, setI] = useState(() => {
    if (firstOpen < 0) return list.length;
    // Nothing logged yet: begin with the warm-up.
    return !state.days[k] || !list.some(e => done['ex:' + e[0]] || sets[e[0]] || skipped['ex:' + e[0]]) ? -1 : firstOpen;
  });
  const [restEnd, setRestEnd] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [restOver, setRestOver] = useState(false);

  // Count from a fixed end time so the timer stays right if the phone sleeps.
  useEffect(() => {
    if (!restEnd) return;
    const t = setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= restEnd) { setRestEnd(0); setRestOver(true); navigator.vibrate?.(300); }
    }, 250);
    return () => clearInterval(t);
  }, [restEnd]);

  // Keep the screen on during a workout where the browser allows it.
  useEffect(() => {
    let lock, closed = false;
    const ask = () => navigator.wakeLock?.request('screen').then(l => closed ? l.release() : (lock = l)).catch(() => {});
    ask();
    document.addEventListener('visibilitychange', ask);
    return () => { closed = true; lock?.release(); document.removeEventListener('visibilitychange', ask); };
  }, []);

  const move = n => { setI(n); setRestEnd(0); setRestOver(false); window.scrollTo(0, 0); };
  const top = label => (
    <div className="workout-top">
      <button className="ghost" onClick={() => go('Today')} aria-label="Close workout"><Icon name="close" /></button>
      <span>{label}{isPast && <b className="past">Logging for {nice(date)}</b>}</span>
    </div>
  );

  if (i < 0) {
    return (
      <main className="focus">
        {top('Warm up')}
        <h1>Warm up first</h1>
        <p className="note">About 8 minutes. It gets your joints ready, especially shoulders and back.</p>
        <ol className="card">{WARMUP.map(x => <li key={x}>{x}</li>)}</ol>
        <button className="primary wide huge" onClick={() => move(0)}>Warm-up done</button>
      </main>
    );
  }

  if (i >= list.length) {
    const finished = list.filter(e => done['ex:' + e[0]]);
    const hurt = list.filter(e => skipped['ex:' + e[0]]);
    const heavier = finished.filter(([name]) => {
      const log = state.lifts[name] || {};
      const before = Object.keys(log).filter(x => x < k).sort().pop();
      return before && log[k] > log[before];
    });
    return (
      <main className="focus">
        {top('Summary')}
        <section className="card center">
          <h1>{list.length && finished.length > 0 && finished.length + hurt.length === list.length ? 'Workout complete' : 'Workout saved'}</h1>
          <p>{finished.length} of {list.length} exercises · {list.reduce((n, e) => n + (sets[e[0]] || 0), 0)} sets</p>
          {hurt.length > 0 && <p><b>Skipped for pain:</b> {hurt.map(e => e[0]).join(', ')}. This does not count against you. If it still hurts in a few days, see a doctor or physiotherapist.</p>}
          {heavier.length > 0 && <p><b>You lifted more than last time:</b> {heavier.map(e => e[0]).join(', ')}</p>}
          <h3>Cool down, 5 minutes</h3>
          <ul className="left">{COOLDOWN.map(x => <li key={x}>{x}</li>)}</ul>
          <p className="note">Then have your milk or next meal.</p>
          <button className="primary wide" onClick={() => go('Today')}>Back to today</button>
          {firstOpen >= 0 && <button className="link" onClick={() => move(firstOpen)}>Do the remaining exercises</button>}
        </section>
      </main>
    );
  }

  const [name, repText, note] = list[i];
  const id = 'ex:' + name;
  const total = targetSets(repText, week);
  const made = done[id] ? total : Math.min(sets[name] || 0, total);
  const log = state.lifts[name] || {};
  const lastKey = Object.keys(log).filter(x => x < k).sort().pop();
  const kg = log[k] ?? '';
  const left = restEnd ? Math.max(0, Math.ceil((restEnd - now) / 1000)) : 0;

  const setKg = v => update(s => {
    const l = s.lifts[name] || (s.lifts[name] = {});
    if (v === '') delete l[k]; else l[k] = Math.max(0, Number(v));
  });
  const step = d => setKg(Math.max(0, Number(kg === '' ? (lastKey ? log[lastKey] : 0) : kg) + d));
  const record = n => {
    update(s => {
      // Save the weight on screen, including one carried over from last time.
      if (n > made && usesWeight(name) && kg === '' && lastKey) (s.lifts[name] || (s.lifts[name] = {}))[k] = log[lastKey];
      (s.sets[k] || (s.sets[k] = {}))[name] = n;
      setDone(s, date, id, n >= total);
    });
    setRestOver(false);
    const resting = n > made && n < total;
    setNow(Date.now());
    setRestEnd(resting ? Date.now() + (LONG_REST.test(name) ? 120 : 75) * 1000 : 0);
  };

  return (
    <main className="focus">
      {top(`Exercise ${i + 1} of ${list.length}`)}
      <progress max={list.length} value={i} aria-label="Workout progress" />
      <h1>{name}</h1>
      <p className="note">{total} sets · {repLabel(repText)}</p>
      <FormDemo key={name} name={name} />
      <a className="video" href={formVideo(name)} target="_blank" rel="noreferrer">Watch a real person do it (opens YouTube)</a>

      {skipped[id] && <p className="note">You skipped this one for pain. Only do it if it no longer hurts.</p>}
      {i === 0 && week <= 4 && <p className="note">Your shoulders or back ache? Go light, and get them checked if it lasts or gets worse.</p>}
      {usesWeight(name) && <section className="card">
        <label htmlFor="kg">Weight in kg <small>{lastKey ? `Last time: ${log[lastKey]} kg. Saved when you finish a set.` : 'Leave empty for bodyweight'}</small></label>
        <div className="stepper">
          <button onClick={() => step(-2.5)} aria-label="Reduce weight by 2.5 kg">−</button>
          <input id="kg" type="number" inputMode="decimal" min="0" step="0.5" value={kg} placeholder={lastKey ? log[lastKey] : '0'} onChange={e => setKg(e.target.value)} />
          <button onClick={() => step(2.5)} aria-label="Add 2.5 kg">+</button>
        </div>
      </section>}

      <div className="sets" aria-label={`${made} of ${total} sets done`} role="img">
        {Array.from({ length: total }, (_, n) => <span key={n} className={n < made ? 'on' : ''}>{n < made ? <Icon name="check" /> : n + 1}</span>)}
      </div>

      {made < total
        ? <button className="primary wide huge" onClick={() => record(made + 1)}>Finish set {made + 1} of {total}</button>
        : <button className="primary wide huge" onClick={() => move(i + 1)}>{i + 1 < list.length ? 'Next exercise' : 'See summary'}</button>}
      {made > 0 && <button className="link" onClick={() => record(made - 1)}>Undo last set</button>}

      <details className="hurts" key={name}>
        <summary>This hurts</summary>
        <p><b>Sharp pain, joint pain or numbness:</b> stop, do not continue this exercise today, and see a doctor or physiotherapist.</p>
        {HOWTO[name] && <p>Only for mild discomfort, you could try: {HOWTO[name][2]}</p>}
        <button className="secondary" onClick={() => { update(s => skipForPain(s, date, id)); move(i + 1); }}>Skip it for today</button>
      </details>

      {restEnd > 0 && <section className="card rest">
        <span>Rest</span>
        <b>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</b>
        <div>
          <button className="secondary" onClick={() => setRestEnd(restEnd + 30000)}>Add 30 seconds</button>
          <button className="secondary" onClick={() => setRestEnd(0)}>Skip rest</button>
        </div>
      </section>}
      <p className="center" role="status">{restOver ? 'Rest over. Start your next set.' : ''}</p>

      <HowTo name={name} note={note} open={week <= 2} />

      <div className="row">
        <button className="link" disabled={!i} onClick={() => move(i - 1)}>Previous</button>
        <button className="link" onClick={() => move(i + 1)}>{i + 1 < list.length ? 'Next' : 'Summary'}</button>
      </div>
    </main>
  );
}
