import test from 'node:test';
import assert from 'node:assert/strict';
import { cartReducer, sanitize, subtotal, count, MAX_QTY } from '../src/utils/cart.js';
import { filterMenu } from '../src/utils/filter.js';
import { validateContact, validateCheckout, isEmail } from '../src/utils/validate.js';
import { menu, byId, signature, CATEGORIES } from '../src/data/menu.js';
import { toStory, toProgress, explode, travel } from '../src/animations/timeline.js';

test('cart adds, updates, removes and totals', () => {
  let c = cartReducer({}, { type: 'add', id: 'samosa' });
  c = cartReducer(c, { type: 'add', id: 'samosa', qty: 2 });
  c = cartReducer(c, { type: 'add', id: 'masala-chai' });
  assert.equal(subtotal(c, byId), 3 * 119 + 89);
  assert.equal(count(c), 4);
  c = cartReducer(c, { type: 'set', id: 'samosa', qty: 0 });
  assert.deepEqual(c, { 'masala-chai': 1 });
  assert.deepEqual(cartReducer(c, { type: 'remove', id: 'masala-chai' }), {});
  assert.equal(cartReducer(c, { type: 'add', id: 'masala-chai', qty: 999 })['masala-chai'], MAX_QTY);
});

test('stored cart data is sanitised', () => {
  assert.deepEqual(sanitize({ samosa: 2, ghost: 4, pancakes: -1, burger: 'x', toString: 3 }, byId), { samosa: 2 });
  assert.deepEqual(sanitize(null, byId), {});
});

test('menu data is complete', () => {
  assert.equal(signature.length, 7);
  assert.equal(new Set(menu.map((m) => m.id)).size, menu.length);
  menu.forEach((m) => assert.ok(m.price > 0 && CATEGORIES.includes(m.category) && m.image));
});

test('search, filters and sorting', () => {
  assert.ok(filterMenu(menu, { query: 'PANEER' }).every((i) => /paneer/i.test(i.name + i.details)));
  assert.ok(filterMenu(menu, { diet: 'veg' }).every((i) => i.veg));
  assert.ok(filterMenu(menu, { category: 'Desserts' }).every((i) => i.category === 'Desserts'));
  const prices = filterMenu(menu, { sort: 'low' }).map((i) => i.price);
  assert.deepEqual(prices, [...prices].sort((a, b) => a - b));
  assert.equal(filterMenu(menu, { query: 'zzz' }).length, 0);
});

test('form validation', () => {
  assert.equal(Object.keys(validateContact({ name: '', email: 'a@b', phone: '12', message: 'hi' })).length, 4);
  assert.deepEqual(validateContact({ name: 'Asha', email: 'asha@example.com', phone: '', message: 'A table for six, please.' }), {});
  assert.ok(validateCheckout({ name: 'Asha', phone: '9000000000', mode: 'delivery', address: '' }).address);
  assert.ok(!isEmail('a b@c.com'));
});

test('scroll timeline is pure and reversible', () => {
  for (let s = -0.75; s <= 6.4; s += 0.13) assert.ok(Math.abs(toStory(toProgress(s)) - s) < 1e-9);
  assert.equal(explode(-0.5), 0);
  assert.equal(explode(0.1), 1);
  assert.equal(explode(0.5), 0);
  assert.equal(travel(0.2), 0);
  assert.equal(travel(-0.8), -1);
});
