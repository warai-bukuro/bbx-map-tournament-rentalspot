import type { EventType, TournamentGrade, RentalChain } from '../types';

export const EVENT_TYPE_COLORS: Record<EventType, string> = {
  'b4store': '#e63946',
  's1': '#f4a261',
  'ambassador': '#2a9d8f',
  'extreme-cup': '#e9c46a',
  'casual-battle': '#457b9d',
  'tour': '#a8dadc',
  'other': '#8ecae6',
  'fan': '#b5838d',
};

export const GRADE_COLORS: Record<TournamentGrade, string> = {
  G3: '#29b6f6',
  G2: '#66bb6a',
  G1: '#ffa726',
  S1: '#e91e8c',
  other: '#78909c',
};

export const TYPE_OVERRIDE_COLORS: Partial<Record<EventType, string>> = {
  ambassador: '#9ccc65',
  'extreme-cup': '#ab47bc',
  'casual-battle': '#78909c',
  tour: '#78909c',
  fan: '#78909c',
  other: '#78909c',
};

export const RENTAL_CHAIN_COLORS: Record<RentalChain, string> = {
  'katsuatsu': '#e63946',
  'kidsland-us': '#f4a261',
  'cote-dazur': '#2a9d8f',
  'beyblade-bar-tokyo': '#e9c46a',
  'katori-jinja': '#78909c',
  'hotel-monday': '#ab47bc',
  'round1-spoccha': '#457b9d',
  'other': '#78909c',
};
