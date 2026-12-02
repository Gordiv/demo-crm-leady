import { useState, type ChangeEvent } from 'react';
import { IMPORT_FIELDS, guessMapping, importRows, toTable, type CellValue, type ImportResult, type Mapping, type SheetTable } from '../lib/importLeads';
import type { Lead, TeamMember } from '../types';
import { Modal } from './Modal';

interface Props {
  user: TeamMember;
  existing: Lead[];
  onImport: (leads: Lead[]) => void;
  onClose: () => void;
}

const PREVIEW_ROWS = 5;
const columnLetter = (i: number) => String.fromCharCode(65 + (i % 26));
const show = (v: CellValue) => (v instanceof Date ? v.toLocaleDateString('pl-PL', { timeZone: 'UTC' }) : String(v ?? ''));

export function ImportDialog({ user, existing, onImport, onClose }: Props) {
  const [fileName, setFileName] = useState('');
  const [table, setTable] = useState<SheetTable | null>(null);
  const [mapping, setMapping] = useState<Mapping | null>(null);
  const [error, setError] = useState('');
  const [result, setResult] = useState<ImportResult | null>(null);

  const assigneeId = user.role === 'handlowiec' ? user.id : null;

  const pickFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setFileName(file.name);
    try {
      // Loaded on demand: the Excel reader is only needed for importing.
      const { readSheet } = await import('read-excel-file/browser');
      const parsed = toTable((await readSheet(file)) as CellValue[][]);
      if (parsed.rows.length === 0) throw new Error('empty');
      setTable(parsed);
      setMapping(guessMapping(parsed.headers));
    } catch {
      setTable(null);
      setMapping(null);
      setError('Nie udało się odczytać pliku. Wybierz plik .xlsx z nagłówkami w pierwszym wierszu.');
    }
  };

  const runImport = () => {
    if (!table || !mapping) return;
    const outcome = importRows(table, mapping, existing, { assigneeId, now: new Date() });
    onImport(outcome.added);
    setResult(outcome);
  };

  if (result) {
    return (
      <Modal title="Import z Excela: wynik" onClose={onClose}>
        <p className="result">
          Dodano: <strong>{result.added.length}</strong>, pominięto: <strong>{result.skipped.length}</strong>.
        </p>
        {result.skipped.length > 0 && (
          <ul className="skipped">
            {result.skipped.map((s) => (
              <li key={s.row}>
                Wiersz {s.row}: {s.reason}
              </li>
            ))}
          </ul>
        )}
        <div className="form-actions">
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Zamknij
          </button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal title="Import leadów z Excela" onClose={onClose}>
      <div className="form">
        <label>
          Plik Excel (.xlsx)
          <input type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={pickFile} />
        </label>
        <p className="muted">
          Przykładowy plik: <a href="./przyklad-leady.xlsx" download>przyklad-leady.xlsx</a>. Pierwszy wiersz to nagłówki kolumn.
        </p>
        {error && <p className="error" role="alert">{error}</p>}

        {table && mapping && (
          <>
            <h3>Przypisz kolumny pliku {fileName}</h3>
            <table className="map-table">
              <tbody>
                {IMPORT_FIELDS.map((field) => (
                  <tr key={field.key}>
                    <th scope="row">{field.label}{field.key === 'name' ? ' *' : ''}</th>
                    <td>
                      <select
                        aria-label={`Kolumna dla pola: ${field.label}`}
                        value={mapping[field.key] ?? ''}
                        onChange={(e) => setMapping({ ...mapping, [field.key]: e.target.value === '' ? null : Number(e.target.value) })}
                      >
                        <option value="">nie importuj</option>
                        {table.headers.map((h, i) => (
                          <option key={i} value={i}>
                            {columnLetter(i)}: {h || '(bez nazwy)'}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h3>Podgląd ({Math.min(PREVIEW_ROWS, table.rows.length)} z {table.rows.length} wierszy)</h3>
            <div className="table-scroll">
              <table className="preview-table">
                <thead>
                  <tr>
                    {IMPORT_FIELDS.filter((f) => mapping[f.key] !== null).map((f) => (
                      <th key={f.key}>{f.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table.rows.slice(0, PREVIEW_ROWS).map((row, i) => (
                    <tr key={i}>
                      {IMPORT_FIELDS.filter((f) => mapping[f.key] !== null).map((f) => (
                        <td key={f.key}>{show(row[mapping[f.key]!])}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="muted">
              {assigneeId ? `Zaimportowane leady zostaną przypisane do: ${user.name}.` : 'Zaimportowane leady będą bez przypisania (przypisze je szef).'} Duplikaty (ten sam e-mail lub telefon) i wiersze bez imienia i nazwiska zostaną pominięte.
            </p>
          </>
        )}

        <div className="form-actions">
          <button type="button" className="btn" onClick={onClose}>
            Anuluj
          </button>
          <button type="button" className="btn btn-primary" disabled={!table || !mapping || mapping.name === null} onClick={runImport}>
            Importuj
          </button>
        </div>
      </div>
    </Modal>
  );
}
