import { useEffect, useRef, useState } from 'react';
import { DEMOS } from './poses.js';
import { createScene } from './scene.js';
import { Segmented } from '../ui.jsx';

const dark = () => matchMedia('(prefers-color-scheme: dark)').matches;
const ease = t => t * t * (3 - 2 * t);
// One repetition: move, pause, return more slowly, pause. Seconds.
const REP = [['move', 1.4], ['top', .8], ['back', 2.4], ['bottom', .6]];
const TOTAL = REP.reduce((n, p) => n + p[1], 0);

function at(seconds, demo) {
  if (demo.hold) return [0, 'Hold this position and keep breathing'];
  if (demo.long) { const t = seconds % 8; return t < 1.2 ? [ease(t / 1.2), 'Lift'] : t < 6.5 ? [1, 'Hold and breathe'] : [ease(1 - (t - 6.5) / 1.5), 'Lower']; }
  let t = seconds % TOTAL;
  for (const [name, length] of REP) {
    if (t < length) {
      if (name === 'move') return [ease(t / length), demo.posture ? 'Go down with control' : 'Move, breathe out if this is the hard part'];
      if (name === 'top') return [1, 'Hold for a moment'];
      if (name === 'back') return [ease(1 - t / length), demo.posture ? 'Come up with your legs' : 'Return slowly'];
      return [0, 'Reset'];
    }
    t -= length;
  }
  return [0, 'Reset'];
}

export default function Demo({ name }) {
  const demo = DEMOS[name];
  const host = useRef(null), api = useRef(null), clock = useRef(0);
  const [form, setForm] = useState('Correct');
  const [playing, setPlaying] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [position, setPosition] = useState(0);
  const [caption, setCaption] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    try {
      api.current = createScene(host.current, demo, dark()
        ? { body: 0x2dd4bf, far: 0x178f82, bad: 0xf87171, gear: 0x4b5f5b, steel: 0xc3d1ce, grid: 0x2b3e3a }
        : { body: 0x0f766e, far: 0x5fa59d, bad: 0xd9480f, gear: 0xa9bab6, steel: 0x42544f, grid: 0xd3dfdc });
    } catch { setFailed(true); }
    clock.current = 0;
    return () => { api.current?.dispose(); api.current = null; };
  }, [demo]);

  useEffect(() => {
    const scene = api.current;
    if (!scene) return;
    let last;
    scene.onFrame = playing ? time => {
      clock.current += last ? Math.min(.1, (time - last) / 1000) : 0;
      last = time;
      const [t, text] = at(clock.current, demo);
      scene.set(t, form === 'Mistake');
      setCaption(text);
    } : null;
    if (!playing) scene.set(position, form === 'Mistake');
  }, [demo, playing, position, form]);

  if (failed) return <p className="note">3D is not available on this browser. Use the written steps.</p>;
  const still = v => { setPlaying(false); setPosition(v); setCaption(''); };

  return (
    <div className="demo">
      <Segmented label="Form" options={['Correct', 'Mistake']} value={form} onChange={setForm} />
      <div className={'stage' + (form === 'Mistake' ? ' wrong' : '')} ref={host} role="img"
        aria-label={`3D figure showing ${name}: ${form === 'Mistake' ? demo.mistake.label : demo.checks.join(', ')}`} />
      <p className="caption">{form === 'Mistake' ? <b className="error">Do not: {demo.mistake.label}</b> : <b>{caption || 'Check your position'}</b>}</p>
      <div className="controls">
        <button type="button" className="secondary" onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Play'}</button>
        {!demo.hold && <>
          <button type="button" className="secondary" onClick={() => still(0)}>{demo.start || 'Start'}</button>
          <button type="button" className="secondary" onClick={() => still(1)}>{demo.end || 'End'}</button>
        </>}
      </div>
      <div className="controls">
        {['Front', 'Angle', 'Side'].map(v => <button type="button" key={v} className="link" onClick={() => api.current?.view(v)}>{v} view</button>)}
      </div>
      <ul className="checks">{demo.checks.map(c => <li key={c}>{c}</li>)}</ul>
      <small>Drag sideways to turn the figure. It is a simplified guide, so ask a trainer to check your form.</small>
    </div>
  );
}
