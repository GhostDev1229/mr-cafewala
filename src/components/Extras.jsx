import { useEffect, useRef, useState } from 'react';
import { useMediaQuery, useReducedMotion, useScrolled } from '../hooks/index.js';
import { Up } from './Icons.jsx';

export function Loader({ done }) {
  const [gone, setGone] = useState(false);
  useEffect(() => { if (done) { const t = setTimeout(() => setGone(true), 700); return () => clearTimeout(t); } }, [done]);
  if (gone) return null;
  return (
    <div className={`loader ${done ? 'loader--done' : ''}`} role="status">
      <svg width="72" height="72" viewBox="0 0 40 40" aria-hidden="true"><path d="M9 20h19a9.500 9.500 0 0 1-19 0zM28 22h2a3 3 0 0 1-3.500 4.500" /><path className="steam" d="M15 16c-2-3 2-5 0-8M22 16c-2-3 2-5 0-8" /></svg>
      <p>Brewing</p>
    </div>
  );
}

export function Cursor() {
  const fine = useMediaQuery('(hover: hover) and (pointer: fine)');
  const reduced = useReducedMotion();
  const ring = useRef(null);
  useEffect(() => {
    if (!fine || reduced) return;
    const el = ring.current;
    const move = (e) => {
      el.style.opacity = 1;
      el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      el.classList.toggle('cursor--hot', !!e.target.closest('a,button,select,input,textarea,label'));
    };
    const leave = () => (el.style.opacity = 0);
    addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    return () => { removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', leave); };
  }, [fine, reduced]);
  return fine && !reduced ? <div ref={ring} className="cursor" aria-hidden="true"><i /></div> : null;
}

export function BackToTop() {
  // only once the 3D story is behind you, so it never covers scene copy
  const [show, setShow] = useState(false);
  useEffect(() => {
    const f = () => setShow((document.getElementById('story')?.getBoundingClientRect().top ?? 1e9) < innerHeight / 2);
    f();
    addEventListener('scroll', f, { passive: true });
    return () => removeEventListener('scroll', f);
  }, []);
  const reduced = useReducedMotion();
  return (
    <button className={`to-top ${show ? 'to-top--on' : ''}`} onClick={() => scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' })} aria-label="Back to top" tabIndex={show ? 0 : -1}><Up /></button>
  );
}
