import FoodImage from './FoodImage.jsx';

export default function Story() {
  return (
    <section id="story" className="section story">
      <div className="story-copy" data-reveal>
        <p className="eyebrow">Our story</p>
        <h2>A chai stall’s warmth,<br /><em>a kitchen’s ambition.</em></h2>
        <p className="dropcap">MR. CAFEWALA began with a simple idea: the everyday food we love deserves the care usually saved for special occasions. A kulhad of chai, a hot samosa, a plate of noodles shared across the table.</p>
        <p>So we crush spice to order, pleat dumplings by hand and let gravy take its time. This is sample brand copy — replace it with your own story.</p>
        <dl>
          <div><dt>Whole spices</dt><dd>Crushed to order, never from a premix.</dd></div>
          <div><dt>Open hours</dt><dd>One kitchen, from breakfast chai to late dinner.</dd></div>
        </dl>
      </div>
      <div className="story-art">
        <figure className="story-a" data-reveal><FoodImage name="chai" alt="Masala chai in a clay kulhad with whole spices" sizes="(max-width:900px) 90vw, 520px" /><figcaption>The morning kulhad</figcaption></figure>
        <figure className="story-b" data-reveal><FoodImage name="samosa" alt="Golden samosas with mint chutney" /><figcaption>Fried golden</figcaption></figure>
        <figure className="story-c" data-reveal><FoodImage name="momo" alt="Vegetable momos in a bamboo steamer" /><figcaption>Straight from bamboo</figcaption></figure>
      </div>
    </section>
  );
}
