import { blob, disc, ellipsoid, lathe, surface, torus, tube } from '../engine/geometry.js';
import { noise, rng, hex } from '../engine/math.js';
import { mat, part, scatter } from './kit.js';

export default function chai({ variant } = {}) {
  const coffee = variant === 'coffee';
  const clay = coffee ? mat('#c9ccd1', { metal: 1, rough: 0.24 }) : mat('#97502f', { rough: 0.78, color2: '#783a22', mix: 0.55, freq: 7, bump: 0.035 });
  const brass = mat('#c99a45', { metal: 1, rough: 0.28, bump: 0.008, freq: 14 });
  const liquid = coffee ? '#5a2f16' : '#b9713a';
  const tea = mat(liquid, { rough: 0.12, color2: coffee ? '#c59060' : '#e2b184', swirl: 0.75 });
  const drop = mat(liquid, { rough: 0.06, trans: 0.7 });

  const cup = lathe(
    [[0.001, -0.62], [0.5, -0.62], [0.56, -0.56], [0.66, -0.2], [0.74, 0.2], [0.82, 0.58], [0.87, 0.68], [0.83, 0.73], [0.77, 0.68], [0.73, 0.5], [0.66, 0.1], [0.5, -0.45], [0.001, -0.47]],
    72,
    (a, v) => [1 + (noise(a * 3, v * 9, 1) - 0.5) * 0.012, 0]
  );
  const saucer = lathe([[0.001, -0.8], [0.8, -0.8], [1.25, -0.72], [1.42, -0.6], [1.38, -0.57], [1.2, -0.66], [0.8, -0.71], [0.001, -0.71]], 72);

  const parts = [
    part(saucer, brass, { label: coffee ? 'Steel davara' : 'Brass saucer', to: [0, -0.35, 0] }),
    part(cup, clay, { label: coffee ? 'Steel tumbler' : 'Clay kulhad' }),
    part(torus(0.6, 0.014), brass, { pos: [0, -0.4, 0], scale: [0.99, 1, 0.99] }),
    part(torus(0.82, 0.02), brass, { pos: [0, 0.6, 0], scale: [1.015, 1, 1.015] }),
    part(disc(0.79, 0.02, { lift: (x, z) => noise(x * 6, z * 6, 3) * 0.018 }), tea, { pos: [0, 0.56, 0], to: [0, 0.62, 0], float: 0 }),
  ];

  // splash: a thin ragged crown, a few fine ribbons and a shower of droplets
  const r = rng(11);
  const crown = surface((u, v) => {
    const a = -u * Math.PI * 2;
    const spike = 0.3 + 0.7 * Math.pow(Math.abs(Math.sin(a * 4.5 + Math.sin(a * 3))), 3);
    const R = 0.36 + Math.pow(v, 1.6) * 0.42 * (0.6 + spike * 0.6);
    return [Math.cos(a) * R, v * (0.16 + spike * 0.55) * (0.8 + 0.3 * Math.sin(a * 2 + 1)), Math.sin(a) * R];
  }, 144, 14);
  parts.push(part(crown, { ...drop, alpha: 0.82 }, { pos: [0, 0.54, 0], hidden: true, float: 0 }));
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + r(-0.3, 0.3), out = r(0.45, 1), up = r(0.8, 1.45);
    const path = (t) => [Math.cos(a) * (0.3 + out * t * t), t * up * (1.55 - t * 0.7), Math.sin(a) * (0.3 + out * t * t)];
    parts.push(part(tube(path, (t) => 0.05 * Math.pow(1 - t, 1.3) + 0.007 + 0.03 * Math.pow(t, 8), 30, 8), drop, { pos: [0, 0.54, 0], hidden: true, float: 0 }));
  }
  const bead = ellipsoid(1, 1.25, 1, 0, 1, null, 14);
  for (let i = 0; i < 34; i++) {
    const a = r(0, 6.3), R = r(0.3, 1.45);
    parts.push(part(bead, drop, { pos: [0, 0.6, 0], to: [Math.cos(a) * R, r(0.8, 2.25) - R * 0.25, Math.sin(a) * R], hidden: true, scale: Array(3).fill(r(0.016, 0.06)), float: 0.04 }));
  }

  // whole spices
  const pod = blob((d) => {
    const ridge = 1 + 0.09 * Math.cos(Math.atan2(d[2], d[0]) * 6);
    const tip = Math.pow(Math.abs(d[1]), 6) * 0.1;
    return [d[0] * 0.12 * ridge, d[1] * 0.24 + Math.sign(d[1]) * tip, d[2] * 0.12 * ridge];
  });
  const cardamom = mat('#8a9a4a', { rough: 0.7, bump: 0.02, freq: 18, color2: '#b4b56a', mix: 1 });

  const quill = surface((u, v) => {
    const a = u * Math.PI * 3.4, R = 0.13 - u * 0.065;
    return [Math.cos(a) * R, (v - 0.5) * 0.85, Math.sin(a) * R];
  }, 64, 10);
  const cinnamon = mat('#8b4a22', { rough: 0.75, color2: '#5e2c12', mix: 1, freq: 11, bump: 0.04 });

  const petal = blob((d) => {
    const x = d[0] * 0.17 + 0.17, taper = 1 - Math.pow(Math.max(0, d[0]), 3) * 0.75;
    return [x, d[1] * 0.055 * taper + x * x * 0.35, d[2] * 0.075 * taper];
  }, null, 20, 14);
  const anise = mat('#6b3418', { rough: 0.55, bump: 0.03, freq: 20 });
  const seed = ellipsoid(0.04, 0.025, 0.028, 0, 1, null, 10);
  const star = (at, to, label) => {
    const out = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      out.push(part(petal, anise, { pos: at, to, rot: [0.2, a, 0], toRot: [1.2, a + 0.6, 0.2], hidden: true, float: 0.04, label: i === 0 ? label : undefined }));
    }
    out.push(part(seed, mat('#c9853c', { rough: 0.2 }), { pos: at, to, hidden: true, scale: [1.4, 2.2, 1.4], float: 0.04 }));
    return out;
  };

  const cloveHead = tube((t) => [0, t * 0.34, 0], (t) => 0.022 + 0.03 * Math.pow(t, 3), 20, 8);
  const cloveBud = ellipsoid(0.065, 0.055, 0.065, 0.3, 5, null, 14);
  const cloveMat = mat('#4a2313', { rough: 0.65, bump: 0.05, freq: 22 });
  const ginger = blob((d) => {
    const k = 0.17 * (1 + 0.55 * (noise(d[0] * 2.2 + 4, d[1] * 2.2, d[2] * 2.2) - 0.3));
    return [d[0] * k * 1.9, d[1] * k * 0.8, d[2] * k];
  });

  if (!coffee) {
    parts.push(
      part(ginger, mat('#d6a860', { rough: 0.8, color2: '#a87638', mix: 1, freq: 8, bump: 0.03 }), { pos: [0, 0.4, 0], to: [-1.55, 0.85, 0.2], toRot: [0.5, 1, 0.6], hidden: true, label: 'Fresh ginger' }),
      part(quill, cinnamon, { pos: [0, 0.4, 0], to: [1.55, 0.25, 0.3], toRot: [0.3, 0.4, 1.05], hidden: true, label: 'Cinnamon', spin: 0.2 }),
      ...star([0, 0.4, 0], [1.25, 1.65, -0.2], 'Star anise')
    );
    [[-1.2, 1.7, 0], [-1.5, -0.05, 0.7], [0.55, 2.05, -0.4]].forEach((to, i) =>
      parts.push(part(pod, cardamom, { pos: [0, 0.4, 0], to, toRot: [1 + i, i, 0.7], hidden: true, spin: 0.25, label: i === 0 ? 'Cardamom' : undefined })));
    parts.push(...scatter(7, 7, () => [cloveHead, cloveMat], { radius: [1.1, 1.9], y: [-0.1, 2], phase: 0.5 }).map((p, i) => ({ ...p, label: i === 1 ? 'Cloves' : undefined })));
    const buds = scatter(7, 7, () => [cloveBud, cloveMat], { radius: [1.1, 1.9], y: [0.24, 2.34], phase: 0.5 });
    parts.push(...buds);
  } else {
    const bean = blob((d) => [d[0] * 0.15, d[1] * 0.085 * (1 - 0.7 * Math.exp(-d[2] * d[2] * 60) * (d[1] > 0 ? 1 : 0)), d[2] * 0.105], null, 28, 20);
    parts.push(...scatter(3, 16, () => [bean, mat('#3b1d0e', { rough: 0.3 })], { y: [-0.1, 2] }).map((p, i) => ({ ...p, label: i === 2 ? 'Roasted beans' : undefined })));
  }

  return {
    parts,
    floor: -0.82,
    fit: 0.13,
    steam: { origin: [0, 0.75, 0], spread: 0.45, height: 1.8, count: 46 },
    sparks: { color: hex(liquid), count: 40 },
  };
}
