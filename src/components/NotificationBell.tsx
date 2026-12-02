import { useEffect, useRef, useState } from 'react';
import { formatDateTime } from '../lib/dates';
import type { AppNotification, NotificationType } from '../types';

const TYPE_LABEL: Record<NotificationType, string> = {
  new_lead: 'Nowy lead',
  assigned: 'Przypisanie',
  contact_soon: 'Zbliża się kontakt',
  contact_overdue: 'Przeterminowany kontakt',
  status_changed: 'Zmiana statusu',
};

interface Props {
  notifications: AppNotification[]; // already filtered to the current user, newest first
  canOpenLead: (leadId: string) => boolean;
  onOpenLead: (leadId: string) => void;
  onPreview: (notification: AppNotification, kind: 'email' | 'whatsapp') => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
}

export function NotificationBell({ notifications, canOpenLead, onOpenLead, onPreview, onMarkRead, onMarkAllRead }: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const unread = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onPointer);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="bell" ref={rootRef}>
      <button
        type="button"
        className="bell-btn"
        aria-label={`Notyfikacje, nieprzeczytane: ${unread}`}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.7 21a2 2 0 0 1-3.4 0" />
        </svg>
        {unread > 0 && <span className="bell-count">{unread}</span>}
      </button>

      {open && (
        <div className="bell-panel" role="region" aria-label="Lista notyfikacji">
          <header className="bell-head">
            <h2>Notyfikacje</h2>
            <button type="button" className="btn btn-ghost" onClick={onMarkAllRead} disabled={unread === 0}>
              Oznacz jako przeczytane
            </button>
          </header>
          {notifications.length === 0 ? (
            <p className="empty">Brak notyfikacji.</p>
          ) : (
            <ul className="bell-list">
              {notifications.map((n) => (
                <li key={n.id} className={n.read ? 'read' : 'unread'}>
                  <p className="bell-type">
                    <span className={`type type-${n.type}`}>{TYPE_LABEL[n.type]}</span>
                    <time dateTime={n.createdAt}>{formatDateTime(n.createdAt)}</time>
                  </p>
                  <p>{n.text}</p>
                  <div className="bell-actions">
                    {n.leadId && canOpenLead(n.leadId) && (
                      <button
                        type="button"
                        className="btn btn-small"
                        onClick={() => {
                          onMarkRead(n.id);
                          onOpenLead(n.leadId!);
                          setOpen(false);
                        }}
                      >
                        Otwórz lead
                      </button>
                    )}
                    <button type="button" className="btn btn-small" onClick={() => onPreview(n, 'email')}>
                      Podgląd e-mail
                    </button>
                    <button type="button" className="btn btn-small" onClick={() => onPreview(n, 'whatsapp')}>
                      Podgląd WhatsApp
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
