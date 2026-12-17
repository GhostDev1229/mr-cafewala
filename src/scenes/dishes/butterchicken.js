import { disc, ellipsoid, lathe, roundBox, torus, tube } from '../engine/geometry.js';
import { noise, rng, hex, lerp3, smooth } from '../engine/math.js';
import { bowlProfile, chilli, herb, mat, part, scatter } from './kit.js';

export default function butterChicken({ variant } = {}) {
  const paneer = variant === 'paneer';
  const copper = mat('#c56a3c', { metal: 1, rough: 0.3, bump: 0.03, freq: 7 });
  const brass = mat('#d1a14c', { metal: 1, rough: 0.25 });
  const gravy = mat('#a92f05', { rough: 0.16, color2: '#cf5d0e', mix: 0.5, freq: 2.6, bump: 0.045, swirl: 0.35 });
  const cream = mat('#ffe9c4', { rough: 0.2 });
  const sauceDrop = mat('#d24a08', { rough: 0.08, trans: 0.4 });
  const top = 0.08;

  const parts = [
    part(lathe(bowlProfile(1.58, 0.92, 0.1), 88), copper, { pos: [0, -0.75, 0], to: [0, -1.25, 0], label: 'Copper handi' }),
    part(torus(1.54, 0.05, 96), brass, { pos: [0, 0.2, 0], to: [0, -0.3, 0] }),
    part(disc(1.46, 0.08, { rings: 40, lift: (x, z, rim) => (noise(x * 2.4, z * 2.4, 4) - 0.5) * 0.12 * (1 - rim * rim) }), gravy, { pos: [0, top, 0], to: [0, -0.45, 0], float: 0 }),
  ];
  for (const s of [-1, 1]) parts.push(part(torus(0.24, 0.045, 32), brass, { pos: [s * 1.66, 0.04, 0], to: [s * 1.66, -0.46, 0], rot: [0, 0, s * 0.3], scale: [1, 1, 1] }));

  const spiral = tube((t) => {
    const a = t * Math.PI * 4.3, R = 0.1 + t * 0.95 + Math.sin(t * 38) * 0.035;
    return [Math.cos(a) * R, 0.012 * Math.sin(t * 20), Math.sin(a) * R];
  }, (t) => 0.035 * (1 - t * 0.6), 180, 8, null, 0.45);
  parts.push(part(spiral, cream, { pos: [0, top + 0.085, 0], to: [0, -0.36, 0], float: 0, label: 'Fresh cream' }));

  const chunkColor = (d, p) => {
    const char = smooth(0.56, 0.74, noise(p[0] * 7, p[1] * 7, p[2] * 7));
    return lerp3(hex(paneer ? '#f3b354' : '#d65212'), hex('#4a1504'), char * (paneer ? 0.6 : 0.85));
  };
  const chunks = [0, 1, 2].map((i) =>
    paneer ? roundBox(0.24, 0.2, 0.24, 0.28, 0.08, chunkColor, 28) : roundBox(0.3 + i * 0.02, 0.19, 0.23, 0.7, 0.45, chunkColor, 36));
  const meat = mat('#ffffff', { rough: 0.2, bump: paneer ? 0.02 : 0.08, freq: 10 });
  const r = rng(61);
  [[-0.7, 0.3], [0.55, 0.45], [0.05, -0.62], [0.82, -0.3], [-0.62, -0.5], [-0.02, 0.12], [-0.1, 0.85], [0.35, -0.1]].forEach(([x, z], i) => {
    const rot = [r(-0.3, 0.3), r(0, 6), r(-0.3, 0.3)];
    parts.push(part(chunks[i % 3], meat, { pos: [x, top + 0.08, z], to: [x * 1.75, 0.45 + r(0, 1.1), z * 1.3], rot, toRot: [rot[0] + 1, rot[1] + 1.4, rot[2] + 0.6], label: i === 0 ? (paneer ? 'Charred paneer' : 'Tandoori chicken') : undefined, spin: r(-0.25, 0.25) }));
  });
  parts.push(part(roundBox(0.2, 0.09, 0.2, 0.25, 0.04), mat('#ffe58a', { rough: 0.15, trans: 0.3 }), { pos: [0.25, top + 0.17, 0.4], to: [0.1, 1.85, 0.5], rot: [0, 0.5, 0], toRot: [0.5, 1.8, 0.35], label: 'White butter' }));

  // splash crown
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + r(-0.15, 0.15), h = r(0.45, 1.15), out = r(0.25, 0.75), base = r(0.75, 1.1);
    const path = (t) => [Math.cos(a) * (base + out * t), h * t * (1.6 - t * 0.8), Math.sin(a) * (base + out * t)];
    parts.push(part(tube(path, (t) => 0.085 * Math.pow(1 - t, 1.5) + 0.01 + 0.035 * Math.pow(t, 8), 30, 10), sauceDrop, { pos: [0, -0.42, 0], hidden: true, float: 0 }));
    const e = path(1);
    parts.push(part(ellipsoid(1, 1.2, 1, 0, 1, null, 12), sauceDrop, { pos: [0, 0, 0], to: [e[0] * 1.15, -0.3 + e[1] + r(0, 0.45), e[2] * 1.15], hidden: true, scale: Array(3).fill(r(0.035, 0.085)) }));
  }
  [[-0.25, -0.18], [-0.1, -0.3], [0.62, 0.05], [-0.45, 0.55]].forEach(([x, z], i) =>
    parts.push(part(...herb(), { pos: [x, top + 0.2, z], to: [x * 2.5, 1.2 + i * 0.25, z], rot: [0.2, i * 2, 0.1], toRot: [1, i * 2 + 2, 0.5] })));
  parts.push(
    ...scatter(62, 10, herb, { radius: [1.4, 2.3], y: [-0.1, 1.9] }).map((p, i) => ({ ...p, label: i === 2 ? 'Coriander' : undefined })),
    ...scatter(63, 3, chilli, { radius: [1.7, 2.1], y: [0.3, 1.5], phase: 0.7 })
  );
  return { parts, floor: -1.45, lift: -0.1, fit: 0.08, steam: { origin: [0, 0.3, 0], spread: 1.1, height: 2, count: 70 }, sparks: { color: hex('#ff6a14'), count: 60 } };
}
