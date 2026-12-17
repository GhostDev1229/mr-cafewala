import { offers } from '../data/site.js';
import { rupees } from '../utils/storage.js';
import FoodImage from './FoodImage.jsx';

export default function Offers() {
  return (
    <section id="offers" className="section">
      <header className="section-head" data-reveal><p className="eyebrow">Special offers</p><h2>Better <em>together.</em></h2></header>
      <div className="offers">
        {offers.map((o) => (
          <article key={o.title} className="offer" data-reveal>
            <FoodImage name={o.image} alt="" />
            <div>
              <p className="eyebrow">{o.tag}</p>
              <h3>{o.title}</h3>
              <p>{o.text}</p>
              <p className="offer-price"><strong>{rupees(o.price)}</strong> <s>{rupees(o.was)}</s></p>
            </div>
          </article>
        ))}
      </div>
      <p className="fine">Illustrative offers: change them in <code>src/data/site.js</code>. They are not applied in the cart.</p>
    </section>
  );
}
