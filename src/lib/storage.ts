import { createSeedState } from '../data/seed';
import { memberById } from '../data/team';
import type { AppState } from '../types';

export const STORAGE_KEY = 'crm-leady-demo-v1';

function isState(value: unknown): value is AppState {
  const s = value as AppState | null;
  return !!s && Array.isArray(s.leads) && Array.isArray(s.notifications) && !!memberById(s.currentUserId);
}

export function parseStored(raw: string | null): AppState | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return isState(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function loadState(now: Date): AppState {
  try {
    return parseStored(localStorage.getItem(STORAGE_KEY)) ?? createSeedState(now);
  } catch {
    return createSeedState(now);
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage may be full or blocked; the demo keeps working in memory.
  }
}
