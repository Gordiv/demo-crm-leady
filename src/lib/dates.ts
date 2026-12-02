const pad = (n: number) => String(n).padStart(2, '0');

// iso date
export function toIsoDate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function addDays(now: Date, days: number): string {
  return toIsoDate(new Date(now.getFullYear(), now.getMonth(), now.getDate() + days));
}

// days until
export function daysUntil(iso: string, now: Date): number {
  const [y, m, d] = iso.split('-').map(Number);
  const target = Date.UTC(y, m - 1, d);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - today) / 86_400_000);
}

// display date
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y}`;
}

export function formatDateTime(timestamp: string): string {
  return new Date(timestamp).toLocaleString('pl-PL', { dateStyle: 'short', timeStyle: 'short' });
}

export function relativeDayLabel(days: number): string {
  if (days === 0) return 'dziś';
  if (days === 1) return 'jutro';
  if (days === -1) return 'wczoraj';
  return days > 0 ? `za ${days} dni` : `${-days} dni temu`;
}
