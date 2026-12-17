import { byId } from '../data/menu.js';
import { lines, subtotal } from '../utils/cart.js';
import { rupees } from '../utils/storage.js';
import { useDialog } from '../hooks/index.js';
import FoodImage from './FoodImage.jsx';
import { Stepper } from './FoodModal.jsx';
import { Close, Trash } from './Icons.jsx';

export default function CartDrawer({ open, cart, dispatch, onClose, onCheckout }) {
  const ref = useDialog(open, onClose);
  if (!open) return null;
  const rows = lines(cart, byId);
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="drawer" ref={ref} role="dialog" aria-modal="true" aria-label="Your cart">
        <header><h2>Your cart</h2><button className="icon-btn" onClick={onClose} aria-label="Close cart"><Close /></button></header>
        {!rows.length ? (
          <div className="empty"><p>Your cart is empty. A kulhad of chai is a good place to start.</p><a className="btn btn--gold" href="#menu" onClick={() => { document.documentElement.classList.remove('locked'); onClose(); }}>Browse the menu</a></div>
        ) : (
          <>
            <ul data-native-scroll>
              {rows.map((l) => (
                <li key={l.id}>
                  <FoodImage name={l.image} alt="" sizes="80px" />
                  <div><h3>{l.name}</h3><p>{rupees(l.price)} each</p>
                    <Stepper value={l.qty} min={0} label={l.name} onChange={(qty) => dispatch({ type: 'set', id: l.id, qty })} />
                  </div>
                  <div className="line-end"><strong>{rupees(l.total)}</strong>
                    <button className="icon-btn" onClick={() => dispatch({ type: 'remove', id: l.id })} aria-label={`Remove ${l.name}`}><Trash size={18} /></button>
                  </div>
                </li>
              ))}
            </ul>
            <footer>
              <p className="total"><span>Subtotal</span><strong data-testid="subtotal">{rupees(subtotal(cart, byId))}</strong></p>
              <p className="fine">Taxes and delivery are not calculated in this demo.</p>
              <button className="btn btn--gold btn--block" onClick={onCheckout}>Go to checkout</button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
