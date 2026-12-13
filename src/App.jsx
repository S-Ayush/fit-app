import { useEffect, useState } from 'react';
import { useStore, nice, keyOf, dateBack } from './store.js';
import { Icon } from './ui.jsx';
import Today from './screens/Today.jsx';
import Workout from './screens/Workout.jsx';
import Plan from './screens/Plan.jsx';
import Progress from './screens/Progress.jsx';
import Settings from './screens/Settings.jsx';

const TABS = { Today, Plan, Progress, Settings };
// The address keeps the screen, so a refresh or the Back button behaves as expected.
const readHash = () => {
  const [name, day] = location.hash.slice(1).split('/');
  if (name === 'Workout') return { tab: 'Today', workout: day || keyOf(new Date()) };
  return { tab: TABS[name] ? name : 'Today', workout: null };
};

export default function App() {
  const store = useStore();
  const [route, setRoute] = useState(readHash);
  const [undo, setUndo] = useState(null);
  const [, refresh] = useState(0);

  useEffect(() => {
    const onHash = () => { setRoute(readHash()); window.scrollTo(0, 0); };
    // Move to the new day if the app was left open overnight.
    const onShow = () => refresh(n => n + 1);
    window.addEventListener('hashchange', onHash);
    document.addEventListener('visibilitychange', onShow);
    return () => { window.removeEventListener('hashchange', onHash); document.removeEventListener('visibilitychange', onShow); };
  }, []);

  useEffect(() => {
    if (!undo) return;
    const t = setTimeout(() => setUndo(null), 8000);
    return () => clearTimeout(t);
  }, [undo]);

  const go = hash => { location.hash = hash; };
  // For changes that remove something: apply at once and offer to take it back.
  const undoable = (message, change) => { setUndo({ message, before: store.state }); store.update(change); };
  // Any later change closes the Undo offer, so Undo can never discard newer entries.
  const update = change => { setUndo(null); store.update(change); };
  const props = { ...store, update, go, undoable };

  const workoutDate = route.workout && [0, 1, 2, 3, 4, 5, 6].map(dateBack).find(d => keyOf(d) === route.workout);
  const Screen = TABS[route.tab];
  const hour = new Date().getHours();
  const title = route.tab === 'Today' ? `Good ${hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'}` : route.tab;

  return (
    <>
      {store.saveFailed && <p className="banner" role="alert">Changes are not being saved. Allow storage in your browser, or free up space.</p>}
      {store.unreadable && <p className="banner" role="alert">Your saved data could not be read, so the app started fresh. A copy was kept. Restore a backup in Settings.</p>}
      {workoutDate
        ? <Workout {...props} date={workoutDate} />
        : <>
          <header><h1>{title}</h1><p>{nice(new Date())}</p></header>
          <main><Screen {...props} /></main>
          <nav>
            {Object.keys(TABS).map(name => (
              <a key={name} href={'#' + name} aria-current={name === route.tab ? 'page' : undefined}><Icon name={name} />{name}</a>
            ))}
          </nav>
        </>}
      <div role="status">
        {undo && <div className="toast">{undo.message}
          <button onClick={() => { store.replace(undo.before); setUndo(null); }}>Undo</button></div>}
      </div>
    </>
  );
}
