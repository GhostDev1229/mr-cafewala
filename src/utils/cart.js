export const MAX_QTY = 20;
const clampQty = (q) => Math.max(0, Math.min(MAX_QTY, Math.round(q)));

/** Cart state is { [itemId]: quantity }. */
export function cartReducer(state, action) {
  const next = { ...state };
  if (action.type === 'add') next[action.id] = clampQty((next[action.id] || 0) + (action.qty ?? 1));
  if (action.type === 'set') next[action.id] = clampQty(action.qty);
  if (action.type === 'remove') delete next[action.id];
  if (action.type === 'clear') return {};
  if (next[action.id] === 0) delete next[action.id];
  return next;
}

/** Drops unknown ids and junk quantities from stored data. */
export function sanitize(stored, byId) {
  if (!stored || typeof stored !== 'object') return {};
  return Object.fromEntries(Object.entries(stored).filter(([id, q]) => Object.hasOwn(byId, id) && Number.isFinite(q) && q >= 1).map(([id, q]) => [id, clampQty(q)]));
}

export const lines = (cart, byId) => Object.entries(cart).map(([id, qty]) => ({ ...byId[id], qty, total: byId[id].price * qty }));
export const subtotal = (cart, byId) => lines(cart, byId).reduce((s, l) => s + l.total, 0);
export const count = (cart) => Object.values(cart).reduce((s, q) => s + q, 0);
