import { signature } from '../data/menu.js';
import FoodCard from './FoodCard.jsx';

export default function Signature(props) {
  return (
    <section id="signature" className="section">
      <header className="section-head" data-reveal>
        <p className="eyebrow">Signature menu</p>
        <h2>Seven plates we’re <em>known by.</em></h2>
        <p>Sample prices in rupees. Images are renders of the site’s own 3D models.</p>
      </header>
      <div className="grid grid--signature">{signature.map((i) => <FoodCard key={i.id} item={i} {...props} />)}</div>
    </section>
  );
}
