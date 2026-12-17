import { createRenderer } from './engine/renderer.js';
import { builders } from './dishes/index.js';
import { pose } from './dishes/kit.js';
import { compose, multiply, perspective, lookAt, project, hex, lerp, lerp3, rng, clamp, smooth } from './engine/math.js';
import { scenes } from '../data/scenes.js';
import { explode, travel, labelOpacity, heroAmount } from '../animations/timeline.js';

/**
 * Owns the canvas, the single animation loop and every GPU resource.
 * React talks to it through setStory(); it never re-renders React per frame.
 */
export function createStage(canvas, { labels = [], reduced = false, still = null, onFail } = {}) {
  const coarse = matchMedia('(max-width: 820px), (pointer: coarse)').matches;
  let renderer = null;
  try {
    renderer = createRenderer(canvas, { quality: coarse ? 'low' : 'high' });
  } catch (err) {
    console.warn('3D disabled:', err.message);
  }
  if (!renderer) { onFail?.(); return null; }

  const cache = new Map();
  const getDish = (i) => {
    if (!cache.has(i)) cache.set(i, builders[scenes[i].dish](still?.variant ? { variant: still.variant } : {}));
    return cache.get(i);
  };
  const lights = scenes.map((s) => ({ key: hex(s.key).map((v) => v * 1.7), rim: hex(s.rim).map((v) => v * 1.5), fill: hex(s.fill).map((v) => v * 1.5), keyDir: s.keyDir, glow: hex(s.glow) }));

  const dust = (() => { const r = rng(99); return Array.from({ length: coarse ? 45 : 110 }, () => [r(-6, 6), r(-3, 4), r(-4, 2.5), r(0.012, 0.05), r(0, 6.28)]); })();

  let story = still ? still.index : -0.75, target = story;
  let raf = 0, running = false, visible = true, dead = false;
  let dpr = Math.min(devicePixelRatio || 1, coarse ? 1.35 : 1.75), scale = 1, slow = 0, last = 0, time = still ? 1.4 : 0;
  const pointer = [0, 0], eased = [0, 0];
  let size = [1, 1];

  function measure() {
    const rect = canvas.getBoundingClientRect();
    size = [rect.width || 1, rect.height || 1];
    renderer.resize(Math.round(size[0] * dpr * scale), Math.round(size[1] * dpr * scale));
  }

  function frame(now = 0) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    // adaptive resolution: drop render scale if the device cannot keep up
    if (!still && last && now - last > 34) slow++; else slow = Math.max(0, slow - 1);
    if (slow > 40 && scale > 0.55) { scale -= 0.15; slow = 0; measure(); }
    last = now;
    if (!still && !reduced) time += dt;
    story = reduced || still ? target : story + (target - story) * Math.min(1, dt * 9);
    eased[0] += (pointer[0] - eased[0]) * 0.05;
    eased[1] += (pointer[1] - eased[1]) * 0.05;

    const [w, h] = size, aspect = w / h, portrait = aspect < 0.95;
    const i0 = clamp(Math.floor(story), 0, scenes.length - 1), i1 = Math.min(i0 + 1, scenes.length - 1);
    const mix = smooth(0.32, 0.68, story - i0);
    const hero = still ? 0 : heroAmount(story);

    // camera
    const camAt = (i) => {
      const t = smooth(-0.45, 0.45, story - i), [a, b] = scenes[i].cam;
      return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
    };
    let [yaw, pitch, dist] = lerp3(camAt(i0), camAt(i1), mix);
    if (reduced) { yaw *= 0.25; pitch = 0.34; }
    yaw += eased[0] * 0.12; pitch += eased[1] * 0.06;
    const exploded = explode(story - Math.round(story));
    const fit = still ? 0 : getDish(clamp(Math.round(story), 0, scenes.length - 1)).fit || 0;
    if (portrait) dist *= Math.max(1.12, 0.86 / aspect) * (1 + exploded * (0.04 + fit * 0.5));
    else dist *= (1 + exploded * fit) * Math.max(1, 1.45 / aspect);
    if (still) { dist = still.dist || 7.4; pitch = still.pitch ?? 0.42; yaw = still.yaw ?? -0.25; }
    const centreY = still ? -0.05 : 0.15;
    const eye = [Math.sin(yaw) * Math.cos(pitch) * dist, centreY + Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist];
    const ox = still ? 0 : portrait ? 0 : lerp(0.36, 0.42, hero);
    const oy = still ? 0 : portrait ? lerp(0.26, 0.42, hero) : -0.02;
    const fov = 0.54;
    const vp = multiply(perspective(fov, aspect, 0.1, 60, ox, oy), lookAt(eye, [0, centreY, 0]));

    const items = [], shadows = [], particles = [];
    const tags = [];
    for (let i = 0; i < scenes.length; i++) {
      const d = story - i;
      if (still ? i !== still.index : Math.abs(d) > 0.67 && !(i === 0 && story < 0)) continue;
      const dish = getDish(i);
      const out = still ? 0 : travel(Math.max(d, i === 0 ? 0 : -9));
      const e = still ? still.explode || 0 : explode(d);
      const fade = 1 - smooth(0.45, 1, Math.abs(out));
      if (fade <= 0.001) continue;
      const k = (1 - Math.abs(out) * 0.4) * (still ? 1 : lerp(1, portrait ? 0.82 : 1.04, i === 0 ? hero : 0));
      const rootPos = [-out * (portrait ? 3.4 : 6.2), (dish.lift || 0) - out * 0.6, -Math.abs(out) * 2];
      const spin = (still ? 0 : d * 0.7 - out * 2.2) + (reduced || still ? 0 : Math.sin(time * 0.3) * 0.08);
      const root = compose(rootPos, [0, spin, 0], [k, k, k]);
      const world = [];
      dish.parts.forEach((p, n) => {
        let tr;
        if (p.child) {
          // rides on another part (e.g. sesame seeds on the bun)
          const parent = world[n - 1 - (n - 1 - p.child.of)] || world[p.child.of];
          world[n] = multiply(parent, compose(p.child.local, p.rot, p.scale));
        } else {
          tr = pose(p, e, time, n);
          if (p.swirl) { const g = smooth(p.swirl - 0.55, p.swirl + 0.25, e); tr.scale = [g, g, g]; tr.rot = [0, (1 - e) * 2.5 + time * 0.35 * e, 0]; }
          if (p.pour) { const g = smooth(0.0, 0.7, e); tr.scale = [1 + (1 - g) * 0.15, lerp(1.25, 1.62, g), 1]; tr.rot = [0, time * 2.2, 0]; }
          world[n] = multiply(root, compose(tr.pos, tr.rot, tr.scale));
        }
        const m = world[n];
        if (Math.hypot(m[0], m[1], m[2]) < 0.004) return;
        items.push({ geo: p.geo, mat: p.mat, model: m, light: lights[i], fade });
        if (p.label && !still) tags.push({ name: p.label, at: [m[12], m[13], m[14]], o: labelOpacity(d) * (p.hidden ? smooth(0.3, 0.8, e) : 1) });
      });
      shadows.push({ pos: [rootPos[0], (dish.floor + (dish.lift || 0)) * k - out * 0.6, rootPos[2]], size: 5.2 * k, alpha: 0.75 * fade });

      const s = dish.steam;
      if (s) {
        const count = Math.round(s.count * (coarse ? 0.5 : 1));
        for (let j = 0; j < count; j++) {
          const phase = (j / count + time * 0.09) % 1, seed = Math.sin(j * 91.7) * 43758.5453, u = seed - Math.floor(seed);
          const a = j * 2.4, rad = s.spread * Math.sqrt(u) * (1 + phase * 0.6);
          particles.push({
            p: [rootPos[0] + s.origin[0] + Math.cos(a) * rad + Math.sin(phase * 5 + j) * 0.16, rootPos[1] + s.origin[1] + phase * s.height, s.origin[2] + Math.sin(a) * rad * 0.6],
            size: 0.34 + phase * 0.62, color: [0.75, 0.68, 0.6], a: Math.sin(phase * Math.PI) * 0.022 * fade,
          });
        }
      }
      const sp = dish.sparks;
      if (sp && !still) {
        const count = Math.round(sp.count * (coarse ? 0.4 : 1));
        for (let j = 0; j < count; j++) {
          const a = j * 2.399 + time * (0.05 + (j % 5) * 0.012), R = 1.3 + ((j * 0.618) % 1) * 2;
          particles.push({
            sharp: true,
            p: [rootPos[0] + Math.cos(a) * R, -1 + ((j * 0.3819 + time * 0.03) % 1) * 3.6, Math.sin(a) * R * 0.7],
            size: 0.012 + (j % 4) * 0.006, color: sp.color.map((v) => v * 2), a: (0.25 + e * 0.6) * fade,
          });
        }
      }
    }
    const glow = lerp3(lights[i0].glow, lights[i1].glow, mix);
    if (!still)
      for (const [x, y, z, s, ph] of dust)
        particles.push({ sharp: true, p: [x + Math.sin(time * 0.12 + ph) * 0.4, ((y + time * 0.08 + ph + 3) % 7) - 3, z], size: s * 0.55, color: [1, 0.7, 0.35], a: 0.16 + 0.1 * Math.sin(time + ph) });

    renderer.render({ vp, eye, items, shadows, particles, glow, center: [0.5 + ox / 2, 0.5 + oy / 2], time, grain: still ? 0.012 : 0.028 });
    placeLabels(tags, vp, w, h, portrait);
  }

  function placeLabels(tags, vp, w, h, portrait) {
    const max = portrait ? 4 : 7;
    const used = [];
    let n = 0;
    for (const tag of tags) {
      if (n >= Math.min(max, labels.length) || tag.o < 0.02) continue;
      const [sx, sy, sw] = project(vp, tag.at);
      let x = sx * w, y = sy * h;
      const minX = portrait ? 8 : w * 0.4;
      if (sw <= 0 || x < minX || x > w - 8 || y < 80 || y > h * (portrait ? 0.62 : 0.93)) continue;
      // flip = box sits left of its dot. Phones point inwards; desktop points outwards unless the edge is close.
      const flip = portrait ? x > w / 2 : x < w * 0.7 || x > w - 210;
      const boxX = flip ? x - 70 : x + 70;
      if (used.some(([ux, uy]) => Math.abs(ux - boxX) < 130 && Math.abs(uy - y) < 30)) continue;
      used.push([boxX, y]);
      const el = labels[n++];
      if (el.dataset.name !== tag.name) { el.dataset.name = tag.name; el.lastChild.textContent = tag.name; }
      el.classList.toggle('flip', flip);
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      el.style.opacity = tag.o.toFixed(2);
    }
    for (; n < labels.length; n++) labels[n].style.opacity = 0;
  }

  const loop = (now) => { if (!running) return; frame(now); raf = requestAnimationFrame(loop); };
  function sync() {
    const want = !dead && !still && visible && !document.hidden;
    if (want && !running) { running = true; last = 0; raf = requestAnimationFrame(loop); }
    else if (!want && running) { running = false; cancelAnimationFrame(raf); }
  }

  const ro = new ResizeObserver(() => { measure(); if (!running) frame(last); });
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; sync(); });
  const onPointer = (ev) => { pointer[0] = (ev.clientX / innerWidth - 0.5) * 2; pointer[1] = (ev.clientY / innerHeight - 0.5) * 2; };
  const onLost = (ev) => { ev.preventDefault(); dead = true; sync(); onFail?.(); };
  ro.observe(canvas);
  io.observe(canvas);
  document.addEventListener('visibilitychange', sync);
  if (!coarse && !reduced) addEventListener('pointermove', onPointer, { passive: true });
  canvas.addEventListener('webglcontextlost', onLost);
  measure();
  if (still) frame(0); else sync();

  return {
    setStory(v) { target = v; },
    dispose() {
      dead = true;
      sync();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
      removeEventListener('pointermove', onPointer);
      canvas.removeEventListener('webglcontextlost', onLost);
      renderer.dispose();
      cache.clear();
    },
  };
}
