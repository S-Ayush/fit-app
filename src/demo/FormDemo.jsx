import { lazy, Suspense, useState } from 'react';
import { DEMOS } from './poses.js';

// The 3D library is large, so it loads only when a demo is opened.
const Demo = lazy(() => import('./Demo.jsx'));

export default function FormDemo({ name, startOpen = false }) {
  const [open, setOpen] = useState(startOpen);
  if (!DEMOS[name]) return null;
  return (
    <div className="card">
      <button type="button" className="secondary wide flush" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? 'Hide 3D coach' : 'Show me in 3D'}
      </button>
      {open && <Suspense fallback={<p className="note">Loading 3D coach…</p>}><Demo key={name} name={name} /></Suspense>}
    </div>
  );
}
