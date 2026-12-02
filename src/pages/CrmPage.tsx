import { useState, type Dispatch } from 'react';
import { AddLeadDialog } from '../components/AddLeadDialog';
import { ImportDialog } from '../components/ImportDialog';
import { LeadDetails } from '../components/LeadDetails';
import { LeadList } from '../components/LeadList';
import { MessagePreviewDialog } from '../components/MessagePreviewDialog';
import { NotificationBell } from '../components/NotificationBell';
import { SALESPEOPLE, TEAM, memberById } from '../data/team';
import { createNote, sortLeads, visibleLeads } from '../lib/leads';
import { notificationsFor } from '../lib/notifications';
import type { Action } from '../lib/store';
import type { AppNotification, AppState, Lead, LeadStatus } from '../types';

interface Props {
  state: AppState;
  dispatch: Dispatch<Action>;
}

type Dialog = { kind: 'add' } | { kind: 'import' } | { kind: 'preview'; channel: 'email' | 'whatsapp'; notification: AppNotification } | null;

export function CrmPage({ state, dispatch }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog>(null);

  const now = new Date();
  const user = memberById(state.currentUserId)!;
  const leads = sortLeads(visibleLeads(state.leads, user.id));
  const selected = leads.find((l) => l.id === selectedId) ?? null;
  const notifications = notificationsFor(state.notifications, user.id);
  const closeDialog = () => setDialog(null);

  const setStatus = (leadId: string, status: LeadStatus) =>
    dispatch({ type: 'set_status', leadId, status, actorId: user.id, now: new Date() });

  const addLead = (lead: Lead) => {
    dispatch({ type: 'add_lead', lead, actorId: user.id, now: new Date() });
    setSelectedId(lead.id);
    closeDialog();
  };

  return (
    <>
      <header className="topbar">
        <div className="brand">
          CRM leadów <span className="tag">demo</span>
        </div>
        <nav className="nav" aria-label="Widoki demo">
          <a href="#/" aria-current="page">Aplikacja CRM</a>
          <a href="#/strona-klienta">Strona klienta z formularzem</a>
        </nav>
        <div className="topbar-tools">
          <label className="role">
            <span>Rola (demo)</span>
            <select value={user.id} onChange={(e) => dispatch({ type: 'set_user', userId: e.target.value })}>
              <optgroup label="Handlowiec">
                {SALESPEOPLE.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </optgroup>
              <optgroup label="Szef">
                {TEAM.filter((m) => m.role === 'szef').map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </optgroup>
            </select>
          </label>
          <NotificationBell
            notifications={notifications}
            canOpenLead={(id) => leads.some((l) => l.id === id)}
            onOpenLead={setSelectedId}
            onPreview={(notification, channel) => setDialog({ kind: 'preview', channel, notification })}
            onMarkRead={(id) => dispatch({ type: 'mark_read', id })}
            onMarkAllRead={() => dispatch({ type: 'mark_all_read', userId: user.id })}
          />
        </div>
      </header>

      <p className="demo-banner">
        Tryb demo: przełącznik roli zastępuje logowanie. W wersji końcowej będzie prawdziwe logowanie (każdy użytkownik zaloguje się własnym kontem).
      </p>

      <main className={`workspace${selected ? ' with-details' : ''}`}>
        <section className="leads" aria-label="Lista leadów">
          <div className="toolbar">
            <div>
              <h1>Leady ({leads.length})</h1>
              <p className="muted">
                {user.role === 'szef' ? 'Szef: widzisz wszystkie leady.' : `Handlowiec ${user.name}: widzisz tylko swoje leady.`}
              </p>
            </div>
            <div className="toolbar-actions">
              <button type="button" className="btn" onClick={() => setDialog({ kind: 'import' })}>
                Import z Excela
              </button>
              <button type="button" className="btn btn-primary" onClick={() => setDialog({ kind: 'add' })}>
                Dodaj lead
              </button>
            </div>
          </div>
          <LeadList leads={leads} selectedId={selected?.id ?? null} now={now} onSelect={setSelectedId} onStatusChange={setStatus} />
        </section>

        {selected && (
          <LeadDetails
            key={selected.id}
            lead={selected}
            user={user}
            now={now}
            onClose={() => setSelectedId(null)}
            onStatusChange={(status) => setStatus(selected.id, status)}
            onNextContactChange={(date) => dispatch({ type: 'set_next_contact', leadId: selected.id, date })}
            onAddNote={(text) => dispatch({ type: 'add_note', leadId: selected.id, note: createNote(user.name, text, new Date()) })}
            onAssign={(assigneeId) => dispatch({ type: 'assign', leadId: selected.id, assigneeId, actorId: user.id, now: new Date() })}
          />
        )}
      </main>

      {dialog?.kind === 'add' && <AddLeadDialog user={user} onAdd={addLead} onClose={closeDialog} />}
      {dialog?.kind === 'import' && (
        <ImportDialog
          user={user}
          existing={state.leads}
          onImport={(added) => dispatch({ type: 'import_leads', leads: added, actorId: user.id, now: new Date() })}
          onClose={closeDialog}
        />
      )}
      {dialog?.kind === 'preview' && (
        <MessagePreviewDialog
          kind={dialog.channel}
          notification={dialog.notification}
          lead={state.leads.find((l) => l.id === dialog.notification.leadId) ?? null}
          recipient={memberById(dialog.notification.recipientId)!}
          onClose={closeDialog}
        />
      )}
    </>
  );
}
