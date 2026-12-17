/** Procedural geometry: every food model is generated here, so there are no GLB files to license or lose. */
import { noise, hex, lerp } from './math.js';

const TAU = Math.PI * 2;

/** Grid surface from fn(u, v) -> [x,y,z]. color(u, v, p) -> linear rgb multiplier. */
export function surface(fn, nu, nv, color) {
  const pos = [], col = [], idx = [];
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const u = i / nu, v = j / nv, p = fn(u, v);
      pos.push(...p);
      col.push(...(color ? color(u, v, p) : [1, 1, 1]));
    }
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
  return finish(pos, col, idx);
}

/** Computes smooth normals, welding coincident vertices so seams and poles stay invisible. */
function finish(pos, col, idx) {
  const sum = new Map(), key = (i) => `${pos[i * 3].toFixed(4)},${pos[i * 3 + 1].toFixed(4)},${pos[i * 3 + 2].toFixed(4)}`;
  const keys = Array.from({ length: pos.length / 3 }, (_, i) => key(i));
  for (let t = 0; t < idx.length; t += 3) {
    const [a, b, c] = [idx[t] * 3, idx[t + 1] * 3, idx[t + 2] * 3];
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
    const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    for (let k = 0; k < 3; k++) {
      const s = sum.get(keys[idx[t + k]]) || [0, 0, 0];
      sum.set(keys[idx[t + k]], [s[0] + n[0], s[1] + n[1], s[2] + n[2]]);
    }
  }
  const nor = [];
  keys.forEach((k) => { const n = sum.get(k) || [0, 1, 0]; const l = Math.hypot(...n) || 1; nor.push(n[0] / l, n[1] / l, n[2] / l); });
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), col: new Float32Array(col), idx: new Uint32Array(idx) };
}

/** Surface of revolution. profile: [[radius, y, '#color'?], ...] ordered bottom -> top along the outside. */
export function lathe(profile, seg = 56, wobble) {
  const n = profile.length - 1;
  return surface(
    (u, v) => {
      const k = Math.round(v * n), [r, y] = profile[k], a = -u * TAU;
      const w = wobble ? wobble(a, k / n) : [1, 0];
      return [Math.cos(a) * r * w[0], y + w[1], Math.sin(a) * r * w[0]];
    },
    seg, n,
    (u, v) => { const c = profile[Math.round(v * n)][2]; return c ? hex(c) : [1, 1, 1]; }
  );
}

/** Deformed sphere. shape(dir) -> radius scale or [x,y,z]. */
export function blob(shape, color, nu = 40, nv = 28) {
  const dir = (u, v) => { const a = -u * TAU, b = (v - 0.5) * Math.PI; return [Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)]; };
  return surface(
    (u, v) => { const d = dir(u, v), s = shape(d, u, v); return Array.isArray(s) ? s : [d[0] * s, d[1] * s, d[2] * s]; },
    nu, nv,
    color ? (u, v, p) => color(dir(u, v), p) : null
  );
}

export const ellipsoid = (rx, ry, rz, bump = 0, freq = 4, color, detail = 32) =>
  blob((d) => { const k = 1 + (noise(d[0] * freq, d[1] * freq, d[2] * freq) - 0.5) * bump; return [d[0] * rx * k, d[1] * ry * k, d[2] * rz * k]; }, color, detail, Math.round(detail * 0.7));

/** Rounded box / cube (superellipsoid). */
export const roundBox = (x, y, z, round = 0.3, bump = 0, color, detail = 32) =>
  blob((d) => {
    const s = (c) => Math.sign(c) * Math.pow(Math.abs(c), round);
    const k = 1 + (noise(d[0] * 3.3 + x * 9, d[1] * 3.3, d[2] * 3.3) - 0.5) * bump;
    const q = [s(d[0]), s(d[1]), s(d[2])];
    return [q[0] * x * k, q[1] * y * k, q[2] * z * k];
  }, color, detail, Math.round(detail * 0.75));

/** Tube along path(t) with radius(t); ends are closed by tapering. */
export function tube(path, radius, seg = 48, sides = 8, color, flat = 1) {
  const frame = (t) => {
    const a = path(Math.max(0, t - 0.01)), b = path(Math.min(1, t + 0.01));
    let d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const l = Math.hypot(...d) || 1; d = d.map((v) => v / l);
    const up = Math.abs(d[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0];
    let s = [d[1] * up[2] - d[2] * up[1], d[2] * up[0] - d[0] * up[2], d[0] * up[1] - d[1] * up[0]];
    const sl = Math.hypot(...s) || 1; s = s.map((v) => v / sl);
    return [s, [s[1] * d[2] - s[2] * d[1], s[2] * d[0] - s[0] * d[2], s[0] * d[1] - s[1] * d[0]]];
  };
  return surface(
    (u, v) => {
      const p = path(v), [s, q] = frame(v), a = u * TAU;
      const cap = Math.sin(Math.min(Math.PI / 2, Math.min(v, 1 - v) * seg * 0.5));
      const r = (typeof radius === 'function' ? radius(v) : radius) * cap;
      return [0, 1, 2].map((i) => p[i] + (s[i] * Math.cos(a) + q[i] * Math.sin(a) * flat) * r);
    },
    sides, seg, color
  );
}

export const torus = (R, r, seg = 64) => tube((t) => [Math.cos(t * TAU) * R, 0, Math.sin(t * TAU) * R], r, seg, 10);

/** Closed, slightly thick disc with per-angle edge and per-point height. */
export function disc(R, thick, { edge = () => 1, lift = () => 0, color, seg = 72, rings = 28 } = {}) {
  return surface(
    (u, v) => {
      const a = -u * TAU;
      // v: 0 bottom centre -> rim -> 1 top centre
      const top = v > 0.5, k = top ? (1 - v) * 2 : v * 2;
      const rim = Math.pow(k, 0.8), r = R * rim * edge(a);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      const h = (thick / 2) * Math.sqrt(Math.max(0, 1 - Math.pow(rim, 8)));
      return [x, (top ? h : -h) + lift(x, z, rim, a), z];
    },
    seg, rings, color
  );
}

/** A thin leaf with a centre fold and serrated edge. */
export function leaf(len = 0.3, wid = 0.16) {
  return surface((u, v) => {
    const s = u * 2 - 1, w = Math.sin(Math.PI * Math.pow(v, 0.75)) * wid * (1 + 0.25 * Math.sin(v * 26) * Math.abs(s));
    return [s * w, Math.abs(s) * wid * 0.45 + Math.sin(v * 3) * len * 0.12, (v - 0.5) * len];
  }, 12, 22, (u, v) => { const c = lerp(0.75, 1.25, v) * (Math.abs(u - 0.5) < 0.05 ? 1.5 : 1); return [c, c, c]; });
}

export const quad = (w) => surface((u, v) => [(u - 0.5) * w, 0, (0.5 - v) * w], 1, 1, (u, v) => [u, v, 0]);
