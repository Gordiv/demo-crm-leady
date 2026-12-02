import type { AppNotification, AppState, Lead, LeadSource, LeadStatus } from '../types';
import { addDays } from '../lib/dates';
import { dueNotifications, notifyNewLead } from '../lib/notifications';
import { BOSS_ID, SALESPEOPLE } from './team';

// [name, status, salesperson index (null = unassigned), source, days to next contact, note]
type Row = [string, LeadStatus, number | null, LeadSource, number | null, string | null];

const ROWS: Row[] = [
  ['Jan Nowicki', 'nowy', null, 'formularz', null, 'Pyta o pompę ciepła do domu 140 m².'],
  ['Katarzyna Mazur', 'nowy', null, 'formularz', null, 'Chce audyt energetyczny budynku.'],
  ['Robert Dąbrowski', 'nowy', 0, 'telefon', 0, 'Zadzwonił w sprawie fotowoltaiki, oddzwonić dziś.'],
  ['Agnieszka Zawadzka', 'kontakt', 0, 'formularz', -3, 'Rozmowa wstępna, wysłać założenia.'],
  ['Michał Pawlak', 'kontakt', 0, 'telefon', 2, 'Umówiony na rozmowę o dotacjach.'],
  ['Ewa Jankowska', 'oferta', 0, 'formularz', 5, 'Oferta na instalację 8 kWp wysłana.'],
  ['Paweł Wróbel', 'umowa', 0, 'telefon', null, 'Umowa podpisana, montaż w przyszłym miesiącu.'],
  ['Joanna Kamińska', 'nowy', 0, 'import', 1, null],
  ['Krzysztof Lewicki', 'kontakt', 0, 'import', -1, 'Nie odebrał, spróbować ponownie.'],
  ['Magdalena Kubiak', 'oferta', 1, 'telefon', -6, 'Czeka na decyzję męża, termin minął.'],
  ['Tomasz Szymański', 'nowy', 1, 'formularz', 0, 'Interesuje go pompa ciepła powietrze-woda.'],
  ['Aleksandra Woźniak', 'kontakt', 1, 'formularz', 3, null],
  ['Marcin Kozłowski', 'oferta', 1, 'import', 7, 'Porównuje z ofertą konkurencji.'],
  ['Beata Jaworska', 'umowa', 1, 'telefon', null, 'Audyt zamówiony, termin wizyty ustalony.'],
  ['Łukasz Sikora', 'kontakt', 1, 'telefon', -2, 'Prosi o kontakt po godzinie 16.'],
  ['Natalia Michalska', 'nowy', 1, 'import', 2, null],
  ['Adam Grabowski', 'oferta', 2, 'formularz', 1, 'Oferta na fotowoltaikę z magazynem energii.'],
  ['Monika Pietrzak', 'nowy', 2, 'formularz', 0, 'Dom jednorodzinny, chce wycenę pompy ciepła.'],
  ['Dariusz Zając', 'kontakt', 2, 'telefon', -4, 'Odesłać wstępne wyliczenia oszczędności.'],
  ['Iwona Król', 'umowa', 2, 'formularz', null, null],
  ['Grzegorz Wieczorek', 'oferta', 2, 'telefon', 4, 'Czeka na zgodę wspólnoty.'],
  ['Sylwia Jabłońska', 'kontakt', 2, 'import', 6, null],
  ['Rafał Majewski', 'nowy', 2, 'import', 1, null],
  ['Karolina Olszewska', 'oferta', 0, 'formularz', 10, 'Poprosiła o przesunięcie rozmowy na następny tydzień.'],
  ['Sebastian Stępień', 'nowy', null, 'formularz', null, 'Pytanie o audyt przed termomodernizacją.'],
];

const ASCII: Record<string, string> = {
  ą: 'a', ć: 'c', ę: 'e', ł: 'l', ń: 'n', ó: 'o', ś: 's', ź: 'z', ż: 'z',
};

function emailFor(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[ąćęłńóśźż]/g, (c) => ASCII[c] ?? c)
    .replace(/\s+/g, '.');
  return `${slug}@example.com`;
}

function phoneFor(index: number): string {
  return `+48 5${10 + index} ${100 + index * 7} ${200 + index * 13}`;
}

/** Fictional starting data, dated relative to `now` so reminders are always visible. */
export function createSeedState(now: Date): AppState {
  const leads: Lead[] = ROWS.map(([name, status, seller, source, days, note], i) => {
    const created = new Date(now.getTime() - (30 - i) * 86_400_000);
    const assignee = seller === null ? null : SALESPEOPLE[seller]!;
    return {
      id: `lead-${i + 1}`,
      name,
      phone: phoneFor(i),
      email: emailFor(name),
      status,
      source,
      assigneeId: assignee?.id ?? null,
      nextContact: days === null ? null : addDays(now, days),
      notes: note
        ? [
            {
              id: `note-${i + 1}`,
              authorName: assignee?.name ?? 'Formularz na stronie',
              createdAt: new Date(created.getTime() + 3_600_000).toISOString(),
              text: note,
            },
          ]
        : [],
      createdAt: created.toISOString(),
    };
  });

  const newLeadNotifications: AppNotification[] = leads
    .filter((l) => l.assigneeId === null)
    .flatMap((l) => notifyNewLead(l, null, now));

  const notifications = [...newLeadNotifications];
  notifications.push(...dueNotifications(leads, notifications, now));

  return { leads, notifications, currentUserId: BOSS_ID };
}
