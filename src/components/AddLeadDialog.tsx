import { useState, type FormEvent } from 'react';
import { SALESPEOPLE } from '../data/team';
import { createLead, createNote } from '../lib/leads';
import type { Lead, TeamMember } from '../types';
import { Modal } from './Modal';

interface Props {
  user: TeamMember;
  onAdd: (lead: Lead) => void;
  onClose: () => void;
}

/** Manual lead entry, e.g. after a phone call. */
export function AddLeadDialog({ user, onAdd, onClose }: Props) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [nextContact, setNextContact] = useState('');
  const [note, setNote] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const now = new Date();
    onAdd(
      createLead(
        {
          name,
          phone,
          email,
          source: 'telefon',
          assigneeId: user.role === 'handlowiec' ? user.id : assigneeId || null,
          nextContact: nextContact || null,
          notes: note.trim() ? [createNote(user.name, note, now)] : [],
        },
        now,
      ),
    );
  };

  return (
    <Modal title="Dodaj lead (telefon)" onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label>
          Imię i nazwisko *
          <input value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
        </label>
        <label>
          Telefon
          <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </label>
        <label>
          E-mail
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        {user.role === 'szef' ? (
          <label>
            Handlowiec
            <select value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)}>
              <option value="">bez przypisania</option>
              {SALESPEOPLE.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <p className="muted">Lead zostanie przypisany do Ciebie ({user.name}).</p>
        )}
        <label>
          Data następnego kontaktu
          <input type="date" value={nextContact} onChange={(e) => setNextContact(e.target.value)} />
        </label>
        <label>
          Notatka
          <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
        </label>
        <div className="form-actions">
          <button type="button" className="btn" onClick={onClose}>
            Anuluj
          </button>
          <button type="submit" className="btn btn-primary" disabled={!name.trim()}>
            Dodaj lead
          </button>
        </div>
      </form>
    </Modal>
  );
}
