import { ellipsoid, lathe, roundBox, tube, surface } from '../engine/geometry.js';
import { noise, hex, lerp3, smooth } from '../engine/math.js';
import { bowlProfile, chilli, herb, mat, part, pea, scatter } from './kit.js';

// four corners of the pastry parcel: a three-sided base and a leaning apex
const V = [[-0.98, -0.5, 0.56], [0.98, -0.5, 0.56], [0, -0.5, -0.9], [0.06, 0.92, 0.06]];
const FACES = [[0, 1, 3], [1, 2, 3], [2, 0, 3], [0, 2, 1]];

/** One puffed, blistered triangular face with a rounded rim; four of them close into a samosa. */
function face([a, b, c]) {
  const A = V[a], B = V[b], C = V[c];
  const centre = [0, 1, 2].map((i) => (V[0][i] + V[1][i] + V[2][i] + V[3][i]) / 4);
  const mid = [0, 1, 2].map((i) => (A[i] + B[i] + C[i]) / 3);
  const out = mid.map((v, i) => v - centre[i]);
  const len = Math.hypot(...out);
  const n = out.map((v) => v / len);
  const point = (u, v) => {
    const s = u, t = v * (1 - u);
    const w = [1 - s - t, s, t];
    const p = [0, 1, 2].map((i) => A[i] * w[0] + B[i] * w[1] + C[i] * w[2]);
    const puff = Math.pow(Math.max(0, 27 * w[0] * w[1] * w[2]), 0.45) * 0.2;
    const blister = (noise(p[0] * 7, p[1] * 7, p[2] * 7) - 0.5) * 0.075 + (noise(p[0] * 17, p[1] * 17, p[2] * 17) - 0.5) * 0.025;
    const inner = Math.min(w[0], w[1], w[2]);
    return p.map((x, i) => x + n[i] * (puff + blister * Math.min(1, inner * 9)));
  };
  const geo = surface(point, 44, 44, (u, v, p) => {
    const k = noise(p[0] * 5, p[1] * 5, p[2] * 5) * 0.65 + noise(p[0] * 14, p[1] * 14, p[2] * 14) * 0.35;
    return lerp3(hex('#eeb04a'), hex('#a3520f'), smooth(0.36, 0.72, k));
  });
  return { geo, n };
}

export default function samosa() {
  const crust = mat('#ffffff', { rough: 0.4, bump: 0.07, freq: 13 });
  const slate = mat('#1d1b1a', { rough: 0.45, bump: 0.05, freq: 5 });
  const parts = [part(lathe([[0.001, -0.95], [1.9, -0.95], [2.02, -0.89], [1.96, -0.83], [0.001, -0.83]], 80), slate, { to: [0, -0.5, 0] })];

  const faces = FACES.map(face);
  const bead = ellipsoid(0.055, 0.045, 0.05, 0.3, 3, null, 10);
  const place = (at, ry, s, lead) => {
    faces.forEach((f, i) => {
      const k = lead && i !== 3 ? 1.05 : 0;
      const to = lead ? [at[0] + f.n[0] * k, at[1] + (i === 3 ? 0.02 : f.n[1] * k + 0.4), at[2] + f.n[2] * k * 0.7] : [at[0] * 1.55, at[1] - 0.25, at[2] - 0.5];
      parts.push(part(f.geo, crust, { pos: at, to, rot: [0, ry, 0], toRot: [0, ry + (lead ? 0 : 0.5), 0], scale: [s, s, s], float: 0.025, label: lead && i === 0 ? 'Flaky pastry' : undefined }));
    });
    // crimped seam
    for (const [a, b] of [[0, 3], [1, 3]]) {
      const seam = tube((t) => [0, 1, 2].map((i) => V[a][i] + (V[b][i] - V[a][i]) * t + (i === 1 ? Math.abs(Math.sin(t * 26)) * 0.022 : 0)), (t) => 0.045 + 0.018 * Math.sin(t * 26), 60, 8);
      parts.push(part(seam, mat('#c87c24', { rough: 0.45, bump: 0.06, freq: 12 }), { pos: at, to: lead ? [at[0] + (a ? 1 : -1) * 1.25, at[1] + 0.5, at[2] + 0.2] : [at[0] * 1.55, at[1] - 0.25, at[2] - 0.5], rot: [0, ry, 0], toRot: [0, ry + (lead ? 0 : 0.5), 0], scale: [s, s, s], float: 0.025, vanish: true }));
    }
  };
  place([-0.2, -0.3, 0.35], 0.18, 1.08, true);
  place([-1.05, -0.42, -0.65], 1.3, 0.82);
  place([1.12, -0.42, -0.55], -0.9, 0.82);

  // filling, revealed as the pastry opens
  const potato = roundBox(0.17, 0.14, 0.15, 0.55, 0.35, null, 18);
  const potatoMat = mat('#efb52c', { rough: 0.6, bump: 0.06, freq: 12, color2: '#c98212', mix: 1 });
  [[0, 0, 0], [0.4, 0.05, 0.15], [-0.4, -0.02, 0.1], [0.1, 0.34, -0.05], [-0.15, -0.05, 0.4], [0.22, -0.08, -0.35], [-0.22, 0.25, -0.2]].forEach((o, i) =>
    parts.push(part(potato, potatoMat, { pos: [-0.2 + o[0] * 0.7, -0.32 + o[1] * 0.5, 0.35 + o[2] * 0.5], to: [-0.2 + o[0] * 1.5, 0.22 + o[1] * 1.8, 0.45 + o[2]], rot: [i, i * 2, 0], toRot: [i + 0.6, i * 2 + 0.8, 0.3], label: i === 2 ? 'Spiced potato' : undefined, scale: [0.95, 0.95, 0.95] })));
  parts.push(
    ...scatter(31, 13, pea, { radius: [0.6, 1.5], y: [0, 1.5], from: [-0.2, -0.3, 0.35] }).map((p, i) => ({ ...p, label: i === 0 ? 'Green peas' : undefined })),
    ...scatter(32, 9, herb, { radius: [1.3, 2.1], y: [0.3, 2], from: [-0.2, -0.3, 0.35] }).map((p, i) => ({ ...p, label: i === 3 ? 'Coriander' : undefined })),
    ...scatter(33, 26, () => [bead, mat('#8a4a18', { rough: 0.5 })], { radius: [0.8, 2.2], y: [-0.1, 2.1], from: [-0.2, -0.3, 0.35], phase: 0.3 }).map((p, i) => ({ ...p, scale: [0.6, 0.6, 0.6], label: i === 8 ? 'Toasted spices' : undefined })),
    ...scatter(34, 3, chilli, { radius: [1.5, 1.9], y: [0.2, 1.4], from: [0, -0.3, 0], phase: 1 })
  );
  // mint chutney
  parts.push(
    part(lathe(bowlProfile(0.42, 0.3, 0.05), 40), mat('#e9dfc9', { rough: 0.22 }), { pos: [1.2, -0.83, 0.75], to: [1.75, -1.05, 0.9], label: 'Mint chutney' }),
    part(ellipsoid(0.35, 0.05, 0.35, 0.15, 5, null, 24), mat('#4f7d16', { rough: 0.18, color2: '#7da52a', mix: 1, bump: 0.04 }), { pos: [1.2, -0.6, 0.75], to: [1.75, -0.82, 0.9] })
  );
  return { parts, floor: -1.5, lift: 0.02, fit: 0.08, steam: { origin: [-0.2, 0.3, 0.3], spread: 0.6, height: 1.6, count: 30 }, sparks: { color: hex('#ffb12e'), count: 55 } };
}
