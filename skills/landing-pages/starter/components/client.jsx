'use client';
import { useState } from 'react';

// Phone menu. Closes itself when a link is chosen.
export function PhoneMenu({ label, children }) {
  const close = e => { if (e.target.closest('a')) e.currentTarget.open = false; };
  return <details className="menu" onClick={close}><summary aria-label={label} /><div>{children}</div></details>;
}

// Stops every decorative animation. Shown by CSS only on pages that have a moving background.
export function MotionToggle({ pause, play }) {
  const [off, setOff] = useState(false);
  const toggle = () => { document.documentElement.dataset.motion = off ? 'on' : 'paused'; setOff(!off); };
  return <button type="button" className="motion-toggle" onClick={toggle}>{off ? play : pause}</button>;
}
