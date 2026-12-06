import type { ComponentProps } from 'react';
import type { MaterialCommunityIcons } from '@expo/vector-icons';

/** Farby aplikácie: odtiene modrej + jedna teplá farba na zvýraznenie. */
export const colors = {
  navy: '#0B2545',
  primaryDark: '#13315C',
  primary: '#1E6FD9',
  primaryLight: '#5AA9F0',
  sky: '#DCEBFB',
  background: '#F2F7FD',
  card: '#FFFFFF',
  text: '#0B2545',
  muted: '#5B6B82',
  border: '#D3E1F2',
  danger: '#D64545',
  accent: '#F2A541',
  white: '#FFFFFF',
};

/** Prechod v hlavičkách obrazoviek (tmavomodrá → modrá). */
export const heroGradient = [colors.navy, colors.primaryDark, colors.primary] as const;

export const radius = { sm: 10, md: 14, lg: 20, pill: 999 };

/** Jemný tieň pod kartami (iOS shadow* aj Android elevation). */
export const cardShadow = {
  shadowColor: colors.navy,
  shadowOpacity: 0.08,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
};

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

// Pevná paleta: farba kategórie sa určí z jej id, takže je rovnaká vo všetkých mesiacoch.
// Prvých 9 farieb patrí základným kategóriám (id 1 – 9), ďalšie dostanú vlastné kategórie.
// Prevládajú odtiene modrej, niekoľko teplých farieb pomáha rozlíšiť časti grafu.
const PALETTE = [
  '#1E6FD9', // Vybavenie
  '#F2A541', // Štartovné a súťaže
  '#0B2545', // Tréner a tréningy
  '#5AA9F0', // Členské a poplatky
  '#2BB3A3', // Doprava
  '#7B61FF', // Ubytovanie
  '#4CAF7A', // Strava a doplnky
  '#E35D6A', // Zdravie a regenerácia
  '#93A8C3', // Iné
  '#0E9AA7',
  '#3D5A80',
  '#98C1D9',
  '#EE6C4D',
  '#48CAE4',
  '#6A4C93',
  '#F4D35E',
];

export function getCategoryColor(categoryId: number): string {
  const index = (((categoryId - 1) % PALETTE.length) + PALETTE.length) % PALETTE.length;
  return PALETTE[index];
}

const DEFAULT_ICONS: Record<string, IconName> = {
  vybavenie: 'shoe-sneaker',
  'štartovné a súťaže': 'trophy',
  'tréner a tréningy': 'whistle',
  'členské a poplatky': 'card-account-details',
  doprava: 'car',
  ubytovanie: 'bed',
  'strava a doplnky': 'food-apple',
  'zdravie a regenerácia': 'heart-pulse',
  iné: 'dots-horizontal-circle',
};

/** Športová ikona kategórie podľa názvu; vlastné kategórie majú ikonu štítka. */
export function getCategoryIcon(name: string): IconName {
  return DEFAULT_ICONS[name.trim().toLocaleLowerCase('sk')] ?? 'tag';
}
