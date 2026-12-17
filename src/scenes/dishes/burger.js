import { blob, disc, ellipsoid, lathe, roundBox, surface } from '../engine/geometry.js';
import { noise, rng, hex, lerp3, smooth } from '../engine/math.js';
import { mat, part } from './kit.js';

export default function burger({ variant } = {}) {
  const paneer = variant === 'paneer';
  const crust = (dark, light, y0, y1) => (d, p) => {
    const t = smooth(y0, y1, p[1]) + (noise(p[0] * 4, p[1] * 4, p[2] * 4) - 0.5) * 0.5;
    return lerp3(hex(light), hex(dark), Math.max(0, Math.min(1, t)));
  };
  const top = blob((d) => {
    const r = 1.08;
    const y = d[1] > 0 ? Math.pow(d[1], 0.82) * 0.66 : d[1] * 0.09;
    const s = d[1] > 0 ? 1 : 1 - Math.pow(-d[1], 4) * 0.12;
    const flat = Math.pow(Math.max(0, 1 - d[1] * d[1]), -0.08);
    return [d[0] * r * s * Math.min(flat, 1.1), y, d[2] * r * s * Math.min(flat, 1.1)];
  }, crust('#a85a18', '#e4ac58', 0.05, 0.6), 64, 44);
  const bunMat = mat('#ffffff', { rough: 0.38, bump: 0.012, freq: 9 });
  const bottom = lathe([[0.001, 0, '#c8812f'], [0.8, 0, '#c8812f'], [1, 0.04, '#c07526'], [1.06, 0.14, '#cf8c38'], [1.03, 0.25, '#e0a752'], [0.94, 0.3, '#f1cf8c'], [0.001, 0.31, '#f6dba0']], 72);

  const seedGeo = ellipsoid(0.038, 0.014, 0.023, 0, 1, null, 10);
  const seedMat = mat('#f3dfae', { rough: 0.4 });

  const lettuce = disc(1.2, 0.035, {
    seg: 110, rings: 36,
    edge: (a) => 1 + 0.07 * Math.sin(a * 9) + 0.04 * Math.sin(a * 23),
    lift: (x, z, rim, a) => Math.sin(a * 13) * 0.085 * rim * rim + (noise(x * 3, z * 3, 1) - 0.5) * 0.14,
    color: (u, v) => { const k = 0.7 + 0.6 * Math.pow(1 - Math.abs(v - 0.5) * 2, 0.5); return [k, k * 1.05, k * 0.8]; },
  });
  const tomato = disc(0.5, 0.13, {
    color: (u, v) => {
      const k = v > 0.5 ? (1 - v) * 2 : v * 2;
      const seedCell = k > 0.25 && k < 0.66 && Math.sin(u * Math.PI * 12) > 0.1;
      return hex(k > 0.9 ? '#a50f08' : seedCell ? '#f2803f' : '#d62a17');
    },
  });
  const cheese = surface((u, v) => {
    const x = (u - 0.5) * 1.95, z = (0.5 - v) * 1.95, r = Math.hypot(x, z);
    const droop = -Math.pow(Math.max(0, r - 0.86), 1.25) * 0.62;
    return [x, droop + noise(x * 2, z * 2, 5) * 0.025, z];
  }, 44, 44);
  const patty = paneer
    ? roundBox(0.98, 0.17, 0.98, 0.35, 0.08, (d, p) => lerp3(hex('#f6d88f'), hex('#a8561a'), smooth(0.45, 0.72, noise(p[0] * 4, p[1] * 9, p[2] * 4))), 56)
    : blob((d) => {
        const k = 1 + (noise(d[0] * 5, d[1] * 5, d[2] * 5) - 0.5) * 0.14 + (noise(d[0] * 13, d[1] * 13, d[2] * 13) - 0.5) * 0.07;
        const c = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(d[1]), 3)), 0.33);
        const xz = Math.hypot(d[0], d[2]) || 1;
        return [(d[0] / xz) * c * 1.07 * k, d[1] * 0.2 * k, (d[2] / xz) * c * 1.07 * k];
      }, (d, p) => { const n = noise(p[0] * 9, p[1] * 9, p[2] * 9); return lerp3(hex('#3a1606'), hex('#8c4314'), smooth(0.35, 0.75, n)); }, 80, 40);
  const sauce = disc(0.98, 0.07, {
    edge: (a) => 1 + 0.12 * Math.sin(a * 5) + 0.07 * Math.sin(a * 11 + 1),
    lift: (x, z) => (noise(x * 4, z * 4, 2) - 0.5) * 0.05,
  });
  const onion = lathe([[0.62, 0], [0.68, 0.025], [0.62, 0.05], [0.56, 0.025], [0.62, 0]], 48);

  const layer = (geo, m, y, toY, o = {}) => part(geo, m, { pos: [0, y, 0], to: [o.x || 0, toY, 0], toRot: o.tilt || [0, 0, 0], float: 0.035, ...o });
  const parts = [
    layer(bottom, bunMat, -0.72, -1.6, { label: 'Toasted brioche', spin: 0.1 }),
    layer(sauce, mat(paneer ? '#c8431a' : '#e89a4a', { rough: 0.13, bump: 0.02 }), -0.37, -1.07, { label: paneer ? 'Makhani sauce' : 'Smoked sauce', tilt: [0.04, 0.8, -0.05] }),
    layer(patty, mat('#ffffff', { rough: 0.55, bump: paneer ? 0.04 : 0.11, freq: 11 }), -0.2, -0.56, { label: paneer ? 'Seared paneer' : 'Smashed patty', tilt: [0, -0.5, 0.04] }),
    layer(cheese, mat('#f5a81c', { rough: 0.27, trans: 0.15 }), 0.025, 0.02, { label: 'Molten cheddar', tilt: [-0.05, 0.75, 0.05] }),
    layer(tomato, mat('#ffffff', { rough: 0.2, trans: 0.25 }), 0.1, 0.55, { x: 0, pos: [-0.3, 0.1, 0.15], to: [-0.45, 0.55, 0.15], label: 'Vine tomato', tilt: [0.12, 0, 0.1] }),
    layer(tomato, mat('#ffffff', { rough: 0.2, trans: 0.25 }), 0.11, 0.55, { pos: [0.38, 0.11, -0.2], to: [0.55, 0.68, -0.2], tilt: [-0.1, 1, -0.08] }),
    layer(onion, mat('#c979ae', { rough: 0.3, trans: 0.4 }), 0.14, 0.95, { label: 'Red onion', tilt: [0.1, 0, -0.12] }),
    layer(lettuce, mat('#6ba81f', { rough: 0.48, trans: 0.45, color2: '#a6cf4a', mix: 0.8, freq: 5, bump: 0.05 }), 0.23, 1.22, { label: 'Crisp lettuce', tilt: [0.06, -0.6, 0.06] }),
    layer(top, bunMat, 0.34, 1.82, { label: 'Sesame crown', tilt: [0.16, 0, -0.1] }),
  ];
  // sesame seeds ride on the crown's surface
  const r = rng(5);
  for (let i = 0; i < 95; i++) {
    const a = r(0, Math.PI * 2), h = r(0.34, 0.99), c = Math.sqrt(1 - h * h);
    const local = [Math.cos(a) * c * 1.085, Math.pow(h, 0.82) * 0.668, Math.sin(a) * c * 1.085];
    parts.push(part(seedGeo, seedMat, { child: { of: parts.length - 1 - i, local }, rot: [Math.sin(a) * (1 - h) * 1.3, r(0, 6), -Math.cos(a) * (1 - h) * 1.3] }));
  }
  return { parts, floor: -1.72, lift: -0.08, fit: 0.24, sparks: { color: hex('#ffae42'), count: 50 } };
}
