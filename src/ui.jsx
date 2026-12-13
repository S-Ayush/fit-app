import { HOWTO } from './defaultPlan.js';

const PATHS = {
  Today: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4',
  Plan: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  Progress: 'M4 20V4M4 20h16M7 15l4-5 3 3 5-7',
  Settings: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4',
  check: 'M5 12l5 5 9-10', close: 'M6 6l12 12M18 6L6 18', up: 'M6 14l6-6 6 6'
};
export const Icon = ({ name }) => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[name]} /></svg>
);

export function Ring({ value, size = 96, stroke = 9, children }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} className="track" />
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} className="value"
          strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} opacity={value ? 1 : 0} />
      </svg>
      <div>{children}</div>
    </div>
  );
}

export function HowTo({ name, note, open }) {
  const h = HOWTO[name];
  if (!h && !note) return null;
  return (
    <details className="howto" open={open}>
      <summary>How to do it</summary>
      {note && <p>{note}</p>}
      {h && <><p>{h[0]}</p><p><b>Avoid:</b> {h[1]}</p><p><b>Swap:</b> {h[2]}</p></>}
    </details>
  );
}

export function Segmented({ options, value, onChange, label }) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map(o => <button type="button" key={o} aria-pressed={o === value} onClick={() => onChange(o)}>{o}</button>)}
    </div>
  );
}
