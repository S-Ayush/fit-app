import { useState } from 'react';
import Chart from '../Chart.jsx';
import Checkin from './Checkin.jsx';
import { dateBack, keyOf, score, daysOnTrack, workoutComplete, ON_TRACK } from '../store.js';
import { Segmented } from '../ui.jsx';

const EST = 'var(--accent)', REAL = 'var(--real)';

function milestones(state) {
  const workouts = Object.values(state.days).filter(workoutComplete).length;
  const good = Object.keys(state.days).filter(k => score(state, new Date(k + 'T12:00:00')) >= ON_TRACK).length;
  const stronger = Object.values(state.lifts).filter(log => {
    const keys = Object.keys(log).sort();
    return keys.length > 1 && log[keys.at(-1)] > log[keys[0]];
  }).length;
  const waists = state.body.filter(r => r.waist);
  const lost = waists.length ? (Number(state.profile.waist) || waists[0].waist) - waists.at(-1).waist : 0;
  return [
    ['First workout', workouts, 1], ['10 workouts', workouts, 10], ['50 workouts', workouts, 50],
    ['7 good days', good, 7], ['30 good days', good, 30],
    ['First lift gone up', stronger, 1], ['1 cm off your waist', Math.max(0, lost), 1], ['5 cm off your waist', Math.max(0, lost), 5]
  ];
}

export default function Progress({ state, update, undoable }) {
  const [saved, setSaved] = useState('');
  const [shown, setShown] = useState('Waist');
  const [form, setForm] = useState({ weight: '', waist: '' });
  const { profile, plan, body } = state;
  const startWeight = Number(profile.weight) || 65;
  const startWaist = Number(profile.waist) || body.find(r => r.waist)?.waist || null;
  const rows = plan.estimate.map(r => r.map(Number)).sort((a, b) => a[0] - b[0]);
  const xMax = Math.max(1, ...rows.map(r => r[0]));

  const month = date => (new Date(date + 'T12:00:00') - new Date(profile.start + 'T12:00:00')) / (864e5 * 30.44);
  const actual = (field, base = 0) => body.filter(r => r[field] != null)
    .map(r => [month(r.date), r[field] - base]).filter(p => p[0] >= 0 && p[0] <= xMax);
  const realSeries = points => points.length ? [{ name: 'You', color: REAL, points }] : [];

  const recent = body.filter(r => r.date >= keyOf(dateBack(6)) && r.weight != null);
  const avg = recent.length ? (recent.reduce((s, r) => s + r.weight, 0) / recent.length).toFixed(1) : null;

  function log(e) {
    e.preventDefault();
    if (!form.weight && !form.waist) return setSaved('Enter a weight or a waist size first.');
    update(s => {
      const k = keyOf(new Date());
      let row = s.body.find(r => r.date === k);
      if (!row) s.body.push(row = { date: k });
      if (form.weight) row.weight = Number(form.weight);
      if (form.waist) row.waist = Number(form.waist);
      s.body.sort((a, b) => a.date.localeCompare(b.date));
    });
    setSaved('Saved: ' + [form.weight && form.weight + ' kg', form.waist && 'waist ' + form.waist + ' cm'].filter(Boolean).join(', '));
    setForm({ weight: '', waist: '' });
  }

  const input = (name, label) => (
    <label className="field">{label}
      <input type="number" inputMode="decimal" step="0.1" min="20" max="250" value={form[name]} onChange={e => setForm({ ...form, [name]: e.target.value })} />
    </label>
  );

  const last7 = [0, 1, 2, 3, 4, 5, 6].map(dateBack);
  const workoutsDone = last7.filter(d => workoutComplete(state.days[keyOf(d)])).length;
  const workoutsPlanned = plan.days.filter(d => plan.workouts[d.workout]?.ex.length).length;
  const lifts = Object.entries(state.lifts).map(([name, log]) => {
    const keys = Object.keys(log).sort();
    return keys.length ? [name, log[keys[0]], log[keys.at(-1)]] : null;
  }).filter(Boolean);

  return (
    <>
      <div className="stats">
        <div className="card"><b>{workoutsDone}/{workoutsPlanned}</b><small>workouts in the last 7 days</small></div>
        <div className="card"><b>{daysOnTrack(state)}/7</b><small>days on track</small></div>
      </div>

      <form className="card" onSubmit={log}>
        <b>Log today's numbers</b>
        <div className="pair">
          {input('weight', 'Weight (kg)')}
          {input('waist', 'Waist (cm)')}
        </div>
        <small>Measure your waist at the belly button, before breakfast.</small>
        <button className="primary wide">Save numbers</button>
        <p role="status">{saved}</p>
        {body.length > 0 && <details>
          <summary>Saved entries</summary>
          <ul className="plain">{[...body].reverse().map(r => (
            <li key={r.date}><span>{r.date}</span>
              <span>{[r.weight && r.weight + ' kg', r.waist && r.waist + ' cm'].filter(Boolean).join(' · ')}{' '}
                <button type="button" className="link" aria-label={'Remove entry for ' + r.date}
                  onClick={() => undoable('Entry removed', s => { s.body = s.body.filter(x => x.date !== r.date); })}>Remove</button></span></li>
          ))}</ul>
        </details>}
        {avg && <p>7-day average weight: {avg} kg</p>}
      </form>

      <Checkin state={state} update={update} />

      <h2>Estimate and you</h2>
      <Segmented label="Chart" options={['Waist', 'Weight', 'Muscle and fat']} value={shown} onChange={setShown} />
      <div className="card">
        {shown === 'Weight' && <><b>Weight (kg)</b>
          <Chart unit="kg" xMax={xMax} band={rows.map(r => [r[0], startWeight + r[1], startWeight + r[2]])} series={realSeries(actual('weight'))} /></>}
        {shown === 'Muscle and fat' && <><b>Muscle gained and fat lost (kg)</b>
          <Chart unit="kg" xMax={xMax} series={[
            { name: 'Muscle, up to about', color: EST, points: rows.map(r => [r[0], r[5]]) },
            { name: 'Fat loss, up to about', color: REAL, dashed: true, points: rows.map(r => [r[0], r[6]]) }]} />
          <p className="note">A possible upper end. You may get less, and a home scale cannot measure this.</p></>}
        {shown === 'Waist' && <><b>Waist change (cm)</b>
          <Chart unit="cm" xMax={xMax} band={rows.map(r => [r[0], r[3], r[4]])} series={realSeries(startWaist ? actual('waist', startWaist) : [])} />
          {!startWaist && <p className="note">Save your waist above to see your own line.</p>}</>}
        <p className="note">An example range, not a prediction for you. Little or no change is possible.</p>
        <details>
          <summary>See the numbers</summary>
          <div className="scroll"><table>
            <thead><tr><th>Month</th><th>Weight kg</th><th>Waist cm</th><th>Muscle kg</th><th>Fat kg</th></tr></thead>
            <tbody>{rows.map((r, n) => (
              <tr key={n}><td>{r[0]}</td><td>{startWeight + r[1]} to {startWeight + r[2]}</td>
                <td>{startWaist ? `${startWaist + r[3]} to ${startWaist + r[4]}` : `${r[3]} to ${r[4]}`}</td><td>up to {r[5]}</td><td>up to {r[6]}</td></tr>
            ))}</tbody>
          </table></div>
        </details>
      </div>

      <h2>Strength</h2>
      <div className="card">
        {lifts.length
          ? <ul className="plain">{lifts.map(([name, first, latest]) => (
            <li key={name}><span>{name}</span><span>{first === latest ? `${latest} kg` : `${first} → ${latest} kg`}</span></li>))}</ul>
          : <p className="note">Add a weight during a workout and your lifts appear here.</p>}
      </div>

      <h2>Milestones</h2>
      <ul className="card plain">{milestones(state).map(([label, have, need]) => (
        <li key={label} className={have >= need ? 'earned' : ''}>
          <span>{label}</span><span>{have >= need ? 'Reached' : `${Math.round(have * 10) / 10} of ${need}`}</span>
        </li>
      ))}</ul>
    </>
  );
}
