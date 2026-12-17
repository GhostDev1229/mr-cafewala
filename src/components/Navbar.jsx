import { useState } from 'react';
import { useDialog, useScrolled } from '../hooks/index.js';
import { Bag, Close, Menu, SoundOff, SoundOn } from './Icons.jsx';

export const links = [['Home', '#home'], ['Our Story', '#story'], ['Menu', '#menu'], ['Locations', '#locations'], ['Contact', '#contact']];

export const Logo = () => (
  <a href="#home" className="logo" aria-label="MR. CAFEWALA, home">
    <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18.5" fill="none" stroke="currentColor" /><path d="M11 19h16a8 8 0 0 1-16 0zM27 21h2a3 3 0 0 1-3 4M16 15c-2-3 2-4 0-7M22 15c-2-3 2-4 0-7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
    <span>MR. CAFEWALA</span>
  </a>
);

export default function Navbar({ count, onCart, sound, onSound }) {
  const solid = useScrolled(40);
  const [open, setOpen] = useState(false);
  const ref = useDialog(open, () => setOpen(false));
  return (
    <>
    <header className={`nav ${solid ? 'nav--solid' : ''}`}>
      <Logo />
      <nav className="nav-links" aria-label="Main">{links.map(([t, h]) => <a key={h} href={h}>{t}</a>)}</nav>
      <div className="nav-actions">
        <button className="icon-btn" onClick={onSound} aria-pressed={sound} aria-label={sound ? 'Turn sound off' : 'Turn sound on'}>{sound ? <SoundOn /> : <SoundOff />}</button>
        <button className="icon-btn cart-btn" onClick={onCart} aria-label={`Open cart, ${count} items`}><Bag />{count > 0 && <b key={count}>{count}</b>}</button>
        <a className="btn btn--gold btn--small order" href="#menu">Order Now</a>
        <button className="icon-btn burger-btn" onClick={() => setOpen(true)} aria-label="Open navigation" aria-expanded={open}><Menu /></button>
      </div>
    </header>
      {open && (
        <div className="mobile-nav" ref={ref} role="dialog" aria-modal="true" aria-label="Navigation">
          <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close navigation"><Close /></button>
          {links.map(([t, h]) => <a key={h} href={h} onClick={() => { document.documentElement.classList.remove('locked'); setOpen(false); }}>{t}</a>)}
          <a className="btn btn--gold" href="#menu" onClick={() => { document.documentElement.classList.remove('locked'); setOpen(false); }}>Order Now</a>
        </div>
      )}
    </>
  );
}
