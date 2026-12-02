export const STATUSES = ['nowy', 'kontakt', 'oferta', 'umowa'] as const;
export type LeadStatus = (typeof STATUSES)[number];

export type LeadSource = 'formularz' | 'telefon' | 'import';

export type Role = 'handlowiec' | 'szef';

export interface TeamMember {
  id: string;
  name: string;
  role: Role;
  email: string;
  phone: string;
}

export interface Note {
  id: string;
  authorName: string;
  createdAt: string; // ISO timestamp
  text: string;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  status: LeadStatus;
  source: LeadSource;
  assigneeId: string | null;
  nextContact: string | null; // YYYY-MM-DD
  notes: Note[];
  createdAt: string; // ISO timestamp
}

export type NotificationType =
  | 'new_lead'
  | 'assigned'
  | 'contact_soon'
  | 'contact_overdue'
  | 'status_changed';

export interface AppNotification {
  id: string;
  type: NotificationType;
  leadId: string | null; // null for the Excel import summary
  recipientId: string;
  createdAt: string; // ISO timestamp
  text: string;
  read: boolean;
}

export interface AppState {
  leads: Lead[];
  notifications: AppNotification[];
  currentUserId: string;
}
