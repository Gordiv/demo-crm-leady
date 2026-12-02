import { SOON_DAYS } from '../lib/notifications';
import { daysUntil, formatDate, relativeDayLabel } from '../lib/dates';

interface Props {
  date: string | null;
  now: Date;
}

/** Next contact date; overdue dates are clearly marked in red and upcoming ones in amber. */
export function ContactBadge({ date, now }: Props) {
  if (!date) return <span className="muted">brak daty</span>;
  const days = daysUntil(date, now);
  const state = days < 0 ? 'overdue' : days <= SOON_DAYS ? 'soon' : 'ok';
  return (
    <span className={`contact contact-${state}`}>
      <span className="contact-date">{formatDate(date)}</span>
      <span className="contact-note">
        {state === 'overdue' ? `Przeterminowany (${relativeDayLabel(days)})` : relativeDayLabel(days)}
      </span>
    </span>
  );
}
