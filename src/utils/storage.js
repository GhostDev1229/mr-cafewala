export const load = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
export const save = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode or full: keep working in memory */ }
};
export const rupees = (n) => `₹${n.toLocaleString('en-IN')}`;
