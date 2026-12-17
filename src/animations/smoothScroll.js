/** Inertial wheel scrolling for mouse users. Touch and keyboard scrolling stay native. */
export function createSmoothScroll() {
  if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  let target = scrollY, current = scrollY, raf = 0;
  const step = () => {
    current += (target - current) * 0.14;
    if (Math.abs(target - current) < 0.6) { current = target; raf = 0; } else raf = requestAnimationFrame(step);
    scrollTo({ top: current, behavior: 'instant' });
  };
  const onWheel = (e) => {
    if (e.ctrlKey || e.defaultPrevented || document.documentElement.classList.contains('locked') || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (e.target.closest?.('[data-native-scroll]')) return;
    e.preventDefault();
    if (!raf) { target = current = scrollY; }
    const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1;
    target = Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, target + e.deltaY * unit));
    if (!raf) raf = requestAnimationFrame(step);
  };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  addEventListener('wheel', onWheel, { passive: false });
  addEventListener('pointerdown', stop);
  addEventListener('keydown', stop);
  return () => { stop(); removeEventListener('wheel', onWheel); removeEventListener('pointerdown', stop); removeEventListener('keydown', stop); };
}
