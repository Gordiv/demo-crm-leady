import { memberById } from '../data/team';
import { STATUSES, type Lead, type LeadStatus } from '../types';
import { ContactBadge } from './ContactBadge';

interface Props {
  leads: Lead[];
  selectedId: string | null;
  now: Date;
  onSelect: (id: string) => void;
  onStatusChange: (id: string, status: LeadStatus) => void;
}

export function LeadList({ leads, selectedId, now, onSelect, onStatusChange }: Props) {
  if (leads.length === 0) return <p className="empty">Brak leadów do wyświetlenia.</p>;

  return (
    <ul className="lead-list">
      <li className="lead-row lead-head" aria-hidden="true">
        <span>Lead</span>
        <span>Status</span>
        <span>Następny kontakt</span>
        <span>Handlowiec</span>
      </li>
      {leads.map((lead) => (
        <li key={lead.id} className={`lead-row${lead.id === selectedId ? ' selected' : ''}`}>
          <button type="button" className="lead-main" aria-current={lead.id === selectedId} onClick={() => onSelect(lead.id)}>
            <strong>{lead.name}</strong>
            <span className="lead-sub">
              {[lead.phone, lead.email].filter(Boolean).join(' · ') || 'brak danych kontaktowych'}
            </span>
            <span className="chip">{lead.source}</span>
          </button>
          <select
            className={`status status-${lead.status}`}
            value={lead.status}
            aria-label={`Status leada ${lead.name}`}
            onChange={(e) => onStatusChange(lead.id, e.target.value as LeadStatus)}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <ContactBadge date={lead.nextContact} now={now} />
          <span className={`lead-assignee${lead.assigneeId ? '' : ' muted'}`}>{memberById(lead.assigneeId)?.name ?? 'bez przypisania'}</span>
        </li>
      ))}
    </ul>
  );
}
