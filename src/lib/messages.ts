import type { AppNotification, Lead, NotificationType, TeamMember } from '../types';
import { formatDate } from './dates';

export const SENDER_EMAIL = 'crm@energo-doradca.example';

export interface EmailPreview {
  from: string;
  to: string;
  subject: string;
  body: string;
}

export interface WhatsAppPreview {
  to: string;
  text: string;
}

const SUBJECT_PREFIX: Record<NotificationType, string> = {
  new_lead: 'Nowy lead',
  assigned: 'Przypisano Ci lead',
  contact_soon: 'Zbliża się kontakt z leadem',
  contact_overdue: 'Przeterminowany kontakt z leadem',
  status_changed: 'Zmiana statusu leada',
};

function subjectFor(n: AppNotification, lead: Lead | null): string {
  return lead ? `${SUBJECT_PREFIX[n.type]}: ${lead.name}` : 'Import leadów z Excela';
}

function leadDetails(lead: Lead): string[] {
  return [
    `Lead: ${lead.name}`,
    `Telefon: ${lead.phone || 'brak'}`,
    `E-mail: ${lead.email || 'brak'}`,
    `Status: ${lead.status}`,
    `Następny kontakt: ${lead.nextContact ? formatDate(lead.nextContact) : 'nie ustawiono'}`,
  ];
}

export function buildEmailPreview(
  n: AppNotification,
  lead: Lead | null,
  recipient: TeamMember,
): EmailPreview {
  const firstName = recipient.name.split(' ')[0];
  const lines = [`Dzień dobry ${firstName},`, '', n.text];
  if (lead) lines.push('', ...leadDetails(lead));
  lines.push('', 'Wiadomość wysłana automatycznie z CRM.');
  return {
    from: SENDER_EMAIL,
    to: recipient.email,
    subject: subjectFor(n, lead),
    body: lines.join('\n'),
  };
}

export function buildWhatsAppPreview(
  n: AppNotification,
  lead: Lead | null,
  recipient: TeamMember,
): WhatsAppPreview {
  const lines = [`*${subjectFor(n, lead)}*`, n.text];
  if (lead) lines.push(`Tel.: ${lead.phone || 'brak'}`);
  return { to: recipient.phone, text: lines.join('\n') };
}
