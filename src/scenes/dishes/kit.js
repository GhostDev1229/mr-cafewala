/** Shared helpers for describing a dish as a set of parts with an assembled and an exploded pose. */
import { hex, lerp, lerp3, rng, smooth } from '../engine/math.js';
import { leaf, ellipsoid, tube } from '../engine/geometry.js';

export const mat = (color, extra = {}) => ({ ...extra, color: hex(color), color2: extra.color2 ? hex(extra.color2) : undefined });

export function part(geo, material, o = {}) {
  return { geo, mat: material, pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1], ...o };
}

/** Pose a part for explode amount e (0..1). `hidden` parts grow in only while exploded. */
export function pose(p, e, t, i) {
  const k = smooth(0, 1, e);
  const pos = p.to ? lerp3(p.pos, p.to, k) : [...p.pos];
  const rot = p.toRot ? lerp3(p.rot, p.toRot, k) : [...p.rot];
  const float = (p.float ?? 0.05) * (p.hidden ? 1 : k);
  pos[1] += Math.sin(t * 0.9 + i * 1.7) * float;
  rot[1] += t * (p.spin || 0) * k;
  let s = p.scale;
  if (p.hidden) { const g = smooth(0.02, 0.6, e); s = [s[0] * g, s[1] * g, s[2] * g]; }
  if (p.vanish) { const g = 1 - smooth(0, 0.35, e); s = [s[0] * g, s[1] * g, s[2] * g]; }
  return { pos, rot, scale: s };
}

/** Parts scattered on a ring that appear as the dish opens up. */
export function scatter(seed, count, make, { radius = [1.4, 2.1], y = [-0.2, 1.7], from = [0, 0.3, 0], phase = 0 } = {}) {
  const r = rng(seed);
  return Array.from({ length: count }, (_, i) => {
    const a = phase + (i / count) * Math.PI * 2 + r(-0.25, 0.25), R = r(...radius);
    const to = [Math.cos(a) * R, r(...y), Math.sin(a) * R * 0.6];
    const rot = [r(-1, 1), r(0, 6), r(-1, 1)];
    return part(...make(i, r), { pos: from, to, rot, toRot: [rot[0] + r(-1, 1), rot[1] + 2, rot[2] + r(-1, 1)], spin: r(-0.3, 0.3), hidden: true });
  });
}

const coriander = leaf(0.34, 0.14);
export const herbMat = mat('#4d8a22', { rough: 0.55, trans: 0.35, color2: '#2f6414', mix: 1, freq: 9 });
export const herb = () => [coriander, herbMat];
const peaGeo = ellipsoid(0.1, 0.1, 0.1, 0.06, 3, null, 18);
export const pea = () => [peaGeo, mat('#6fa82c', { rough: 0.35 })];
const chilliGeo = tube((t) => [(t - 0.5) * 0.55, Math.sin(t * 3) * 0.07, 0], (t) => 0.055 * (1 - t * 0.75), 24, 10);
export const chilli = () => [chilliGeo, mat('#b3150c', { rough: 0.25 })];

/** Ceramic / metal bowl with a visible inner wall. */
export const bowlProfile = (R, h, t = 0.07) => [
  [0.001, 0], [R * 0.5, 0], [R * 0.55, 0.06], [R * 0.82, h * 0.35], [R * 0.97, h * 0.72], [R, h],
  [R - t * 0.4, h + t * 0.5], [R - t, h], [R * 0.93 - t, h * 0.7], [R * 0.78 - t, h * 0.36], [R * 0.45, 0.13], [0.001, 0.12],
];

export const grow = (a, b) => (e) => lerp(a, b, smooth(0, 1, e));
