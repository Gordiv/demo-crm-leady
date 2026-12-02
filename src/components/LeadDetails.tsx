import { useState, type FormEvent } from 'react';
import { SALESPEOPLE, memberById } from '../data/team';
import { formatDateTime } from '../lib/dates';
import { STATUSES, type Lead, type LeadStatus, type TeamMember } from '../types';
import { ContactBadge } from './ContactBadge';

interface Props {
  lead: Lead;
  user: TeamMember;
  now: Date;
  onClose: () => void;
  onStatusChange: (status: LeadStatus) => void;
  onNextContactChange: (date: string | null) => void;
  onAddNote: (text: string) => void;
  onAssign: (assigneeId: string | null) => void;
}

export function LeadDetails({ lead, user, now, onClose, onStatusChange, onNextContactChange, onAddNote, onAssign }: Props) {
  const [noteText, setNoteText] = useState('');

  const submitNote = (e: FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    onAddNote(noteText);
    setNoteText('');
  };

  return (
    <aside className="details" aria-label={`Szczegóły leada ${lead.name}`}>
      <header className="details-head">
        <div>
          <h2>{lead.name}</h2>
          <p className="muted">Źródło: {lead.source}</p>
        </div>
        <button type="button" className="icon-btn" aria-label="Zamknij szczegóły" onClick={onClose}>
          ×
        </button>
      </header>

      <dl className="facts">
        <dt>Telefon</dt>
        <dd>{lead.phone || <span className="muted">brak</span>}</dd>
        <dt>E-mail</dt>
        <dd>{lead.email || <span className="muted">brak</span>}</dd>
        <dt>Handlowiec</dt>
        <dd>
          {user.role === 'szef' ? (
            <select value={lead.assigneeId ?? ''} aria-label="Przypisany handlowiec" onChange={(e) => onAssign(e.target.value || null)}>
              <option value="">bez przypisania</option>
              {SALESPEOPLE.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          ) : (
            (memberById(lead.assigneeId)?.name ?? 'bez przypisania')
          )}
        </dd>
      </dl>

      <section>
        <h3>Status</h3>
        <div className="segmented" role="group" aria-label="Status leada">
          {STATUSES.map((s) => (
            <button
              key={s}
              type="button"
              className={`seg seg-${s}${lead.status === s ? ' active' : ''}`}
              aria-pressed={lead.status === s}
              onClick={() => onStatusChange(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </section>

      <section>
        <h3>Data następnego kontaktu</h3>
        <div className="date-row">
          <input
            type="date"
            value={lead.nextContact ?? ''}
            aria-label="Data następnego kontaktu"
            onChange={(e) => onNextContactChange(e.target.value || null)}
          />
          {lead.nextContact && (
            <button type="button" className="btn btn-ghost" onClick={() => onNextContactChange(null)}>
              Wyczyść
            </button>
          )}
        </div>
        <p className="date-status">
          <ContactBadge date={lead.nextContact} now={now} />
        </p>
      </section>

      <section>
        <h3>Notatki ({lead.notes.length})</h3>
        <ul className="notes">
          {lead.notes.length === 0 && <li className="muted">Brak notatek.</li>}
          {[...lead.notes].reverse().map((note) => (
            <li key={note.id}>
              <p className="note-meta">
                <strong>{note.authorName}</strong> · {formatDateTime(note.createdAt)}
              </p>
              <p>{note.text}</p>
            </li>
          ))}
        </ul>
        <form onSubmit={submitNote} className="note-form">
          <label htmlFor="note-text" className="sr-only">
            Nowa notatka
          </label>
          <textarea id="note-text" rows={3} placeholder="Dodaj notatkę…" value={noteText} onChange={(e) => setNoteText(e.target.value)} />
          <button type="submit" className="btn btn-primary" disabled={!noteText.trim()}>
            Dodaj notatkę
          </button>
        </form>
      </section>
    </aside>
  );
}
