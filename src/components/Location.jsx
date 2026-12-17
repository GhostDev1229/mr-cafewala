import { site } from '../data/site.js';
import { Clock, Phone, Pin } from './Icons.jsx';

export default function Location() {
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(site.mapQuery)}`;
  return (
    <section id="locations" className="section location">
      <div data-reveal>
        <p className="eyebrow">Locations</p>
        <h2>Pull up a <em>chair.</em></h2>
        <p className="fine">Sample details. Edit them in <code>src/data/site.js</code>.</p>
        <div className="info"><Pin /><address>{site.address.map((l) => <span key={l}>{l}</span>)}</address></div>
        <div className="info"><Phone /><a href={`tel:${site.phone.replace(/\s/g, '')}`}>{site.phone}</a></div>
        <div className="info"><Clock /><table><tbody>{site.hours.map(([d, h]) => <tr key={d}><th scope="row">{d}</th><td>{h}</td></tr>)}</tbody></table></div>
        <a className="btn btn--gold" href={directions} target="_blank" rel="noreferrer">Get Directions</a>
      </div>
      <div className="map" data-reveal>
        {site.mapEmbedUrl ? (
          <iframe title="Map to MR. CAFEWALA" src={site.mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        ) : (
          <div className="map-placeholder">
            <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M-10 220 L130 170 L220 190 L410 90 M60 -10 L120 120 L130 170 L190 310 M-10 80 L120 120 L300 40 L360 -10 M220 190 L290 310" /></svg>
            <Pin size={44} />
            <p>Google Maps placeholder<br /><small>Add your embed URL to <code>mapEmbedUrl</code>.</small></p>
          </div>
        )}
      </div>
    </section>
  );
}
