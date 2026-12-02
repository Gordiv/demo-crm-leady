# CRM leadów (demo)

Prosta aplikacja CRM do obsługi leadów dla zespołu 4 osób (3 handlowców i szef) w branży doradztwa
energetycznego. To działające demo: statyczna aplikacja w przeglądarce, bez serwera, z danymi
fikcyjnymi zapisywanymi w `localStorage`.

## Uruchomienie

Wymagany Node.js 22 lub nowszy.

```bash
npm install
npm run dev      # serwer deweloperski (http://localhost:5173)
npm test         # testy jednostkowe (Vitest)
npm run build    # sprawdzenie typów i build do folderu dist/
npm run preview  # podgląd zbudowanej wersji
```

Folder `dist/` używa ścieżek względnych, więc można go opublikować w dowolnym miejscu (np. GitHub Pages).
Dane demo są w `localStorage` przeglądarki; aby wrócić do danych startowych, wyczyść dane strony.

## Wymagania i jak je sprawdzić

W aplikacji są dwa widoki (linki w nagłówku): **Aplikacja CRM** i **Strona klienta z formularzem**.

| # | Wymaganie | Jak sprawdzić |
|---|---|---|
| W1 | Leady z formularza na stronie | „Strona klienta z formularzem”: wypełnij formularz i wyślij. Lead pojawia się w CRM (rola szef) jako nieprzypisany. |
| W2 | Lead dodany ręcznie po telefonie | „Dodaj lead” nad listą. Handlowiec dodaje lead dla siebie, szef wybiera handlowca. |
| W3 | Status: nowy, kontakt, oferta, umowa | Zmiana na liście (pole „Status”) albo w szczegółach leada (cztery przyciski). |
| W4 | Notatki | Szczegóły leada: lista notatek z autorem i datą oraz pole „Dodaj notatkę”. |
| W5 | Data następnego kontaktu | Szczegóły leada: pole daty (ustaw, zmień, „Wyczyść”). Przeterminowane są czerwone z opisem „Przeterminowany”. |
| W6 | Handlowiec widzi tylko swoje leady | Przełącznik „Rola (demo)” w nagłówku: wybierz handlowca. |
| W7 | Szef widzi wszystkie | Ten sam przełącznik: wybierz szefa. |
| W8 | Notyfikacje w aplikacji | Dzwonek w nagłówku. Zdarzenia: nowy lead, przypisanie, zbliżający się i przeterminowany kontakt, zmiana statusu. |
| W9 | Powiadomienie mailowe | W dzwonku: „Podgląd e-mail” (okno z treścią wiadomości). |
| W10 | Powiadomienie WhatsApp | W dzwonku: „Podgląd WhatsApp”. |
| W11 | Import z Excela | „Import z Excela”: wybierz `przyklad-leady.xlsx` (plik w `public/`, link w oknie importu), sprawdź przypisanie kolumn i podgląd, kliknij „Importuj”. Wynik: ile dodano i ile pominięto. |

## Co jest symulacją w demie

- **Role.** Zamiast logowania jest przełącznik roli w nagłówku (oznaczony w aplikacji). W wersji końcowej
  będzie prawdziwe logowanie. Filtrowanie leadów wg roli działa tak samo jak w wersji końcowej.
- **E-mail i WhatsApp.** Aplikacja tworzy treść wiadomości i pokazuje ją w oknie podpisanym „Podgląd, bez
  wysyłki”. Nic nie jest wysyłane, w kodzie nie ma żadnych kluczy ani kont.
- **Dane.** 25 fikcyjnych leadów, daty kontaktu liczone względem dzisiejszego dnia (zawsze są przeterminowane
  i zbliżające się). Adresy w domenach `example.com` i `.example`.
- **Przypisanie leada z formularza.** Najprostsza reguła: lead z formularza jest nieprzypisany, szef widzi go
  i przypisuje handlowca w szczegółach leada (handlowiec dostaje wtedy notyfikację). Handlowiec nie widzi
  leadów bez przypisania.
- **Import.** Leady z pliku dostają źródło „import”. Handlowiec importuje je na siebie, szef jako
  nieprzypisane. Pominięte są wiersze bez imienia i nazwiska oraz duplikaty (ten sam e-mail lub telefon).

## Struktura projektu

```
src/
  types.ts               typy: lead, notatka, notyfikacja, stan aplikacji
  data/team.ts           zespół (3 handlowców, szef)
  data/seed.ts           dane startowe
  lib/leads.ts           widoczność wg roli, sortowanie, zmiany leada
  lib/notifications.ts   tworzenie notyfikacji (zdarzenia i przypomnienia o kontakcie)
  lib/messages.ts        treść podglądu e-mail i WhatsApp
  lib/importLeads.ts     tabela z Excela, mapowanie kolumn, import
  lib/store.ts           reducer stanu aplikacji
  lib/storage.ts         zapis do localStorage
  components/            lista, szczegóły, dzwonek, okna dialogowe
  pages/                 CrmPage (aplikacja) i ClientSitePage (formularz)
scripts/make-sample-xlsx.mjs   generuje public/przyklad-leady.xlsx (npm run sample-xlsx)
```

Konfiguracja: zespół i adres nadawcy maila w `src/data/team.ts` i `src/lib/messages.ts`, próg „zbliżającego
się” kontaktu (`SOON_DAYS`) w `src/lib/notifications.ts`.

## Technologie i licencje

React 19, TypeScript, Vite, Vitest, `read-excel-file` (import, MIT), `write-excel-file` (generowanie pliku
przykładowego, MIT). Czcionki systemowe, bez zasobów z sieci. Licencja projektu: MIT, © 2026 Gordiv.
