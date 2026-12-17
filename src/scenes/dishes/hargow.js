import { blob, disc, ellipsoid, lathe, torus, tube } from '../engine/geometry.js';
import { noise, hex } from '../engine/math.js';
import { mat, part, scatter } from './kit.js';

export default function hargow({ variant } = {}) {
  const momo = variant === 'momo';
  const bamboo = mat('#c58f4c', { rough: 0.6, color2: '#96612a', mix: 1, freq: 7, bump: 0.025 });
  const wrap = momo ? mat('#f1dfc0', { rough: 0.42, trans: 0.2, bump: 0.015, freq: 7 }) : mat('#d9cbbb', { rough: 0.12, alpha: 0.58, trans: 0.3, bump: 0.008, freq: 5 });

  const dumpling = blob((d) => {
    const a = Math.atan2(d[2], d[0]);
    const up = Math.max(0, d[1]);
    const front = Math.max(0, d[2] * 0.6 + d[1]);
    const pleat = 1 + 0.085 * Math.pow(Math.abs(Math.sin(a * 8 + d[1] * 2)), 0.6) * front * (1 - Math.pow(up, 6));
    const ridge = Math.exp(-d[2] * d[2] * 45) * Math.pow(up, 2) * 0.14;
    const y = d[1] > 0 ? d[1] * 0.4 + ridge : d[1] * 0.14;
    return [d[0] * 0.52 * pleat, y, d[2] * 0.4 * pleat];
  }, null, 96, 44);

  const shrimp = tube(
    (t) => { const a = t * Math.PI * 1.45 - 0.4; return [Math.cos(a) * 0.19, Math.sin(t * 9) * 0.008, Math.sin(a) * 0.15]; },
    (t) => 0.1 * (1 - t * 0.5), 40, 12,
    (u, v) => (Math.sin(v * 34) > 0.45 ? hex('#ffc2a4') : hex('#e85f3d'))
  );
  const shrimpMat = momo ? mat('#e88a3a', { rough: 0.5 }) : mat('#ffffff', { rough: 0.3, trans: 0.35 });
  const mince = ellipsoid(0.25, 0.14, 0.2, 0.7, 4, (d, p) => (noise(p[0] * 14, p[1] * 14, p[2] * 14) > 0.55 ? hex(momo ? '#5c9a28' : '#f5b59a') : hex(momo ? '#c7a86a' : '#e98a70')));

  const parts = [];
  // steamer basket
  const wall = lathe([[1.6, -0.7], [1.66, -0.68], [1.66, -0.22], [1.62, -0.19], [1.53, -0.2], [1.52, -0.66], [1.6, -0.7]], 88);
  parts.push(part(wall, bamboo, { label: 'Bamboo steamer', to: [0, -0.6, 0] }));
  for (const y of [-0.63, -0.27]) parts.push(part(torus(1.665, 0.035, 96), bamboo, { pos: [0, y, 0], to: [0, y - 0.6, 0] }));
  const slat = tube((t) => [(t - 0.5) * 2, 0, 0], 0.075, 16, 8, null, 0.35);
  for (let i = -8; i <= 8; i++) {
    const z = i * 0.175, len = Math.sqrt(Math.max(0.05, 1.54 * 1.54 - z * z));
    parts.push(part(slat, bamboo, { pos: [0, -0.56, z], scale: [len, 1, 1], to: [0, -1.16, z] }));
  }
  parts.push(part(disc(1.25, 0.012, { edge: (a) => 1 + 0.03 * Math.sin(a * 17) }), mat('#8f7f55', { rough: 0.85, bump: 0.05, freq: 10 }), { pos: [0, -0.51, 0], to: [0, -1.1, 0] }));

  const seats = [[-0.7, -0.5, 0.5], [0.72, -0.45, -0.55], [-0.2, -0.88, 2.4], [0.72, 0.62, -2.5]];
  seats.forEach(([x, z, ry], i) => {
    parts.push(part(dumpling, wrap, { pos: [x, -0.34, z], to: [x * 1.35, -0.45 + (i % 2) * 0.2, z * 1.2], rot: [0, ry, 0], toRot: [0.12, ry + 0.5, -0.1] }));
    parts.push(part(shrimp, shrimpMat, { pos: [x, -0.33, z], to: [x * 1.35, -0.45 + (i % 2) * 0.2, z * 1.2], rot: [0, ry, 0], toRot: [0.12, ry + 0.5, -0.1], scale: [1.15, 1.15, 1.15] }));
  });
  // hero dumpling opens: wrapper lifts, filling hovers, base stays
  parts.push(
    part(dumpling, wrap, { pos: [-0.05, -0.28, 0.42], to: [-0.05, 1.45, 0.5], rot: [0, 0.15, 0], toRot: [-0.45, 0.6, 0.12], scale: [1.18, 1.18, 1.18], label: momo ? 'Hand-pleated wrapper' : 'Crystal wrapper', float: 0.07 }),
    part(shrimp, shrimpMat, { pos: [-0.05, -0.25, 0.42], to: [-0.05, 0.62, 0.55], rot: [0, 0.4, 0], toRot: [0.7, 2, 0.2], scale: [1.4, 1.4, 1.4], label: momo ? 'Charred carrot' : 'Whole prawn', spin: 0.3 }),
    part(mince, mat('#ffffff', { rough: 0.4, bump: 0.08, freq: 12 }), { pos: [-0.05, -0.33, 0.42], to: [-0.05, 0.02, 0.6], label: momo ? 'Vegetable filling' : 'Seasoned filling' })
  );
  const chive = lathe([[0.04, 0], [0.065, 0], [0.065, 0.05], [0.04, 0.05], [0.04, 0]], 18);
  const shoot = ellipsoid(0.14, 0.022, 0.035, 0.1, 3, null, 10);
  parts.push(
    ...scatter(21, 14, () => [chive, mat('#5da12b', { rough: 0.4, trans: 0.3 })], { y: [0, 1.9], from: [0, -0.2, 0.4] }).map((p, i) => ({ ...p, label: i === 3 ? 'Garlic chive' : undefined })),
    ...scatter(22, 10, () => [shoot, mat('#e9d9a0', { rough: 0.45, trans: 0.3 })], { y: [0.1, 1.6], from: [0, -0.2, 0.4], phase: 0.4 }).map((p, i) => ({ ...p, label: i === 6 ? 'Bamboo shoot' : undefined }))
  );
  return { parts, floor: -1.35, lift: 0.05, fit: 0.05, steam: { origin: [0, -0.2, 0], spread: 1.2, height: 2.5, count: 90 }, sparks: { color: hex('#ffd9a0'), count: 30 } };
}
