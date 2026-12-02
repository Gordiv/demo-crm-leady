import { createSeedState } from '../data/seed';
import { BOSS_ID, memberById } from '../data/team';
import type { AppState } from '../types';

export const STORAGE_KEY = 'crm-leady-demo-v1';
const USER_KEY = 'crm-leady-demo-user';

type StoredData = Pick<AppState, 'leads' | 'notifications'>;

function isData(value: unknown): value is StoredData {
  const s = value as StoredData | null;
  return !!s && Array.isArray(s.leads) && Array.isArray(s.notifications);
}

export function parseStored(raw: string | null): StoredData | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return isData(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

// role per tab (form and CRM tabs must not overwrite each other)
function loadUserId(): string {
  try {
    const id = sessionStorage.getItem(USER_KEY);
    return id && memberById(id) ? id : BOSS_ID;
  } catch {
    return BOSS_ID;
  }
}

export function loadState(now: Date): AppState {
  let data: StoredData | null = null;
  try {
    data = parseStored(localStorage.getItem(STORAGE_KEY));
  } catch {
    // storage fallback
  }
  const base = data ?? createSeedState(now);
  return { leads: base.leads, notifications: base.notifications, currentUserId: loadUserId() };
}

export function saveState(state: AppState): void {
  try {
    const data: StoredData = { leads: state.leads, notifications: state.notifications };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    sessionStorage.setItem(USER_KEY, state.currentUserId);
  } catch {
    // storage fallback
  }
}
