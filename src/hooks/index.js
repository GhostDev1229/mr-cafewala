import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

export function useMediaQuery(query) {
  return useSyncExternalStore(
    (cb) => { const m = matchMedia(query); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb); },
    () => matchMedia(query).matches
  );
}
export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');

/** Adds .is-in to every [data-reveal] element as it enters the viewport. */
export function useReveal(dep) {
  useEffect(() => {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: 0.12 });
    document.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [dep]);
}

/** Modal behaviour: Escape closes, Tab stays inside, page is locked, focus returns afterwards. */
export function useDialog(open, onClose) {
  const ref = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement;
    const focusables = () => [...ref.current.querySelectorAll('button:not(:disabled),a[href],input,select,textarea')];
    focusables()[0]?.focus();
    document.documentElement.classList.add('locked');
    const onKey = (e) => {
      if (e.key === 'Escape') close.current();
      if (e.key !== 'Tab') return;
      const f = focusables(), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    addEventListener('keydown', onKey);
    return () => {
      removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('locked');
      before?.focus?.();
    };
  }, [open]);
  return ref;
}

export function useScrolled(px) {
  const [on, set] = useState(false);
  useEffect(() => {
    const f = () => set(scrollY > px);
    f();
    addEventListener('scroll', f, { passive: true });
    return () => removeEventListener('scroll', f);
  }, [px]);
  return on;
}
