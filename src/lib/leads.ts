import { memberById } from '../data/team';
import type { Lead, LeadSource, LeadStatus, Note } from '../types';
import { daysUntil } from './dates';
import { newId } from './ids';

/** Salesperson sees only own leads, manager sees all. */
export function visibleLeads(leads: Lead[], userId: string): Lead[] {
  const user = memberById(userId);
  if (!user) return [];
  return user.role === 'szef' ? leads : leads.filter((l) => l.assigneeId === userId);
}

/** Nearest contact date first (overdue on top), leads without a date last. */
export function sortLeads(leads: Lead[]): Lead[] {
  return [...leads].sort((a, b) => {
    if (a.nextContact === b.nextContact) return b.createdAt.localeCompare(a.createdAt);
    if (!a.nextContact) return 1;
    if (!b.nextContact) return -1;
    return a.nextContact.localeCompare(b.nextContact);
  });
}

export function isOverdue(lead: Lead, now: Date): boolean {
  return lead.nextContact !== null && daysUntil(lead.nextContact, now) < 0;
}

export interface NewLeadInput {
  name: string;
  phone: string;
  email: string;
  source: LeadSource;
  assigneeId: string | null;
  status?: LeadStatus;
  nextContact?: string | null;
  notes?: Note[];
}

export function createLead(input: NewLeadInput, now: Date, id = newId()): Lead {
  return {
    id,
    name: input.name.trim(),
    phone: input.phone.trim(),
    email: input.email.trim(),
    status: input.status ?? 'nowy',
    source: input.source,
    assigneeId: input.assigneeId,
    nextContact: input.nextContact ?? null,
    notes: input.notes ?? [],
    createdAt: now.toISOString(),
  };
}

export function createNote(authorName: string, text: string, now: Date, id = newId()): Note {
  return { id, authorName, text: text.trim(), createdAt: now.toISOString() };
}

export function changeStatus(lead: Lead, status: LeadStatus): Lead {
  return lead.status === status ? lead : { ...lead, status };
}

export function setNextContact(lead: Lead, date: string | null): Lead {
  return { ...lead, nextContact: date || null };
}

export function addNote(lead: Lead, note: Note): Lead {
  return { ...lead, notes: [...lead.notes, note] };
}
