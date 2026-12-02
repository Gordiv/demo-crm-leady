import type { AppState, Lead, LeadStatus, Note } from '../types';
import { memberById } from '../data/team';
import { addNote, changeStatus, setNextContact } from './leads';
import {
  dueNotifications,
  notifyAssigned,
  notifyImport,
  notifyNewLead,
  notifyStatusChange,
} from './notifications';

export type Action =
  | { type: 'add_lead'; lead: Lead; actorId: string | null; now: Date }
  | { type: 'import_leads'; leads: Lead[]; actorId: string; now: Date }
  | { type: 'set_status'; leadId: string; status: LeadStatus; actorId: string; now: Date }
  | { type: 'set_next_contact'; leadId: string; date: string | null }
  | { type: 'add_note'; leadId: string; note: Note }
  | { type: 'assign'; leadId: string; assigneeId: string | null; actorId: string; now: Date }
  | { type: 'mark_all_read'; userId: string }
  | { type: 'mark_read'; id: string }
  | { type: 'set_user'; userId: string }
  | { type: 'sync_due'; now: Date }
  | { type: 'replace_data'; state: AppState };

function updateLead(state: AppState, leadId: string, fn: (lead: Lead) => Lead): AppState {
  return { ...state, leads: state.leads.map((l) => (l.id === leadId ? fn(l) : l)) };
}

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'add_lead': {
      const { lead, actorId, now } = action;
      const added = [...notifyNewLead(lead, actorId, now), ...notifyAssigned(lead, actorId, now)];
      return {
        ...state,
        leads: [lead, ...state.leads],
        notifications: [...added, ...state.notifications],
      };
    }
    case 'import_leads': {
      const { leads, actorId, now } = action;
      return {
        ...state,
        leads: [...leads, ...state.leads],
        notifications: [...notifyImport(leads.length, actorId, now), ...state.notifications],
      };
    }
    case 'set_status': {
      const lead = state.leads.find((l) => l.id === action.leadId);
      if (!lead || lead.status === action.status) return state;
      const added = notifyStatusChange(lead, lead.status, action.status, action.actorId, action.now);
      return {
        ...updateLead(state, lead.id, (l) => changeStatus(l, action.status)),
        notifications: [...added, ...state.notifications],
      };
    }
    case 'set_next_contact':
      return updateLead(state, action.leadId, (l) => setNextContact(l, action.date));
    case 'add_note':
      return updateLead(state, action.leadId, (l) => addNote(l, action.note));
    case 'assign': {
      const lead = state.leads.find((l) => l.id === action.leadId);
      if (!lead || lead.assigneeId === action.assigneeId) return state;
      return {
        ...updateLead(state, lead.id, (l) => ({ ...l, assigneeId: action.assigneeId })),
        notifications: [
          ...notifyAssigned({ ...lead, assigneeId: action.assigneeId }, action.actorId, action.now),
          ...state.notifications,
        ],
      };
    }
    case 'mark_all_read':
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.recipientId === action.userId ? { ...n, read: true } : n,
        ),
      };
    case 'mark_read':
      return {
        ...state,
        notifications: state.notifications.map((n) => (n.id === action.id ? { ...n, read: true } : n)),
      };
    case 'set_user':
      return memberById(action.userId) ? { ...state, currentUserId: action.userId } : state;
    case 'sync_due': {
      const added = dueNotifications(state.leads, state.notifications, action.now);
      return added.length ? { ...state, notifications: [...added, ...state.notifications] } : state;
    }
    case 'replace_data':
      return { ...action.state, currentUserId: state.currentUserId };
  }
}
