import { useState, type Dispatch, type FormEvent } from 'react';
import { createLead, createNote } from '../lib/leads';
import type { Action } from '../lib/store';

interface Props {
  dispatch: Dispatch<Action>;
}

const FORM_NOTE_AUTHOR = 'Formularz na stronie';

/** Example client website with the public lead form. Leads arrive unassigned; the manager assigns them. */
export function ClientSitePage({ dispatch }: Props) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const canSend = name.trim() !== '' && (phone.trim() !== '' || email.trim() !== '');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!canSend) return;
    const now = new Date();
    const notes = message.trim() ? [createNote(FORM_NOTE_AUTHOR, message, now)] : [];
    dispatch({
      type: 'add_lead',
      lead: createLead({ name, phone, email, source: 'formularz', assigneeId: null, notes }, now),
      actorId: null,
      now,
    });
    setName('');
    setPhone('');
    setEmail('');
    setMessage('');
    setSent(true);
  };

  return (
    <div className="site">
      <p className="site-demo-bar">
        Przykładowa strona klienta (demo, dane fikcyjne). <a href="#/">Wróć do aplikacji CRM</a>
      </p>
      <header className="site-hero">
        <p className="site-brand">Energo-Doradca</p>
        <h1>Doradztwo energetyczne dla domu i firmy</h1>
        <p>Pompy ciepła, fotowoltaika i audyt energetyczny. Zostaw dane, a nasz doradca oddzwoni.</p>
      </header>
      <ul className="site-services">
        <li><h2>Pompy ciepła</h2><p>Dobór i wycena instalacji.</p></li>
        <li><h2>Fotowoltaika</h2><p>Analiza zużycia i propozycja mocy.</p></li>
        <li><h2>Audyt energetyczny</h2><p>Ocena budynku i możliwych oszczędności.</p></li>
      </ul>

      <section className="site-form" aria-labelledby="contact-title">
        <h2 id="contact-title">Zamów bezpłatny kontakt</h2>
        {sent ? (
          <div className="sent" role="status">
            <p><strong>Dziękujemy, wiadomość wysłana.</strong> Doradca skontaktuje się z Tobą wkrótce.</p>
            <p className="muted">Demo: lead trafił do CRM jako nieprzypisany (widzi go szef). <a href="#/">Zobacz w aplikacji</a></p>
            <button type="button" className="btn" onClick={() => setSent(false)}>Wyślij kolejne zgłoszenie</button>
          </div>
        ) : (
          <form className="form" onSubmit={submit}>
            <label>
              Imię i nazwisko *
              <input value={name} onChange={(e) => setName(e.target.value)} required />
            </label>
            <label>
              Telefon
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </label>
            <label>
              E-mail
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            <label>
              Wiadomość
              <textarea rows={3} value={message} onChange={(e) => setMessage(e.target.value)} />
            </label>
            <p className="muted">Podaj telefon lub e-mail.</p>
            <button type="submit" className="btn btn-primary" disabled={!canSend}>Wyślij</button>
          </form>
        )}
      </section>
    </div>
  );
}
