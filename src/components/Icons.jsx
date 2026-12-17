/** Hand-drawn 24px line icons. */
const make = (d) => ({ size = 20, ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}><path d={d} /></svg>
);
export const Bag = make('M5 8h14l-1 12H6L5 8zM9 8V6a3 3 0 0 1 6 0v2');
export const Menu = make('M4 8h16M4 16h16');
export const Close = make('M6 6l12 12M18 6L6 18');
export const Plus = make('M12 5v14M5 12h14');
export const Minus = make('M5 12h14');
export const Trash = make('M4 7h16M10 7V4h4v3M6 7l1 13h10l1-13');
export const Search = make('M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l4 4');
export const Arrow = make('M5 12h14M13 6l6 6-6 6');
export const Up = make('M12 19V5M6 11l6-6 6 6');
export const SoundOn = make('M4 9h4l5-4v14l-5-4H4zM17 9a4 4 0 0 1 0 6M19.5 6.5a8 8 0 0 1 0 11');
export const SoundOff = make('M4 9h4l5-4v14l-5-4H4zM17 9.5l5 5M22 9.5l-5 5');
export const Pin = make('M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z');
export const Phone = make('M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A15 15 0 0 1 4 5a1 1 0 0 1 1-1z');
export const Mail = make('M4 6h16v12H4zM4 7l8 6 8-6');
export const Clock = make('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2');
