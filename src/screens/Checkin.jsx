import { useState } from 'react';
import { keyOf } from '../store.js';

const SCALES = [['shoulder', 'Shoulder pain (0 none, 10 worst)'], ['back', 'Back pain (0 none, 10 worst)'], ['energy', 'Energy (0 none, 10 great)']];

// Makes one file with your logs and answers, to hand to your coach for a review.
export default function Checkin({ state, update }) {
  const [form, setForm] = useState({ shoulder: '', back: '', energy: '', note: '' });
  const [status, setStatus] = useState('');
  const set = key => e => setForm({ ...form, [key]: e.target.value });

  async function send(e) {
    e.preventDefault();
    const today = keyOf(new Date());
    const checkin = { date: today, ...form };
    const checkins = [...(state.checkins || []).filter(c => c.date !== today), checkin];
    // Plain text type, because phones refuse to share .json files.
    const file = new File([JSON.stringify({ ...state, checkins })], `leanfit-progress-${today}.txt`, { type: 'text/plain' });
    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Lean & Fit progress' });
        setStatus('Progress shared.');
      } else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(file);
        a.download = file.name;
        a.click();
        URL.revokeObjectURL(a.href);
        setStatus('Progress file downloaded.');
      }
      update(s => { s.checkins = checkins; });
    } catch (err) {
      if (err.name !== 'AbortError') setStatus('Could not share the file. Try Settings, then Backup.');
    }
  }

  return (
    <form className="card" onSubmit={send}>
      <b>Check in with your coach</b>
      <p className="note">Do this every 2 weeks. It makes a file with your logs for review.</p>
      {SCALES.map(([key, label]) => (
        <label className="field" key={key}>{label}
          <input type="number" inputMode="numeric" min="0" max="10" required value={form[key]} onChange={set(key)} />
        </label>
      ))}
      <label className="field">Anything hard, boring or missing?
        <input value={form.note} onChange={set('note')} />
      </label>
      <button className="primary wide">Send progress</button>
      <p role="status">{status}</p>
    </form>
  );
}
