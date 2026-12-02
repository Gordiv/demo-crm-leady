// Generates public/przyklad-leady.xlsx: fictional leads for trying out the Excel import.
// Usage: npm run sample-xlsx
import { fileURLToPath } from 'node:url';
import writeExcelFile from 'write-excel-file/node';

const OUTPUT = fileURLToPath(new URL('../public/przyklad-leady.xlsx', import.meta.url));

const day = (offset) => {
  const d = new Date();
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate() + offset));
};

// name, phone, e-mail, status, note, next contact (days from today)
const LEADS = [
  ['Hanna Walczak', '+48 601 220 301', 'hanna.walczak@example.com', 'nowy', 'Fotowoltaika na dom 120 m².', 1],
  ['Bartosz Kaczmarek', '+48 601 220 302', 'bartosz.kaczmarek@example.com', 'kontakt', 'Prosi o wstępną wycenę pompy ciepła.', 2],
  ['Dorota Sadowska', '601220303', 'dorota.sadowska@example.com', 'oferta', 'Oferta wysłana mailem.', 5],
  ['Wojciech Borkowski', '+48 601 220 304', 'wojciech.borkowski@example.com', 'nowy', '', 3],
  ['Patrycja Sobczak', '+48 601 220 305', 'patrycja.sobczak@example.com', 'umowa', 'Umowa na audyt energetyczny podpisana.', null],
  ['Filip Czarnecki', '+48 601 220 306', 'filip.czarnecki@example.com', 'kontakt', 'Oddzwonić po weekendzie.', 4],
  ['Zofia Rutkowska', '+48 601 220 307', 'zofia.rutkowska@example.com', 'nowy', 'Chce porównać pompę ciepła z kotłem gazowym.', 6],
  ['Mateusz Górski', '+48 601 220 308', 'mateusz.gorski@example.com', 'oferta', '', 8],
  // Duplicate of a lead already in the demo data (same e-mail): will be skipped.
  ['Jan Nowicki', '+48 601 220 309', 'jan.nowicki@example.com', 'nowy', 'Wpis powtórzony z arkusza.', 1],
  // No name: will be skipped.
  ['', '+48 601 220 310', 'brak.nazwiska@example.com', 'nowy', '', null],
  ['Eliza Baran', '+48 601 220 311', 'eliza.baran@example.com', 'kontakt', 'Zainteresowana audytem budynku.', 9],
  ['Kamil Duda', '+48 601 220 312', 'kamil.duda@example.com', 'nowy', 'Dom w budowie, pyta o fotowoltaikę.', 12],
];

const header = ['Imię i nazwisko', 'Telefon', 'E-mail', 'Status', 'Notatki', 'Następny kontakt'].map((value) => ({
  value,
  fontWeight: 'bold',
}));

const rows = LEADS.map(([name, phone, email, status, note, offset]) => [
  { value: name },
  { value: phone },
  { value: email },
  { value: status },
  { value: note },
  offset === null ? { value: '' } : { value: day(offset), type: Date, format: 'dd.mm.yyyy' },
]);

const columns = [{ width: 24 }, { width: 18 }, { width: 34 }, { width: 10 }, { width: 44 }, { width: 18 }];

await writeExcelFile([header, ...rows], { columns }).toFile(OUTPUT);
console.log(`Saved ${OUTPUT} (${LEADS.length} rows)`);
