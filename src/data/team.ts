import type { TeamMember } from '../types';

export const BOSS_ID = 'u-szef';

// Fictional team: three salespeople and one manager.
export const TEAM: TeamMember[] = [
  { id: 'u-anna', name: 'Anna Kowalska', role: 'handlowiec', email: 'anna.kowalska@energo-doradca.example', phone: '+48 600 100 201' },
  { id: 'u-piotr', name: 'Piotr Zieliński', role: 'handlowiec', email: 'piotr.zielinski@energo-doradca.example', phone: '+48 600 100 202' },
  { id: 'u-marta', name: 'Marta Lewandowska', role: 'handlowiec', email: 'marta.lewandowska@energo-doradca.example', phone: '+48 600 100 203' },
  { id: BOSS_ID, name: 'Tomasz Wójcik', role: 'szef', email: 'tomasz.wojcik@energo-doradca.example', phone: '+48 600 100 200' },
];

export const SALESPEOPLE = TEAM.filter((m) => m.role === 'handlowiec');

export function memberById(id: string | null): TeamMember | undefined {
  return TEAM.find((m) => m.id === id);
}
