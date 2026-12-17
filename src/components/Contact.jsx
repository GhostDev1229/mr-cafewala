import { useState } from 'react';
import { site } from '../data/site.js';
import { validateContact } from '../utils/validate.js';
import { sendContactMessage } from '../utils/integrations.js';
import Field from './Field.jsx';
import { Mail } from './Icons.jsx';

const empty = { name: '', email: '', phone: '', message: '' };

export default function Contact() {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState('idle');
  const set = (k) => (e) => { setForm({ ...form, [k]: e.target.value }); setState('idle'); };
  const submit = async (e) => {
    e.preventDefault();
    const found = validateContact(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    setState('busy');
    await sendContactMessage(form);
    setForm(empty);
    setState('done');
  };
  return (
    <section id="contact" className="section contact">
      <div data-reveal>
        <p className="eyebrow">Contact</p>
        <h2>Say <em>namaste.</em></h2>
        <p>Table for a crowd, catering, or a word about your chai.</p>
        <div className="info"><Mail /><a href={`mailto:${site.email}`}>{site.email}</a></div>
        <ul className="socials">{site.socials.map(([n, u]) => <li key={n}><a href={u} target="_blank" rel="noreferrer">{n}</a></li>)}</ul>
      </div>
      <form onSubmit={submit} noValidate data-reveal>
        <Field label="Name" name="name" value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" />
        <Field label="Email" name="email" type="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" />
        <Field label="Phone (optional)" name="phone" type="tel" value={form.phone} onChange={set('phone')} error={errors.phone} autoComplete="tel" />
        <Field label="Message" name="message" as="textarea" rows="4" value={form.message} onChange={set('message')} error={errors.message} />
        <button className="btn btn--gold" disabled={state === 'busy'}>{state === 'busy' ? 'Checking…' : 'Send message'}</button>
        <p className="form-note" role="status">{state === 'done' ? 'Your message passed validation. Demo mode: it was not sent, because no backend is connected yet.' : ''}</p>
      </form>
    </section>
  );
}
