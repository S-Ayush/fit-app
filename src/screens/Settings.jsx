import { useState } from 'react';
import { defaultPlan } from '../defaultPlan.js';
import { keyOf, nice, valid, upgrade, fresh, renameExercise } from '../store.js';
import { Segmented } from '../ui.jsx';
import { reminders, DEFAULT_GYM } from '../daily.js';

const NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// Editable list. fields: one label per column.
function Rows({ rows, fields, noun, onChange, onRemove, onRename, grid }) {
  const [before, setBefore] = useState('');
  const edit = change => onChange(list => change(list));
  return (
    <div className="rows">
      {rows.map((row, n) => (
        <fieldset key={n}>
          <legend>{noun} {n + 1}</legend>
          <div className={grid ? 'grid' : ''}>
            {fields.map((label, c) => (
              <label key={label}><small>{label}</small>
                <input value={row[c] ?? ''} inputMode={grid ? 'decimal' : undefined}
                  onChange={e => edit(list => { list[n][c] = e.target.value; })}
                  onFocus={e => setBefore(e.target.value)} onBlur={e => c === 0 && onRename?.(before, e.target.value)} />
              </label>
            ))}
          </div>
          <div className="row">
            <button type="button" className="link" disabled={!n} onClick={() => edit(list => { [list[n - 1], list[n]] = [list[n], list[n - 1]]; })}>Move up</button>
            <button type="button" className="link" onClick={() => onRemove(n)} aria-label={`Remove ${noun.toLowerCase()} ${n + 1}`}>Remove</button>
          </div>
        </fieldset>
      ))}
      <button type="button" className="secondary wide" onClick={() => edit(list => { list.push(fields.map(() => '')); })}>Add {noun.toLowerCase()}</button>
    </div>
  );
}

export default function Settings({ state, update, replace, undoable }) {
  const [view, setView] = useState('You');
  const [day, setDay] = useState(new Date().getDay());
  const [wid, setWid] = useState(Object.keys(state.plan.workouts)[0] || '');
  const [error, setError] = useState('');
  const d = state.plan.days[day];
  const id = state.plan.workouts[wid] ? wid : Object.keys(state.plan.workouts)[0];
  const w = state.plan.workouts[id];

  const list = (get, noun, fields, grid, onRename) => (
    <Rows rows={get(state)} noun={noun} fields={fields} grid={grid} onRename={onRename}
      onChange={change => update(s => change(get(s)))}
      onRemove={n => undoable(`${noun} removed`, s => { get(s).splice(n, 1); })} />
  );

  const field = (key, label, type) => (
    <label className="field">{label}
      <input type={type} step="0.1" value={state.profile[key]} onChange={e => update(s => { s.profile[key] = e.target.value || (key === 'start' ? s.profile.start : ''); })} />
    </label>
  );

  function download() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(state)], { type: 'application/json' }));
    a.download = `leanfit-backup-${keyOf(new Date())}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    update(s => { s.lastBackup = keyOf(new Date()); });
  }

  function calendar() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([reminders(state)], { type: 'text/calendar' }));
    a.download = 'leanfit-reminders.ics';
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function restore(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!valid(data)) throw new Error();
      setError('');
      undoable('Backup restored', s => { Object.assign(s, upgrade(data)); });
    } catch { setError('That file is not a Lean & Fit backup. Choose a file named leanfit-backup.'); }
  }

  return (
    <>
      <Segmented label="Settings section" options={['You', 'Days', 'Workouts', 'Backup']} value={view} onChange={setView} />

      {view === 'You' && <>
        <section className="card">
          {field('start', 'Plan start date', 'date')}
          {field('weight', 'Starting weight (kg)', 'number')}
          {field('waist', 'Starting waist (cm)', 'number')}
          <label className="field">Usual gym time
            <input type="time" value={state.profile.gym || DEFAULT_GYM} onChange={e => update(s => { s.profile.gym = e.target.value; })} />
          </label>
        </section>
        <section className="card">
          <b>Reminders</b>
          <p className="note">Adds repeating gym, dinner and sleep reminders to your calendar. Open the downloaded file to add them. If you change times later, delete the old ones first.</p>
          <button className="secondary wide" onClick={calendar}>Download calendar reminders</button>
        </section>
        <details className="card">
          <summary>Edit the growth estimate</summary>
          {list(s => s.plan.estimate, 'Point', ['Month', 'Weight low', 'Weight high', 'Waist best', 'Waist worst', 'Muscle kg', 'Fat kg'], true)}
        </details>
      </>}

      {view === 'Days' && <section className="card">
        <label className="field">Day
          <select value={day} onChange={e => setDay(Number(e.target.value))}>{NAMES.map((n, i) => <option key={n} value={i}>{n}</option>)}</select>
        </label>
        <label className="field">Workout
          <select value={d.workout} onChange={e => update(s => { s.plan.days[day].workout = e.target.value; })}>
            <option value="">Rest day</option>
            {Object.entries(state.plan.workouts).map(([key, x]) => <option key={key} value={key}>{x.name}</option>)}
          </select>
        </label>
        <label className="field">Note
          <input value={d.note} onChange={e => update(s => { s.plan.days[day].note = e.target.value; })} />
        </label>
        <h3>Meals</h3>
        {list(s => s.plan.days[day].meals, 'Meal', ['Name', 'Food', 'Time (like 13:30)'])}
        <button className="link" onClick={() => undoable('Meals copied to all days', s => { s.plan.days.forEach(x => { x.meals = structuredClone(s.plan.days[day].meals); }); })}>Copy these meals to all days</button>
        <h3>Habits</h3>
        {list(s => s.plan.days[day].habits, 'Habit', ['What to do'])}
      </section>}

      {view === 'Workouts' && <section className="card">
        {w && <>
          <label className="field">Workout
            <select value={id} onChange={e => setWid(e.target.value)}>{Object.entries(state.plan.workouts).map(([key, x]) => <option key={key} value={key}>{x.name}</option>)}</select>
          </label>
          <label className="field">Name
            <input value={w.name} onChange={e => update(s => { s.plan.workouts[id].name = e.target.value; })} />
          </label>
          {list(s => s.plan.workouts[id].ex, 'Exercise', ['Name', 'Sets × reps', 'Your note'], false,
            (from, to) => update(s => renameExercise(s, from, to)))}
        </>}
        <div className="row">
          <button className="link" onClick={() => { const key = 'w' + Date.now(); update(s => { s.plan.workouts[key] = { name: 'New workout', ex: [] }; }); setWid(key); }}>New workout</button>
          {w && <button className="link" onClick={() => undoable('Workout deleted', s => {
            delete s.plan.workouts[id];
            s.plan.days.forEach(x => { if (x.workout === id) x.workout = ''; });
          })}>Delete this workout</button>}
        </div>
      </section>}

      {view === 'Backup' && <section className="card">
        <p className="note">Your data is stored only in this browser. Download a backup once a week.</p>
        <p>Last backup: <b>{state.lastBackup ? nice(new Date(state.lastBackup + 'T12:00:00')) : 'never'}</b></p>
        <button className="primary wide" onClick={download}>Download backup</button>
        <label className="field">Restore from a backup<input type="file" accept=".json,application/json" onChange={restore} /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="link" onClick={() => undoable('Original plan restored', s => { s.plan = structuredClone(defaultPlan); })}>Restore the original plan</button>
        <button className="link danger" onClick={() => confirm('Delete all your logs and plan changes? Download a backup first if you may want them.') && replace(fresh())}>Delete all my data</button>
      </section>}
    </>
  );
}
