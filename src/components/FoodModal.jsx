import { useEffect, useState } from 'react';
import { byId } from '../data/menu.js';
import { useDialog } from '../hooks/index.js';
import { rupees } from '../utils/storage.js';
import { MAX_QTY } from '../utils/cart.js';
import FoodImage from './FoodImage.jsx';
import { Diet } from './FoodCard.jsx';
import { Close, Minus, Plus } from './Icons.jsx';

export function Stepper({ value, onChange, min = 1, label }) {
  return (
    <div className="stepper" role="group" aria-label={`Quantity of ${label}`}>
      <button onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Decrease quantity"><Minus size={16} /></button>
      <output aria-live="polite">{value}</output>
      <button onClick={() => onChange(value + 1)} disabled={value >= MAX_QTY} aria-label="Increase quantity"><Plus size={16} /></button>
    </div>
  );
}

export default function FoodModal({ id, onClose, onAdd }) {
  const item = id ? byId[id] : null;
  const [qty, setQty] = useState(1);
  const ref = useDialog(!!item, onClose);
  useEffect(() => setQty(1), [id]);
  if (!item) return null;
  return (
    <div className="overlay overlay--center" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" ref={ref} role="dialog" aria-modal="true" aria-label={item.name} data-native-scroll>
        <button className="icon-btn modal-close" onClick={onClose} aria-label="Close details"><Close /></button>
        <FoodImage name={item.image} alt={item.name} sizes="(max-width:700px) 92vw, 460px" eager />
        <div className="modal-body">
          <p className="eyebrow">{item.category}</p>
          <h3><Diet veg={item.veg} />{item.name}</h3>
          <p>{item.details}</p>
          <p className="fine">Ingredient and allergen notes are sample text. Confirm them before publishing.</p>
          <div className="row">
            <Stepper value={qty} onChange={setQty} label={item.name} />
            <button className="btn btn--gold" onClick={() => { onAdd(item.id, qty); onClose(); }}>Add to Cart · {rupees(item.price * qty)}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
