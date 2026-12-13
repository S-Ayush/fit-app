// Usage: node scripts/review.mjs progress/leanfit-progress-YYYY-MM-DD.txt
import { readFileSync } from 'node:fs';

const s = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const since = new Date(Date.now() - 28 * 864e5).toISOString().slice(0, 10);
const days = Object.entries(s.days).filter(([k]) => k >= since).sort();
const skippedCount = {};
let workouts = 0;
console.log(`Start ${s.profile.start} · ${s.profile.weight} kg · waist ${s.profile.waist || 'not given'} · gym ${s.profile.gym || '-'}`);
console.log('\nLast 28 days (done/listed):');
for (const [date, r] of days) {
  const ids = r.ids.filter(i => !r.skipped?.[i]);
  const ex = ids.filter(i => i.startsWith('ex:'));
  if (ex.length && ex.every(i => r.done[i])) workouts++;
  for (const i of Object.keys(r.skipped || {})) skippedCount[i] = (skippedCount[i] || 0) + 1;
  const missed = ids.filter(i => !r.done[i] && !i.startsWith('ex:')).map(i => i.split(':')[1].slice(0, 20));
  console.log(`  ${date} ${ids.filter(i => r.done[i]).length}/${ids.length}${missed.length ? '  missed: ' + missed.join(', ') : ''}`);
}
console.log(`\nDays logged ${days.length} · full workouts ${workouts}`);
console.log('Skipped for pain:', skippedCount);
console.log('\nBody:', s.body.map(r => `${r.date} ${r.weight ?? '-'}kg ${r.waist ?? '-'}cm`).join(' | ') || 'none');
console.log('\nLifts (date:kg):');
for (const [name, log] of Object.entries(s.lifts)) console.log(' ', name, Object.entries(log).sort().map(([d, kg]) => `${d.slice(5)}:${kg}`).join(' '));
console.log('\nCheck-ins:', s.checkins || []);
