import { useState } from 'react';
import { site } from '../data/site.js';
import { isEmail } from '../utils/validate.js';
import { subscribe } from '../utils/integrations.js';
import { Logo, links } from './Navbar.jsx';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    if (!isEmail(email)) return setNote('Enter an email like you@example.com.');
    await subscribe(email);
    setEmail('');
    setNote('Demo mode: that address is valid, but it has not been subscribed.');
  };
  return (
    <footer className="footer">
      <div><Logo /><p>Slow chai, loud flavour.</p></div>
      <nav aria-label="Footer">{links.map(([t, h]) => <a key={h} href={h}>{t}</a>)}</nav>
      <div><p>{site.phone}</p><p>{site.email}</p>{site.socials.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noreferrer">{n}</a>)}</div>
      <form onSubmit={submit} noValidate>
        <label htmlFor="news">Get the newsletter</label>
        <div><input id="news" type="email" placeholder="you@example.com" value={email} onChange={(e) => { setEmail(e.target.value); setNote(''); }} /><button className="btn btn--gold btn--small">Subscribe</button></div>
        <p role="status">{note}</p>
      </form>
      <p className="copy">© {new Date().getFullYear()} {site.name}. Sample details throughout.</p>
    </footer>
  );
}
