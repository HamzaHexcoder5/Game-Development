export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'] as const;
export const SUITS = ['S', 'H', 'D', 'C'] as const;

export type Rank = (typeof RANKS)[number];
export type Suit = (typeof SUITS)[number];

export function cardRank(card: string): Rank {
  return card.slice(0, -1) as Rank;
}

export function cardSuit(card: string): Suit {
  return card.slice(-1) as Suit;
}

export function makeCard(rank: Rank, suit: Suit): string {
  return `${rank}${suit}`;
}

export interface Rng {
  next(): number;
  state(): number;
}

export function makeRng(seed: number): Rng {
  let a = seed >>> 0;
  const rng: Rng = {
    next() {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    state() {
      return a >>> 0;
    },
  };
  return rng;
}

export function shuffle<T>(list: readonly T[], rng: Rng): T[] {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng.next() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

export function buildDeck(ranks: readonly Rank[] = RANKS, suits: readonly Suit[] = SUITS): string[] {
  const deck: string[] = [];
  for (const s of suits) {
    for (const r of ranks) {
      deck.push(makeCard(r, s));
    }
  }
  return deck;
}

export function randomSeed(): number {
  return (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
}
