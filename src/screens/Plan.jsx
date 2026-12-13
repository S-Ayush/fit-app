import { lazy, Suspense, useState } from 'react';
import { DEMOS } from '../demo/poses.js';
import { HOWTO } from '../defaultPlan.js';
import { HowTo, Segmented } from '../ui.jsx';

const Demo = lazy(() => import('../demo/Demo.jsx'));
const exercises = Object.keys(DEMOS).filter(n => !DEMOS[n].posture);
const postures = Object.keys(DEMOS).filter(n => DEMOS[n].posture);
const NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const GUIDE = [
  ['Every session, about 60 minutes', ['Warm up 5 to 10 minutes: easy cycling or walking, arm circles, hip circles, then 1 light set of your first exercise.', 'Lift for 45 to 50 minutes.', 'Cool down 5 minutes: easy walk and gentle chest, hip and hamstring stretches.']],
  ['How hard to train', ['Stop each set when you could still do 1 to 3 more good reps.', 'When all sets reach the top of the rep range with good form, add the smallest weight step next time.', 'Lower the weight slowly, 2 to 3 seconds.']],
  ['Your first year', ['Weeks 1 and 2: 2 sets, learn the form.', 'From week 3: all sets, add weight or reps steadily.', 'Every 8th week: an easy week.', 'After 3 months: swap exercises that stall or feel bad.', 'After 6 months: review waist and weight, then decide whether to eat a little more or less.']],
  ['Shoulders and back', ['No barbell squats or overhead presses in the first month.', 'Muscle soreness for 1 or 2 days is normal.', 'See a doctor or physiotherapist for sharp pain, joint pain, numbness, or pain spreading down an arm or leg.']],
  ['Food', ['Aim for about 95 to 105 g protein and 2,100 to 2,200 calories a day. Both are estimates.', 'Keep sugar in tea and coffee low. No coffee within 6 hours of bedtime.', 'Creatine 3 to 5 g a day is optional. Whey is not needed.']],
  ['Every week', ['Weigh 3 mornings and look at the average.', 'Measure your waist once. Take a photo once a month.', 'After 4 weeks, if your waist has not changed, eat 1 roti or a little rice less each day.']]
];

export default function Plan({ state }) {
  const [view, setView] = useState('Week');
  const [move, setMove] = useState('Goblet squat');
  return (
    <>
      <Segmented label="Show" options={['Week', '3D coach', 'Guide']} value={view} onChange={setView} />
      {view === '3D coach' && <div className="card">
        <label className="field">Show me
          <select value={move} onChange={e => setMove(e.target.value)}>
            <optgroup label="Daily posture">{postures.map(n => <option key={n}>{n}</option>)}</optgroup>
            <optgroup label="Gym exercises">{exercises.map(n => <option key={n}>{n}</option>)}</optgroup>
          </select>
        </label>
        <Suspense fallback={<p className="note">Loading 3D coach…</p>}><Demo key={move} name={move} /></Suspense>
        {HOWTO[move] && <><p>{HOWTO[move][0]}</p><p className="note"><b>Avoid:</b> {HOWTO[move][1]}</p></>}
      </div>}
      {view === 'Guide' && GUIDE.map(([title, items]) => (
        <details className="card" key={title}><summary><b>{title}</b></summary><ul>{items.map(x => <li key={x}>{x}</li>)}</ul></details>
      ))}
      {view === 'Week' && [1, 2, 3, 4, 5, 6, 0].map(i => {
        const day = state.plan.days[i], w = state.plan.workouts[day.workout], isToday = i === new Date().getDay();
        return (
          <details className="card" key={i} open={isToday}>
            <summary><b>{NAMES[i]}{isToday && ' (today)'}</b><small>{w ? w.name : 'Rest'}</small></summary>
            {w && <><h3>Workout</h3>
              <p className="note">In weeks 1 and 2, and in every 8th week, do 2 sets.</p>
              <ul>{w.ex.map(([name, sets, note], n) => <li key={n}>{name} ({sets})<HowTo name={name} note={note} /></li>)}</ul></>}
            <h3>Food</h3>
            <ul>{day.meals.map(([l, f], n) => <li key={n}><b>{l}:</b> {f}</li>)}</ul>
            {day.note && <p className="note">{day.note}</p>}
          </details>
        );
      })}
    </>
  );
}
