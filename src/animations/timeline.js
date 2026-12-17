/** Pure functions of scroll position: the same input always gives the same frame, so reverse scroll is exact. */
import { clamp, lerp, smooth } from '../scenes/engine/math.js';

/** Scroll progress (0..1) -> story position. -0.75 is the hero, 0..6 are dish centres. */
export const START = -0.75;
export const END = 6.4;
export const toStory = (progress) => lerp(START, END, clamp(progress));
export const toProgress = (story) => clamp((story - START) / (END - START));

/** Ingredient separation for a dish at local offset d. */
export const explode = (d) => smooth(-0.3, -0.02, d) * (1 - smooth(0.2, 0.36, d));
/** Sideways travel: zero while the dish holds centre stage, ±1 once it has left. */
export const travel = (d) => Math.sign(d) * smooth(0.32, 0.68, Math.abs(d));
export const labelOpacity = (d) => smooth(-0.14, -0.02, d) * (1 - smooth(0.16, 0.26, d));
export const copyOpacity = (d) => smooth(-0.5, -0.3, d) * (1 - smooth(0.3, 0.46, d));
export const heroAmount = (s) => 1 - smooth(-0.6, -0.25, s);
