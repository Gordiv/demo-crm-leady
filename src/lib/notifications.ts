import { BOSS_ID, memberById } from '../data/team';
import type { AppNotification, Lead, LeadStatus, NotificationType } from '../types';
import { daysUntil, formatDate, relativeDayLabel } from './dates';
import { newId } from './ids';

/** A contact date this many days ahead (or closer) counts as "coming up". */
export const SOON_DAYS = 2;

interface NotificationInput {
  type: NotificationType;
  leadId: string | null;
  recipientId: string;
  text: string;
}

function make(input: NotificationInput, now: Date, id = newId()): AppNotification {
  return { ...input, id, createdAt: now.toISOString(), read: false };
}

export function notifyNewLead(lead: Lead, actorId: string | null, now: Date): AppNotification[] {
  if (actorId === BOSS_ID) return [];
  const text =
    lead.source === 'formularz'
      ? `Nowy lead z formularza: ${lead.name}`
      : `Dodano nowy lead: ${lead.name}`;
  return [make({ type: 'new_lead', leadId: lead.id, recipientId: BOSS_ID, text }, now)];
}

export function notifyImport(count: number, actorId: string | null, now: Date): AppNotification[] {
  if (count === 0 || actorId === BOSS_ID) return [];
  const text = `Import z Excela: dodano leadów: ${count}`;
  return [make({ type: 'new_lead', leadId: null, recipientId: BOSS_ID, text }, now)];
}

export function notifyAssigned(lead: Lead, actorId: string | null, now: Date): AppNotification[] {
  if (!lead.assigneeId || lead.assigneeId === actorId) return [];
  const text = `Przypisano Ci lead: ${lead.name}`;
  return [make({ type: 'assigned', leadId: lead.id, recipientId: lead.assigneeId, text }, now)];
}

/** Goes to the assigned salesperson and the manager, except the person who made the change. */
export function notifyStatusChange(
  lead: Lead,
  from: LeadStatus,
  to: LeadStatus,
  actorId: string,
  now: Date,
): AppNotification[] {
  const actorName = memberById(actorId)?.name ?? 'system';
  const recipients = new Set([BOSS_ID]);
  if (lead.assigneeId) recipients.add(lead.assigneeId);
  recipients.delete(actorId);
  const text = `Zmieniono status leada ${lead.name}: ${from} → ${to} (${actorName})`;
  return [...recipients].map((recipientId) =>
    make({ type: 'status_changed', leadId: lead.id, recipientId, text }, now),
  );
}

/**
 * Reminders for contact dates that are close or past. Ids are derived from lead and date,
 * so a reminder is created once and a changed date produces a fresh one.
 */
export function dueNotifications(
  leads: Lead[],
  existing: AppNotification[],
  now: Date,
): AppNotification[] {
  const known = new Set(existing.map((n) => n.id));
  const created: AppNotification[] = [];
  for (const lead of leads) {
    if (!lead.nextContact) continue;
    const days = daysUntil(lead.nextContact, now);
    if (days > SOON_DAYS) continue;
    const type: NotificationType = days < 0 ? 'contact_overdue' : 'contact_soon';
    const id = `${type}:${lead.id}:${lead.nextContact}`;
    if (known.has(id)) continue;
    const date = formatDate(lead.nextContact);
    const text =
      days < 0
        ? `Przeterminowany kontakt z ${lead.name} (termin: ${date}, ${relativeDayLabel(days)})`
        : `Zbliża się kontakt z ${lead.name}: ${relativeDayLabel(days)} (${date})`;
    created.push(make({ type, leadId: lead.id, recipientId: lead.assigneeId ?? BOSS_ID, text }, now, id));
  }
  return created;
}

export function notificationsFor(notifications: AppNotification[], userId: string): AppNotification[] {
  return notifications
    .filter((n) => n.recipientId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
