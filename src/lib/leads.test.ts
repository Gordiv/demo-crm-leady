import { describe, expect, it } from 'vitest';
import { createSeedState } from '../data/seed';
import { BOSS_ID, SALESPEOPLE, TEAM } from '../data/team';
import { daysUntil } from './dates';
import { addNote, changeStatus, createLead, createNote, setNextContact, sortLeads, visibleLeads } from './leads';

const NOW = new Date(2026, 5, 15, 10, 0);

describe('seed data', () => {
  const { leads } = createSeedState(NOW);

  it('has about 25 leads and a team of 3 salespeople plus a manager', () => {
    expect(leads.length).toBe(25);
    expect(SALESPEOPLE.length).toBe(3);
    expect(TEAM.filter((m) => m.role === 'szef').length).toBe(1);
  });

  it('contains overdue leads', () => {
    expect(leads.some((l) => l.nextContact !== null && daysUntil(l.nextContact, NOW) < 0)).toBe(true);
  });
});

describe('visibleLeads (W6, W7)', () => {
  const { leads } = createSeedState(NOW);

  it('manager sees all leads', () => {
    expect(visibleLeads(leads, BOSS_ID)).toHaveLength(leads.length);
  });

  it('salesperson sees only own leads', () => {
    for (const seller of SALESPEOPLE) {
      const own = visibleLeads(leads, seller.id);
      expect(own.length).toBeGreaterThan(0);
      expect(own.every((l) => l.assigneeId === seller.id)).toBe(true);
    }
  });

  it('salespeople together never see unassigned leads', () => {
    const unassigned = leads.filter((l) => l.assigneeId === null);
    expect(unassigned.length).toBeGreaterThan(0);
    for (const seller of SALESPEOPLE) {
      expect(visibleLeads(leads, seller.id).some((l) => unassigned.includes(l))).toBe(false);
    }
  });

  it('unknown user sees nothing', () => {
    expect(visibleLeads(leads, 'nobody')).toEqual([]);
  });
});

describe('lead operations', () => {
  const lead = createLead({ name: ' Jan Test ', phone: '', email: '', source: 'telefon', assigneeId: 'u-anna' }, NOW, 'x');

  it('creates a new lead with status "nowy" and trimmed name', () => {
    expect(lead.status).toBe('nowy');
    expect(lead.name).toBe('Jan Test');
  });

  it('changes status to each of the four values (W3)', () => {
    for (const status of ['kontakt', 'oferta', 'umowa', 'nowy'] as const) {
      expect(changeStatus(lead, status).status).toBe(status);
    }
  });

  it('adds notes with author and date (W4)', () => {
    const updated = addNote(lead, createNote('Anna Kowalska', ' Rozmowa ', NOW, 'n1'));
    expect(updated.notes).toEqual([
      { id: 'n1', authorName: 'Anna Kowalska', text: 'Rozmowa', createdAt: NOW.toISOString() },
    ]);
  });

  it('sets and clears the next contact date (W5)', () => {
    const set = setNextContact(lead, '2026-06-20');
    expect(set.nextContact).toBe('2026-06-20');
    expect(setNextContact(set, '').nextContact).toBeNull();
  });

  it('sorts overdue first and leads without a date last', () => {
    const a = { ...lead, id: 'a', nextContact: '2026-06-20' };
    const b = { ...lead, id: 'b', nextContact: null };
    const c = { ...lead, id: 'c', nextContact: '2026-06-10' };
    expect(sortLeads([a, b, c]).map((l) => l.id)).toEqual(['c', 'a', 'b']);
  });
});
