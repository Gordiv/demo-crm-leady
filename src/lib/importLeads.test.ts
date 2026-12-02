import { describe, expect, it } from 'vitest';
import { readSheet } from 'read-excel-file/node';
import writeExcelFile from 'write-excel-file/node';
import { createSeedState } from '../data/seed';
import { guessMapping, importRows, parseDate, parseStatus, toTable, type CellValue } from './importLeads';

const NOW = new Date(2026, 5, 15, 10, 0);

async function roundTrip(rows: CellValue[][]): Promise<CellValue[][]> {
  const cells = rows.map((row) =>
    row.map((value) => (value instanceof Date ? { value, type: Date, format: 'dd.mm.yyyy' } : { value: value ?? '' })),
  );
  const buffer = await writeExcelFile(cells).toBuffer();
  return (await readSheet(buffer)) as CellValue[][];
}

const HEADER = ['Imię i nazwisko', 'Telefon', 'E-mail', 'Status', 'Notatki', 'Następny kontakt'];

describe('Excel import (W11)', () => {
  it('reads an .xlsx file and maps columns by header names', async () => {
    const data = await roundTrip([HEADER, ['Anna Test', '500 600 700', 'anna@example.com', 'oferta', 'Notatka', new Date(Date.UTC(2026, 6, 1))]]);
    const table = toTable(data);
    expect(table.headers).toEqual(HEADER);
    expect(guessMapping(table.headers)).toEqual({ name: 0, phone: 1, email: 2, status: 3, notes: 4, nextContact: 5 });
  });

  it('imports rows into leads with status, note and date', async () => {
    const data = await roundTrip([
      HEADER,
      ['Anna Test', '500 600 700', 'anna@example.com', 'Oferta', 'Notatka', new Date(Date.UTC(2026, 6, 1))],
      ['Bez Statusu', '', '', '', '', ''],
    ]);
    const table = toTable(data);
    const { added, skipped } = importRows(table, guessMapping(table.headers), [], { assigneeId: 'u-anna', now: NOW });
    expect(skipped).toEqual([]);
    expect(added).toHaveLength(2);
    expect(added[0]).toMatchObject({
      name: 'Anna Test',
      status: 'oferta',
      source: 'import',
      assigneeId: 'u-anna',
      nextContact: '2026-07-01',
    });
    expect(added[0]?.notes[0]?.text).toBe('Notatka');
    expect(added[1]?.status).toBe('nowy');
  });

  it('skips rows without a name and duplicates of existing or earlier rows', async () => {
    const existing = createSeedState(NOW).leads;
    const data = await roundTrip([
      HEADER,
      ['Nowa Osoba', '', 'nowa@example.com', '', '', ''],
      ['', '511 111 111', 'brak@example.com', '', '', ''],
      ['Jan Nowicki', '', existing[0]!.email, '', '', ''],
      ['Nowa Osoba Bis', '', 'NOWA@example.com', '', '', ''],
      ['Inny Zapis', existing[1]!.phone.replace(/\s/g, ''), '', '', '', ''],
    ]);
    const table = toTable(data);
    const { added, skipped } = importRows(table, guessMapping(table.headers), existing, { assigneeId: null, now: NOW });
    expect(added.map((l) => l.name)).toEqual(['Nowa Osoba']);
    expect(skipped.map((s) => s.row)).toEqual([3, 4, 5, 6]);
    expect(skipped[0]?.reason).toBe('brak imienia i nazwiska');
  });

  it('ignores unmapped columns', () => {
    const table = toTable([HEADER, ['Anna Test', '1', 'a@b.pl', 'kontakt', 'x', null]]);
    const mapping = { ...guessMapping(table.headers), status: null, notes: null };
    const { added } = importRows(table, mapping, [], { assigneeId: null, now: NOW });
    expect(added[0]?.status).toBe('nowy');
    expect(added[0]?.notes).toEqual([]);
  });
});

describe('cell parsers', () => {
  it('parses statuses case-insensitively, unknown falls back to nowy', () => {
    expect(parseStatus(' UMOWA ')).toBe('umowa');
    expect(parseStatus('coś innego')).toBe('nowy');
    expect(parseStatus(null)).toBe('nowy');
  });

  it('parses dates in several formats', () => {
    expect(parseDate('2026-07-01')).toBe('2026-07-01');
    expect(parseDate('1.7.2026')).toBe('2026-07-01');
    expect(parseDate(new Date(Date.UTC(2026, 6, 1)))).toBe('2026-07-01');
    expect(parseDate('jutro')).toBeNull();
    expect(parseDate('')).toBeNull();
  });
});
