import type { ImageSourcePropType } from 'react-native';
import { JACKAROO_IMAGES } from '../assets/jackaroo';
import type { Pad, Team } from './engine/board';

export {
  TEAMS,
  TURN_ORDER,
  NEXT_TURN,
  PARTNER,
  OPPONENTS,
  PAD_OF,
  HOME_HOLES,
  TRACK,
  START_INDEX,
  TRACK_LEN,
  SAFE_PLACES,
  MAX_PROGRESS,
  type Pad,
  type Team,
} from './engine/board';

export type TableMode = 'quick' | 'create' | 'browse' | 'demo';

export type JackarooSession = {
  room: string;
  stake: string;
  code: string;
  mode: TableMode;
};

export type TableMarble = {
  id: string;
  team: Team;
  x: number;
  z: number;
  zone?: 'home' | 'track' | 'safe';
};

export type PlayerInfo = {
  team: Team;
  pad: Pad;
  ar: string;
  en: string;
  short: string;
  avatar: ImageSourcePropType;
  accent: string;
  accentSoft: string;
  plate: [string, string];
  side: 'tl' | 'tr' | 'bl' | 'br';
};

export const PLAYERS: Record<Team, PlayerInfo> = {
  blue: {
    team: 'blue',
    pad: 'green',
    ar: 'طارق',
    en: 'TAREQ',
    short: 'Tareq',
    avatar: JACKAROO_IMAGES.avatars.green,
    accent: '#6DD692',
    accentSoft: '#1F6B43',
    plate: ['#1F6B43', '#0B2E1E'],
    side: 'tl',
  },
  red: {
    team: 'red',
    pad: 'red',
    ar: 'ليلى',
    en: 'LAYLA',
    short: 'Layla',
    avatar: JACKAROO_IMAGES.avatars.red,
    accent: '#F2837C',
    accentSoft: '#8A2B34',
    plate: ['#8A2B34', '#3F121A'],
    side: 'bl',
  },
  green: {
    team: 'green',
    pad: 'yellow',
    ar: 'سلطان',
    en: 'SULTAN',
    short: 'Sultan',
    avatar: JACKAROO_IMAGES.avatars.gold,
    accent: '#F3C867',
    accentSoft: '#8A6526',
    plate: ['#8A6526', '#3F2B0A'],
    side: 'tr',
  },
  gold: {
    team: 'gold',
    pad: 'blue',
    ar: 'أنت',
    en: 'YOU',
    short: 'You',
    avatar: JACKAROO_IMAGES.avatars.blue,
    accent: '#72B6FF',
    accentSoft: '#24589B',
    plate: ['#24589B', '#0E274D'],
    side: 'br',
  },
};

export const PAD_GLOW: Record<Pad, { line: string; soft: string; glow: string }> = {
  green: { line: '#7FF0AC', soft: 'rgba(111,227,154,0.22)', glow: 'rgba(111,227,154,0.92)' },
  yellow: { line: '#FFDF7A', soft: 'rgba(255,212,94,0.24)', glow: 'rgba(255,212,94,0.92)' },
  red: { line: '#FF9A90', soft: 'rgba(255,133,121,0.24)', glow: 'rgba(255,133,121,0.92)' },
  blue: { line: '#8CC8FF', soft: 'rgba(111,176,255,0.24)', glow: 'rgba(111,176,255,0.92)' },
};

export function glowOf(team: Team) {
  return PAD_GLOW[PLAYERS[team].pad];
}

export const SHORT_CALLS: { rank: string; text: string }[] = [
  { rank: 'A', text: 'Out · +1 / +11' },
  { rank: 'K', text: 'Out · +13' },
  { rank: 'Q', text: '+12 spaces' },
  { rank: 'J', text: 'Swap with a rival' },
  { rank: '10', text: '+10 · force burn' },
  { rank: '7', text: '+7 · can split' },
  { rank: '5', text: 'Any track marble +5' },
  { rank: '4', text: 'Back 4' },
  { rank: '2–9', text: '2 · 3 · 6 · 8 · 9' },
];

export const HOW_TO_PLAY: { rank: string; text: string }[] = [
  { rank: 'A', text: 'Bring a marble out of home, or move 1 or 11 spaces.' },
  { rank: 'K', text: 'Bring a marble out of home, or move 13 spaces.' },
  { rank: 'Q', text: 'Move 12 spaces forward.' },
  { rank: 'J', text: "Swap one of your marbles with an opponent's marble on the track." },
  { rank: '10', text: 'Move 10 spaces, or force the next player to burn a card.' },
  { rank: '7', text: 'Move 7, or split the 7 between two of your marbles.' },
  { rank: '5', text: "Move any marble on the track 5 spaces — even an opponent's." },
  { rank: '4', text: 'Move 4 spaces backwards.' },
  { rank: '2…', text: '2, 3, 6, 8 and 9 move that many spaces forward.' },
];

export const TABLE_RULES: { ok: boolean; text: string }[] = [
  { ok: true, text: "Landing on a teammate's marble sends it back to home" },
  { ok: true, text: 'Marbles on their own start square are safe' },
  { ok: true, text: "The 5 can move any marble on the track, even an opponent's" },
  { ok: true, text: 'The 10 can move 10, or force the next player to burn a card' },
  { ok: false, text: 'The King captures every marble it passes' },
  { ok: false, text: 'The Jack can also swap with a teammate' },
  { ok: true, text: 'The 7 can be split between two of your marbles' },
  { ok: true, text: 'The 4 moves backwards' },
  { ok: true, text: 'You must play a card if you have a legal move' },
  { ok: true, text: "Finish your four first, then help move your partner's marbles" },
  { ok: true, text: 'Two neighbouring marbles form a wall — the front one is protected' },
  { ok: true, text: 'The safe zone needs an exact count — no overshoot, no skipping' },
];

export const RULES_INTRO =
  'Two teams of two — partners sit opposite each other. Use your cards to bring your marbles out of home, around the 76-hole track and into your safe zone. The first team to bring all 8 marbles home wins.';

export const RULES_NOTE =
  'Jackaroo has many house rules. These are the rules currently used on this platform and they may be updated.';

export const HOW_TO_PLAY_TEXT = HOW_TO_PLAY.map((r) => `${r.rank} — ${r.text}`);

export const OPEN_ROOMS: {
  id: string;
  name: string;
  code: string;
  stake: string;
  tier: string;
  players: string;
  seats: number;
  ping: string;
  accent: string;
}[] = [
  {
    id: 'majlis',
    name: 'Royal Majlis',
    code: 'NV-2041',
    stake: '25,000',
    tier: 'Royal',
    players: '3 / 4',
    seats: 1,
    ping: '21 ms',
    accent: '#E7BE7A',
  },
  {
    id: 'falcon',
    name: 'Desert Falcon',
    code: 'NV-7718',
    stake: '5,000',
    tier: 'Classic',
    players: '2 / 4',
    seats: 2,
    ping: '18 ms',
    accent: '#F2837C',
  },
  {
    id: 'oasis',
    name: 'Oasis Lounge',
    code: 'NV-3156',
    stake: '1,000',
    tier: 'Casual',
    players: '3 / 4',
    seats: 1,
    ping: '26 ms',
    accent: '#69D69B',
  },
  {
    id: 'sapphire',
    name: 'Sapphire Court',
    code: 'NV-9024',
    stake: '50,000',
    tier: 'High',
    players: '1 / 4',
    seats: 3,
    ping: '32 ms',
    accent: '#6BA8F2',
  },
];

export const GIFT_OPTIONS = [
  { id: 'rose', emoji: '🌹', name: 'Rose', price: '10' },
  { id: 'coffee', emoji: '☕', name: 'Coffee', price: '25' },
  { id: 'falcon', emoji: '🦅', name: 'Falcon', price: '100' },
  { id: 'crown', emoji: '👑', name: 'Crown', price: '500' },
];

export const QUICK_REACTIONS = ['😍', '🤣', '😎', '🤯', '🥳', '🤩'];
