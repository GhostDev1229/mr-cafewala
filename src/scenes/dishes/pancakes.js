import { disc, ellipsoid, lathe, roundBox, tube } from '../engine/geometry.js';
import { noise, hex, lerp3, smooth, rng } from '../engine/math.js';
import { mat, part, scatter, herb } from './kit.js';

export default function pancakes({ variant } = {}) {
  const choc = variant === 'choc';
  const cakeColor = (u, v, p) => {
    const rim = v > 0.5 ? (1 - v) * 2 : v * 2; // 0 centre -> 1 edge
    const n = noise(p[0] * 6, 1, p[2] * 6);
    const face = lerp3(hex(choc ? '#4a2010' : '#b86a1c'), hex(choc ? '#6d3418' : '#d98e32'), n);
    return lerp3(face, hex(choc ? '#8a4a24' : '#f6cf7e'), smooth(0.8, 0.95, rim));
  };
  const cakes = [0, 1, 2].map((i) => disc(1.14, 0.29, {
    color: cakeColor,
    edge: (a) => 1 + 0.025 * Math.sin(a * 3 + i * 2) + 0.015 * Math.sin(a * 7 + i),
    lift: (x, z) => (noise(x * 2 + i * 5, z * 2, 1) - 0.5) * 0.05,
  }));
  const crumb = mat('#ffffff', { rough: 0.62, bump: 0.035, freq: 15 });
  const syrup = choc ? mat('#3a1606', { rough: 0.05, trans: 0.2 }) : mat('#c96a05', { rough: 0.04, trans: 0.8, alpha: 0.88, emit: 0.06 });

  const parts = [part(lathe([[0.001, -1.02], [1.25, -1.02], [1.8, -0.86], [1.78, -0.82], [1.3, -0.93], [0.001, -0.93]], 80), mat('#e8ddc6', { rough: 0.16 }), { to: [0, -0.55, 0] })];
  const r = rng(9);
  for (let i = 0; i < 5; i++) {
    const y = -0.79 + i * 0.27, x = r(-0.07, 0.07), z = r(-0.07, 0.07);
    parts.push(part(cakes[i % 3], crumb, { pos: [x, y, z], to: [x * 6, -1.25 + i * 0.62, z * 3], rot: [0, i, 0], toRot: [Math.sin(i * 2) * 0.12, i + 0.8, Math.cos(i * 3) * 0.12], float: 0.045, label: i === 2 ? 'Buttermilk pancake' : undefined }));
  }
  const top = -0.79 + 4 * 0.27 + 0.155;
  const topEx = -1.25 + 4 * 0.62 + 0.17;
  // glaze pooled on the top cake and dripping over the edge
  parts.push(part(disc(0.93, 0.045, { edge: (a) => 1 + 0.13 * Math.sin(a * 5) + 0.08 * Math.sin(a * 9 + 2) }), syrup, { pos: [0, top, 0], to: [0, topEx, 0], float: 0.045 }));
  [0.3, 1.25, 2.1, 2.75, 4.2, 5.5].forEach((a, i) => {
    const len = 0.45 + r(0, 0.65);
    const path = (t) => {
      const rad = 0.82 + 0.37 * Math.sin(Math.min(1, t * 2.6) * Math.PI / 2);
      return [Math.cos(a) * rad, -Math.max(0, t - 0.2) * len - t * t * 0.06, Math.sin(a) * rad];
    };
    parts.push(part(tube(path, (t) => 0.052 - 0.02 * t + 0.05 * Math.exp(-Math.pow((t - 0.92) * 14, 2)), 34, 8, null), syrup, { pos: [0, top, 0], to: [0, topEx, 0], float: 0.045, label: i === 1 ? (choc ? 'Dark chocolate' : 'Golden syrup') : undefined }));
  });
  // the pour: a wavering stream that lengthens as the stack separates
  const stream = tube((t) => [Math.sin(t * 9) * 0.035 * (1 - t), t, Math.cos(t * 7) * 0.025 * (1 - t)], (t) => 0.055 + 0.05 * Math.exp(-t * 14) + 0.025 * t, 50, 10);
  parts.push(part(stream, syrup, { pos: [0, top, 0], to: [0, topEx + 0.3, 0], scale: [1, 1.35, 1], pour: true, float: 0 }));
  parts.push(part(lathe([[0.001, 0], [0.22, 0.02], [0.3, 0.3], [0.26, 0.5], [0.3, 0.6], [0.26, 0.6], [0.22, 0.5], [0.001, 0.46]], 40), mat('#d9d4cc', { metal: 1, rough: 0.18 }), { pos: [0.48, top + 1.27, 0], to: [0.5, topEx + 1.62, 0], rot: [0, 0, 1.15], toRot: [0, 0, 1.35], float: 0 }));

  parts.push(part(roundBox(0.23, 0.11, 0.23, 0.25, 0.05), mat('#ffe27a', { rough: 0.22, trans: 0.3 }), { pos: [-0.22, top + 0.1, 0.12], to: [-1.05, topEx + 0.55, 0.3], rot: [0, 0.6, 0.05], toRot: [0.5, 1.6, 0.35], label: 'Cultured butter', float: 0.07 }));
  const berry = ellipsoid(0.13, 0.12, 0.13, 0.05, 3, null, 20);
  const blue = mat('#27305f', { rough: 0.42, color2: '#57628f', mix: 0.9, freq: 14 });
  [[0.35, 0.3], [0.56, 0.06], [0.22, 0.52]].forEach(([x, z]) => parts.push(part(berry, blue, { pos: [x, top + 0.1, z], to: [x * 3, topEx + 0.5 + z, z * 2], float: 0.06 })));
  parts.push(
    ...scatter(41, 9, () => [berry, blue], { radius: [1.5, 2.2], y: [-0.7, 1.8] }).map((p, i) => ({ ...p, label: i === 5 ? 'Blueberries' : undefined })),
    ...scatter(42, 4, herb, { radius: [1.3, 1.8], y: [0, 1.6], phase: 0.8 })
  );
  return { parts, floor: -1.6, lift: -0.22, fit: 0.24, sparks: { color: hex('#ffb31a'), count: 45 } };
}
