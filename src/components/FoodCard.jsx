import FoodImage from './FoodImage.jsx';
import { rupees } from '../utils/storage.js';
import { Plus } from './Icons.jsx';

export const Diet = ({ veg }) => <span className={`diet ${veg ? 'diet--veg' : 'diet--non'}`} role="img" aria-label={veg ? 'Vegetarian' : 'Non-vegetarian'} title={veg ? 'Vegetarian' : 'Non-vegetarian'} />;

export default function FoodCard({ item, onAdd, onOpen }) {
  return (
    <article className="card" data-reveal>
      <button className="card-media" onClick={() => onOpen(item.id)} aria-label={`Details for ${item.name}`}><FoodImage name={item.image} alt={item.name} /></button>
      <div className="card-body">
        <h3><Diet veg={item.veg} /><button onClick={() => onOpen(item.id)}>{item.name}</button></h3>
        <p>{item.description}</p>
        <div className="card-foot">
          <strong>{rupees(item.price)}</strong>
          <button className="btn btn--ghost btn--small" onClick={() => onAdd(item.id)} aria-label={`Add ${item.name} to cart`}><Plus size={16} /> Add to Cart</button>
        </div>
      </div>
    </article>
  );
}
