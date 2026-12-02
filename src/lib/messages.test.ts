import { describe, expect, it } from 'vitest';
import { memberById } from '../data/team';
import type { AppNotification } from '../types';
import { createLead } from './leads';
import { buildEmailPreview, buildWhatsAppPreview, SENDER_EMAIL } from './messages';

const NOW = new Date(2026, 5, 15, 10, 0);
const anna = memberById('u-anna')!;
const lead = createLead(
  { name: 'Jan Test', phone: '+48 500 100 100', email: 'jan@example.com', source: 'telefon', assigneeId: 'u-anna', nextContact: '2026-06-17' },
  NOW,
  'l1',
);
const notification: AppNotification = {
  id: 'n1',
  type: 'contact_soon',
  leadId: 'l1',
  recipientId: 'u-anna',
  createdAt: NOW.toISOString(),
  text: 'Zbliża się kontakt z Jan Test: za 2 dni (17.06.2026)',
  read: false,
};

describe('email preview (W9)', () => {
  const mail = buildEmailPreview(notification, lead, anna);

  it('is addressed to the recipient with a subject naming the lead', () => {
    expect(mail.from).toBe(SENDER_EMAIL);
    expect(mail.to).toBe(anna.email);
    expect(mail.subject).toBe('Zbliża się kontakt z leadem: Jan Test');
  });

  it('greets by first name and contains the notification text and lead data', () => {
    expect(mail.body).toContain('Dzień dobry Anna,');
    expect(mail.body).toContain(notification.text);
    expect(mail.body).toContain('Telefon: +48 500 100 100');
    expect(mail.body).toContain('Następny kontakt: 17.06.2026');
  });

  it('works for notifications without a lead', () => {
    const summary = { ...notification, type: 'new_lead' as const, leadId: null, text: 'Import z Excela: dodano leadów: 3' };
    const m = buildEmailPreview(summary, null, anna);
    expect(m.subject).toBe('Import leadów z Excela');
    expect(m.body).not.toContain('Lead:');
  });
});

describe('WhatsApp preview (W10)', () => {
  it('goes to the recipient phone with a bold title, text and lead phone', () => {
    const wa = buildWhatsAppPreview(notification, lead, anna);
    expect(wa.to).toBe(anna.phone);
    expect(wa.text).toBe(
      '*Zbliża się kontakt z leadem: Jan Test*\nZbliża się kontakt z Jan Test: za 2 dni (17.06.2026)\nTel.: +48 500 100 100',
    );
  });
});
