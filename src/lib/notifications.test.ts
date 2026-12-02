import { describe, expect, it } from 'vitest';
import { BOSS_ID } from '../data/team';
import { createSeedState } from '../data/seed';
import { addDays } from './dates';
import { createLead } from './leads';
import { dueNotifications, notificationsFor, notifyAssigned, notifyNewLead, notifyStatusChange } from './notifications';
import { reducer } from './store';

const NOW = new Date(2026, 5, 15, 10, 0);
const lead = (over = {}) => ({
  ...createLead({ name: 'Jan Test', phone: '', email: '', source: 'formularz', assigneeId: null }, NOW, 'l1'),
  ...over,
});

describe('notifications (W8)', () => {
  it('new form lead notifies the manager', () => {
    const [n] = notifyNewLead(lead(), null, NOW);
    expect(n?.recipientId).toBe(BOSS_ID);
    expect(n?.type).toBe('new_lead');
    expect(n?.text).toContain('Jan Test');
  });

  it('does not notify the manager about leads the manager added', () => {
    expect(notifyNewLead(lead(), BOSS_ID, NOW)).toEqual([]);
  });

  it('assignment notifies the salesperson unless they assigned it themselves', () => {
    const assigned = lead({ assigneeId: 'u-anna' });
    expect(notifyAssigned(assigned, BOSS_ID, NOW)[0]?.recipientId).toBe('u-anna');
    expect(notifyAssigned(assigned, 'u-anna', NOW)).toEqual([]);
  });

  it('status change goes to the assignee and the manager except the actor', () => {
    const assigned = lead({ assigneeId: 'u-anna' });
    const byAnna = notifyStatusChange(assigned, 'nowy', 'kontakt', 'u-anna', NOW);
    expect(byAnna.map((n) => n.recipientId)).toEqual([BOSS_ID]);
    const byBoss = notifyStatusChange(assigned, 'nowy', 'kontakt', BOSS_ID, NOW);
    expect(byBoss.map((n) => n.recipientId)).toEqual(['u-anna']);
    expect(byAnna[0]?.text).toContain('nowy → kontakt');
  });
});

describe('due date reminders', () => {
  it('creates soon and overdue reminders for the assignee only once', () => {
    const leads = [
      lead({ id: 'a', assigneeId: 'u-anna', nextContact: addDays(NOW, -2) }),
      lead({ id: 'b', assigneeId: 'u-piotr', nextContact: addDays(NOW, 1) }),
      lead({ id: 'c', assigneeId: 'u-marta', nextContact: addDays(NOW, 20) }),
      lead({ id: 'd', assigneeId: null, nextContact: addDays(NOW, 0) }),
    ];
    const first = dueNotifications(leads, [], NOW);
    expect(first.map((n) => [n.type, n.recipientId])).toEqual([
      ['contact_overdue', 'u-anna'],
      ['contact_soon', 'u-piotr'],
      ['contact_soon', BOSS_ID],
    ]);
    expect(dueNotifications(leads, first, NOW)).toEqual([]);
  });

  it('a changed date produces a new reminder', () => {
    const state = createSeedState(NOW);
    const target = state.leads.find((l) => l.assigneeId === 'u-anna' && l.nextContact === null)!;
    const changed = reducer(state, { type: 'set_next_contact', leadId: target.id, date: addDays(NOW, 1) });
    const synced = reducer(changed, { type: 'sync_due', now: NOW });
    expect(notificationsFor(synced.notifications, 'u-anna').some((n) => n.id.includes(target.id))).toBe(true);
  });
});

describe('reducer', () => {
  it('status change updates the lead and creates notifications', () => {
    const state = createSeedState(NOW);
    const target = state.leads.find((l) => l.assigneeId === 'u-anna' && l.status === 'nowy')!;
    const next = reducer(state, { type: 'set_status', leadId: target.id, status: 'oferta', actorId: 'u-anna', now: NOW });
    expect(next.leads.find((l) => l.id === target.id)?.status).toBe('oferta');
    expect(next.notifications.length).toBe(state.notifications.length + 1);
  });

  it('same status is a no-op', () => {
    const state = createSeedState(NOW);
    const target = state.leads[0]!;
    expect(reducer(state, { type: 'set_status', leadId: target.id, status: target.status, actorId: BOSS_ID, now: NOW })).toBe(state);
  });

  it('adding a lead from the form puts it on the list unassigned', () => {
    const state = createSeedState(NOW);
    const added = createLead({ name: 'Nowa Osoba', phone: '500', email: '', source: 'formularz', assigneeId: null }, NOW);
    const next = reducer(state, { type: 'add_lead', lead: added, actorId: null, now: NOW });
    expect(next.leads[0]).toBe(added);
    expect(next.notifications[0]?.recipientId).toBe(BOSS_ID);
  });
});
