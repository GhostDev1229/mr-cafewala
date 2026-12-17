import { disc, lathe, roundBox, surface, tube } from '../engine/geometry.js';
import { rng, hex } from '../engine/math.js';
import { bowlProfile, chilli, mat, part, pea, scatter } from './kit.js';

export default function noodles({ variant } = {}) {
  const hot = variant === 'schezwan';
  const noodleMat = mat(hot ? '#e0661c' : '#e9ad3c', { rough: 0.22, trans: 0.25, color2: hot ? '#a82a0c' : '#c87818', mix: 1, freq: 3 });
  const bowl = mat('#1a1413', { rough: 0.16 });
  const gold = mat('#c99a45', { metal: 1, rough: 0.25 });
  const parts = [
    part(lathe(bowlProfile(1.5, 0.95, 0.09), 80), bowl, { pos: [0, -1.05, 0], to: [0, -1.55, 0], label: 'Stone bowl' }),
    part(lathe([[1.5, 0], [1.525, 0.035], [1.49, 0.07], [1.45, 0.05]], 80), gold, { pos: [0, -0.12, 0], to: [0, -0.62, 0] }),
    part(disc(1.36, 0.1), mat(hot ? '#2a0802' : '#1f0e03', { rough: 0.1 }), { pos: [0, -0.34, 0], to: [0, -0.84, 0], float: 0 }),
  ];
  const r = rng(17);
  // nest of noodles resting in the bowl, then unfurling into a rising vortex
  for (let i = 0; i < 62; i++) {
    const a0 = r(0, 6.3), turns = r(2.6, 5.2), R = r(0.3, 1.02), y = r(-0.14, 0.16), w = r(2, 5);
    const nest = (t) => {
      const a = a0 + t * turns, rr = R + Math.sin(t * w * 3 + i) * 0.16;
      return [Math.cos(a) * rr, y + Math.sin(t * w * 4) * 0.07 + (1 - rr) * 0.22, Math.sin(a) * rr];
    };
    parts.push(part(tube(nest, 0.028, 74, 6), noodleMat, { pos: [0, -0.2 + (i % 5) * 0.02, 0], to: [0, -0.55, 0], scale: [1, 1, 1], toRot: [0, 0.8, 0], float: 0 }));
  }
  for (let i = 0; i < 24; i++) {
    const a0 = (i / 24) * 6.28, y0 = r(-0.4, 0.2), len = r(1.3, 2.5), R = r(0.3, 0.9);
    const swirl = (t) => {
      const a = a0 + t * r.turn, rr = R + t * 0.55 + Math.sin(t * 11 + i) * 0.07;
      return [Math.cos(a) * rr, y0 + t * len + Math.sin(t * 15 + i) * 0.06, Math.sin(a) * rr * 0.8];
    };
    r.turn = 4.4;
    parts.push(part(tube(swirl, 0.03, 70, 6), noodleMat, { pos: [0, -0.5, 0], to: [0, -0.3, 0], scale: [1, 1, 1], hidden: true, swirl: 0.55 + (i % 3) * 0.12, float: 0.06, label: i === 5 ? 'Wok-tossed noodles' : undefined }));
  }
  const carrot = roundBox(0.34, 0.035, 0.035, 0.25, 0, null, 14);
  const strip = (h) => surface((u, v) => [(u - 0.5) * 0.55, Math.sin(u * Math.PI) * 0.16 + (v - 0.5) * 0.02, (v - 0.5) * h], 20, 4);
  const pepper = strip(0.14);
  const ring = lathe([[0.075, 0], [0.11, 0], [0.11, 0.07], [0.075, 0.07], [0.075, 0]], 24);
  const veg = [
    [() => [carrot, mat('#e8620c', { rough: 0.35 })], 'Julienned carrot', 11],
    [() => [pepper, mat('#c41a0d', { rough: 0.18 })], 'Red capsicum', 7],
    [() => [pepper, mat('#4f8f12', { rough: 0.2 })], 'Green capsicum', 7],
    [() => [ring, mat('#8cc044', { rough: 0.35, trans: 0.4 })], 'Spring onion', 13],
    [chilli, 'Red chilli', 4],
    [pea, undefined, 7],
  ];
  veg.forEach(([make, label, n], k) => {
    parts.push(...scatter(50 + k, n, make, { radius: [0.9, 2.3], y: [-0.2, 2.1], from: [0, -0.3, 0], phase: k * 0.9 }).map((p, i) => ({ ...p, label: i === 1 ? label : undefined })));
    for (let i = 0; i < 4; i++) {
      const a = r(0, 6.3), R = r(0.1, 0.95);
      parts.push(part(...make(), { pos: [Math.cos(a) * R, -0.02 + r(0, 0.16), Math.sin(a) * R], to: [Math.cos(a) * R * 1.3, -0.3, Math.sin(a) * R * 1.3], rot: [r(-0.4, 0.4), r(0, 6), r(-0.4, 0.4)], float: 0.03 }));
    }
  });
  const stick = tube((t) => [0, t * 2.9, 0], (t) => 0.028 + t * 0.022, 24, 8);
  const wood = mat('#3a160c', { rough: 0.2 });
  parts.push(
    part(stick, wood, { pos: [0.55, -0.35, 0.3], to: [1.35, 0.05, 0.6], rot: [0.15, 0, -0.72], toRot: [0.3, 0, -0.55] }),
    part(stick, wood, { pos: [0.75, -0.35, 0.05], to: [1.65, 0, 0.25], rot: [-0.05, 0, -0.66], toRot: [0, 0, -0.45] })
  );
  return { parts, floor: -1.75, lift: -0.1, fit: 0.1, steam: { origin: [0, 0, 0], spread: 1, height: 2.2, count: 55 }, sparks: { color: hex('#ff7a1a'), count: 70 } };
}
