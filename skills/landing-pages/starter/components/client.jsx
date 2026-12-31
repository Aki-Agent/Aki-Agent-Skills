'use client';
import { useEffect, useRef, useState } from 'react';

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'paused';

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

// Figure that counts up once, when it enters the screen. value is the final text ("3,400", "12 h"): it is what the page contains without JavaScript.
export function Count({ value }) {
  const final = String(value), ref = useRef(null), [text, setText] = useState(final);
  useEffect(() => {
    const m = final.match(/^(\D*)(\d[\d.,]*\d|\d)(.*)$/s);
    if (!m || still()) return;
    const digits = m[2].replace(/\D/g, ''), decimal = /[.,]\d{1,2}$/.test(m[2]);
    // Writes a number with the separators of the original.
    const like = n => { let d = decimal ? String(n).padStart(digits.length, '0') : String(n), s = ''; for (const c of [...m[2]].reverse()) { if (!d) break; if (/\d/.test(c)) { s = d.slice(-1) + s; d = d.slice(0, -1); } else s = c + s; } return m[1] + s + m[3]; };
    let frame, start;
    const step = t => { start ??= t; const k = Math.min(1, (t - start) / 1400); setText(k < 1 ? like(Math.round(+digits * (1 - (1 - k) ** 3))) : final); if (k < 1) frame = requestAnimationFrame(step); };
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { seen.disconnect(); frame = requestAnimationFrame(step); } }, { threshold: 0.4 });
    seen.observe(ref.current);
    return () => { seen.disconnect(); cancelAnimationFrame(frame); };
  }, [final]);
  return <span ref={ref} className="figure">{text}</span>;
}

// Days, hours and minutes until a real date. The words come from the browser in the language of the page. When the date passes it shows "after".
export function Countdown({ to, lang = 'en', after }) {
  const [left, setLeft] = useState(null);
  useEffect(() => { const tick = () => setLeft(Date.parse(to) - Date.now()); tick(); const t = setInterval(tick, 5000); return () => clearInterval(t); }, [to]);
  if (left !== null && left <= 0) return after ? <p className="countdown-after">{after}</p> : null;
  const min = Math.ceil((left || 0) / 60000), parts = [['day', Math.floor(min / 1440)], ['hour', Math.floor(min / 60) % 24], ['minute', min % 60]];
  return (
    <div className="countdown" role="timer">
      {parts.map(([unit, n]) => <span key={unit}><b suppressHydrationWarning>{left === null ? '–' : n}</b><span suppressHydrationWarning>{new Intl.NumberFormat(lang, { style: 'unit', unit, unitDisplay: 'long' }).formatToParts(n).filter(p => p.type === 'unit').map(p => p.value).join('')}</span></span>)}
    </div>
  );
}

// Card or picture that leans a few degrees towards the mouse. Touch screens show it flat.
export function Tilt({ children, className = '' }) {
  const lean = e => { if (e.pointerType !== 'mouse' || still()) return; const b = e.currentTarget, r = b.getBoundingClientRect(); b.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 9}deg`); b.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 9}deg`); };
  const rest = e => { e.currentTarget.style.removeProperty('--rx'); e.currentTarget.style.removeProperty('--ry'); };
  return <div className={`tilt ${className}`} onPointerMove={lean} onPointerLeave={rest}>{children}</div>;
}
