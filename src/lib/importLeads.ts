import type { Lead, LeadStatus } from '../types';
import { STATUSES } from '../types';
import { toIsoDate } from './dates';
import { createLead, createNote } from './leads';

export type ImportField = 'name' | 'phone' | 'email' | 'status' | 'notes' | 'nextContact';

export const IMPORT_FIELDS: { key: ImportField; label: string; hints: string[] }[] = [
  { key: 'name', label: 'Imię i nazwisko', hints: ['imie', 'nazwisko', 'klient', 'name', 'lead'] },
  { key: 'phone', label: 'Telefon', hints: ['telefon', 'tel', 'phone', 'komorka'] },
  { key: 'email', label: 'E-mail', hints: ['email', 'mail'] },
  { key: 'status', label: 'Status', hints: ['status', 'etap'] },
  { key: 'notes', label: 'Notatki', hints: ['notatk', 'uwagi', 'komentarz', 'opis'] },
  { key: 'nextContact', label: 'Data następnego kontaktu', hints: ['nastepny', 'kontakt', 'termin', 'data'] },
];

// column map
export type Mapping = Record<ImportField, number | null>;

export type CellValue = string | number | boolean | Date | null | undefined;

export interface SheetTable {
  headers: string[];
  rows: CellValue[][];
}

export interface SkippedRow {
  row: number;
  reason: string;
}

export interface ImportResult {
  added: Lead[];
  skipped: SkippedRow[];
}

const isEmptyCell = (v: CellValue) => v === null || v === undefined || String(v).trim() === '';

// parse rows
export function toTable(data: CellValue[][]): SheetTable {
  const [header = [], ...rows] = data;
  return {
    headers: header.map((h) => (isEmptyCell(h) ? '' : String(h).trim())),
    rows: rows.filter((r) => r.some((c) => !isEmptyCell(c))),
  };
}

const plain = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ł/g, 'l');

// guess columns
export function guessMapping(headers: string[]): Mapping {
  const mapping: Mapping = { name: null, phone: null, email: null, status: null, notes: null, nextContact: null };
  const used = new Set<number>();
  for (const field of IMPORT_FIELDS) {
    const index = headers.findIndex((h, i) => !used.has(i) && field.hints.some((hint) => plain(h).includes(hint)));
    if (index >= 0) {
      mapping[field.key] = index;
      used.add(index);
    }
  }
  return mapping;
}

const text = (v: CellValue) => (isEmptyCell(v) ? '' : String(v).trim());

export function parseStatus(v: CellValue): LeadStatus {
  const s = plain(text(v));
  return STATUSES.find((status) => status === s) ?? 'nowy';
}

// date parsing (excel dates are UTC midnight)
export function parseDate(v: CellValue): string | null {
  if (v instanceof Date) {
    if (Number.isNaN(v.getTime())) return null;
    return toIsoDate(new Date(v.getUTCFullYear(), v.getUTCMonth(), v.getUTCDate()));
  }
  const s = text(v);
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (iso) return s;
  const pl = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s);
  if (pl) return `${pl[3]}-${pl[2].padStart(2, '0')}-${pl[1].padStart(2, '0')}`;
  return null;
}

const phoneKey = (phone: string) => phone.replace(/\D/g, '').slice(-9);

export interface ImportContext {
  assigneeId: string | null;
  now: Date;
}

// build leads
export function importRows(
  table: SheetTable,
  mapping: Mapping,
  existing: Lead[],
  ctx: ImportContext,
): ImportResult {
  const cell = (row: CellValue[], field: ImportField): CellValue => {
    const index = mapping[field];
    return index === null ? null : row[index];
  };

  const emails = new Set(existing.map((l) => l.email.toLowerCase()).filter(Boolean));
  const phones = new Set(existing.map((l) => phoneKey(l.phone)).filter(Boolean));
  const result: ImportResult = { added: [], skipped: [] };

  table.rows.forEach((row, i) => {
    const sheetRow = i + 2;
    const name = text(cell(row, 'name'));
    const email = text(cell(row, 'email'));
    const phone = text(cell(row, 'phone'));
    if (!name) {
      result.skipped.push({ row: sheetRow, reason: 'brak imienia i nazwiska' });
      return;
    }
    if ((email && emails.has(email.toLowerCase())) || (phoneKey(phone) && phones.has(phoneKey(phone)))) {
      result.skipped.push({ row: sheetRow, reason: `duplikat (${name})` });
      return;
    }
    if (email) emails.add(email.toLowerCase());
    if (phoneKey(phone)) phones.add(phoneKey(phone));

    const note = text(cell(row, 'notes'));
    result.added.push(
      createLead(
        {
          name,
          phone,
          email,
          source: 'import',
          assigneeId: ctx.assigneeId,
          status: parseStatus(cell(row, 'status')),
          nextContact: parseDate(cell(row, 'nextContact')),
          notes: note ? [createNote('Import z Excela', note, ctx.now)] : [],
        },
        ctx.now,
      ),
    );
  });
  return result;
}
