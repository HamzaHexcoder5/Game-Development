import { RANKS, SUITS, type Rank } from './cards';
import { HOME_HOLES_PX, START_INDEX, TRACK_PX, TRACK_LEN } from './board';

export const RULESET = {
  id: 'agk-classic',
  name: 'AGK Classic',
  handSize: 5,
  deck: { ranks: RANKS, suits: SUITS, copies: 1, size: 52 },
  turnSeconds: 30,
  trackLength: TRACK_LEN,
  safePlaces: 4,
  walls: true,
  protectOwnStart: true,
  captureOwnAndPartner: true,
  exactCountOnly: true,
  ace: { enter: true, steps: [1, 11] },
  king: { enter: true, steps: [13] },
  queen: { steps: [12] },
  jack: { swap: true, opponentsOnly: true },
  ten: { steps: [10], forceBurn: true },
  seven: { steps: [7], split: true },
  five: { steps: [5], anyTrackMarble: true, canDeliverOpponentHome: false },
  four: { steps: [4], backward: true, wrapsFromStart: true, leavesSafeZone: false },
  helper: { enabled: true, movePartnerOnlyAfterAllSafe: true },
  burn: { allWhenStuckAtHome: true },
} as const;

export const CARD_GUIDE: Record<Rank, { title: string; rule: string; short: string; call: string }> = {
  A: {
    title: 'Ace',
    rule: 'Bring a marble out, or move 1 or 11 spaces.',
    short: 'Out · +1 / +11',
    call: 'Out, +1 or +11',
  },
  K: {
    title: 'King',
    rule: 'Bring a marble out, or move 13 spaces.',
    short: 'Out · +13',
    call: 'Out or +13',
  },
  Q: {
    title: 'Queen',
    rule: 'Move 12 spaces forward.',
    short: '+12 spaces',
    call: 'Move 12',
  },
  J: {
    title: 'Jack',
    rule: "Swap one of your track marbles with an opponent's track marble.",
    short: 'Swap marbles',
    call: 'Swap with a rival',
  },
  '10': {
    title: 'Ten',
    rule: 'Move 10 spaces, or force the next player to burn a card.',
    short: '+10 · force burn',
    call: 'Move 10 or force a burn',
  },
  '7': {
    title: 'Seven',
    rule: 'Move 7 with one marble, or split the 7 between two of your marbles.',
    short: '+7 · can split',
    call: 'Move 7 or split',
  },
  '5': {
    title: 'Five',
    rule: "Move any marble on the track 5 spaces — yours, your partner's or an opponent's.",
    short: 'Any marble +5',
    call: 'Any track marble +5',
  },
  '4': {
    title: 'Four',
    rule: 'Move 4 spaces backwards.',
    short: 'Back 4',
    call: 'Move 4 back',
  },
  '2': { title: 'Two', rule: 'Move 2 spaces forward.', short: '+2 spaces', call: 'Move 2' },
  '3': { title: 'Three', rule: 'Move 3 spaces forward.', short: '+3 spaces', call: 'Move 3' },
  '6': { title: 'Six', rule: 'Move 6 spaces forward.', short: '+6 spaces', call: 'Move 6' },
  '8': { title: 'Eight', rule: 'Move 8 spaces forward.', short: '+8 spaces', call: 'Move 8' },
  '9': { title: 'Nine', rule: 'Move 9 spaces forward.', short: '+9 spaces', call: 'Move 9' },
};

export const MOVEMENT_STEPS: Record<Rank, number[]> = {
  A: [1, 11],
  '2': [2],
  '3': [3],
  '4': [-4],
  '5': [5],
  '6': [6],
  '7': [7],
  '8': [8],
  '9': [9],
  '10': [10],
  J: [],
  Q: [12],
  K: [13],
};

export const BOARD_GEOMETRY = {
  homeHolesPx: HOME_HOLES_PX,
  trackPx: TRACK_PX,
  startIndex: START_INDEX,
} as const;
