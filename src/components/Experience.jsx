import { useEffect, useRef, useState } from 'react';
import { createStage } from '../scenes/Stage.js';
import { scenes } from '../data/scenes.js';
import { toStory, toProgress, copyOpacity, heroAmount } from '../animations/timeline.js';
import { useReducedMotion } from '../hooks/index.js';
import { Arrow } from './Icons.jsx';
import FoodImage from './FoodImage.jsx';

/** The pinned scroll story. Per-frame updates go straight to the DOM and the Stage, not through React state. */
export default function Experience({ onReady, onScene }) {
  const root = useRef(null), canvas = useRef(null), hero = useRef(null), cue = useRef(null), bar = useRef(null);
  const copy = useRef([]), labels = useRef([]), dots = useRef([]);
  const reduced = useReducedMotion();
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const stage = createStage(canvas.current, { labels: labels.current, reduced, onFail: () => setFailed(true) });
    let current = -2;
    const onScroll = () => {
      const el = root.current;
      const s = toStory(-el.getBoundingClientRect().top / (el.offsetHeight - innerHeight || 1));
      stage?.setStory(s);
      const h = heroAmount(s);
      hero.current.style.opacity = h;
      hero.current.style.transform = `translate3d(0, ${(h - 1) * 50}px, 0)`;
      hero.current.inert = h < 0.4;
      cue.current.style.opacity = h;
      copy.current.forEach((node, i) => {
        const o = s > 6 && i === 6 ? 1 : copyOpacity(s - i);
        node.style.opacity = o;
        node.style.transform = `translate3d(0, ${reduced ? 0 : (1 - o) * (s > i ? -40 : 40)}px, 0)`;
        node.style.visibility = o > 0.01 ? 'visible' : 'hidden';
        node.inert = o < 0.5;
      });
      bar.current.style.transform = `scaleX(${Math.max(0, Math.min(1, s / 6))})`;
      const next = s < -0.4 ? -1 : Math.max(0, Math.min(6, Math.round(s)));
      if (next !== current) { current = next; setActive(next); onScene?.(next); }
    };
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    onReady?.();
    return () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); stage?.dispose(); };
  }, [reduced, onReady, onScene]);

  const jump = (i) => {
    const el = root.current;
    const top = el.getBoundingClientRect().top + scrollY + toProgress(i) * (el.offsetHeight - innerHeight);
    scrollTo({ top, behavior: reduced ? 'instant' : 'smooth' });
  };

  return (
    <section ref={root} id="home" className="experience" aria-label="Seven signature dishes, told by scrolling">
      <div className={`stage ${failed ? 'stage--fallback' : ''}`}>
        <canvas ref={canvas} aria-hidden="true" />
        {failed && (
          <div className="fallback">
            <FoodImage name={scenes[Math.max(0, active)].id} alt={scenes[Math.max(0, active)].title} sizes="90vw" eager />
          </div>
        )}
        <div className="scrim" />

        <div ref={hero} className="hero">
          <p className="eyebrow">Indian café &amp; kitchen</p>
          <h1>Slow chai.<br />Loud <em>flavour.</em></h1>
          <p className="lede">From the first kulhad of the morning to butter chicken at night: seven favourites, taken apart and put back together.</p>
          <div className="row">
            <a className="btn btn--gold" href="#menu">Explore Menu <Arrow size={18} /></a>
            <a className="btn btn--ghost" href="#story">Our Story</a>
          </div>
        </div>
        <div ref={cue} className="scroll-cue" aria-hidden="true"><span />Scroll to taste</div>

        {scenes.map((s, i) => (
          <article key={s.id} ref={(n) => (copy.current[i] = n)} className="scene-copy" style={{ opacity: 0, visibility: 'hidden' }}>
            <p className="scene-num">{String(i + 1).padStart(2, '0')} <i /> {s.kicker}</p>
            <h2>{s.title}</h2>
            <p>{s.text}</p>
            <a className="text-link" href="#signature">See it on the menu <Arrow size={16} /></a>
          </article>
        ))}

        <div className="labels" aria-hidden="true">
          {Array.from({ length: 7 }, (_, i) => (
            <div key={i} ref={(n) => (labels.current[i] = n)} className="label" style={{ opacity: 0 }}><i /><span /></div>
          ))}
        </div>

        <nav className="dots" aria-label="Jump to a dish">
          {scenes.map((s, i) => (
            <button key={s.id} ref={(n) => (dots.current[i] = n)} onClick={() => jump(i)} aria-current={active === i ? 'step' : undefined}>
              <span>{s.title}</span>
            </button>
          ))}
        </nav>
        <div className="progress"><div ref={bar} /></div>
      </div>
    </section>
  );
}
