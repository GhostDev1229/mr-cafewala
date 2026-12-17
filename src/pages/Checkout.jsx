import { useState } from 'react';
import { byId } from '../data/menu.js';
import { lines, subtotal } from '../utils/cart.js';
import { rupees } from '../utils/storage.js';
import { validateCheckout } from '../utils/validate.js';
import { createOrder } from '../utils/integrations.js';
import Field from '../components/Field.jsx';
import { Logo } from '../components/Navbar.jsx';

export default function Checkout({ cart, dispatch }) {
  const [form, setForm] = useState({ name: '', phone: '', mode: 'pickup', address: '' });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState('idle');
  const rows = lines(cart, byId);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    const found = validateCheckout(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    setState('busy');
    await createOrder({ ...form, items: cart });
    setState('done');
  };
  return (
    <main className="checkout section">
      <Logo />
      <h1>Checkout</h1>
      <p className="notice"><strong>Demo checkout.</strong> No payment is taken and no order is placed. Connect a payment provider and backend in <code>src/utils/integrations.js</code>.</p>
      {state === 'done' ? (
        <div role="status"><h2>Details look good</h2><p>This is where payment would start. Nothing was sent or charged, and your cart is unchanged.</p><a className="btn btn--gold" href="#menu">Back to the menu</a> <button className="btn btn--ghost" onClick={() => { dispatch({ type: 'clear' }); location.hash = '#menu'; }}>Clear cart</button></div>
      ) : !rows.length ? (
        <div><p>Your cart is empty.</p><a className="btn btn--gold" href="#menu">Browse the menu</a></div>
      ) : (
        <div className="checkout-grid">
          <form onSubmit={submit} noValidate>
            <Field label="Name" value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" />
            <Field label="Phone" value={form.phone} onChange={set('phone')} error={errors.phone} type="tel" autoComplete="tel" />
            <Field label="Order type" as="select" value={form.mode} onChange={set('mode')}><option value="pickup">Pick up</option><option value="delivery">Delivery</option></Field>
            {form.mode === 'delivery' && <Field label="Delivery address" as="textarea" rows="3" value={form.address} onChange={set('address')} error={errors.address} />}
            <button className="btn btn--gold btn--block" disabled={state === 'busy'}>{state === 'busy' ? 'Checking…' : 'Continue to payment (demo)'}</button>
            <a className="text-link" href="#menu">Back to the menu</a>
          </form>
          <aside className="summary">
            <h2>Your order</h2>
            <ul>{rows.map((l) => <li key={l.id}><span>{l.qty} × {l.name}</span><span>{rupees(l.total)}</span></li>)}</ul>
            <p className="total"><span>Subtotal</span><strong>{rupees(subtotal(cart, byId))}</strong></p>
          </aside>
        </div>
      )}
    </main>
  );
}
