import {
  PARTNER,
  SAFE_START,
  SIDE_OF,
  START_INDEX,
  TRACK_LEN,
  type Team,
} from './board';
import { buildDeck, cardRank, type Rank } from './cards';
import { applyUnchecked } from './game';
import {
  absCell,
  computeProtections,
  controlledOwner,
  getLegalActions,
  isProtected,
  simulateMove,
} from './moves';
import { MOVEMENT_STEPS, RULESET } from './rules';
import type { Card, GameEvent, GameState, LegalAction, Marble } from './types';

export type BotProfileId = 'aggressive' | 'defensive' | 'balanced' | 'risky' | 'strategic';

export type BotWeights = {
  progress: number;
  capture: number;
  ownLoss: number;
  safeBonus: number;
  threat: number;
  enter: number;
  safeOrder: number;
  baseBlock: number;
  wallBonus: number;
  synergy: number;
  forceBurn: number;
  splitBonus: number;
  swapGain: number;
  mobility: number;
  noise: number;
  slip: number;
};

export type BotProfile = {
  id: BotProfileId;
  label: string;
  weights: BotWeights;
  thinkMs: [number, number];
};

export const BOT_PROFILES: Record<BotProfileId, BotProfile> = {
  aggressive: {
    id: 'aggressive',
    label: 'Aggressive',
    weights: {
      progress: 1.02,
      capture: 1.5,
      ownLoss: 1.6,
      safeBonus: 14,
      threat: 0.85,
      enter: 2.6,
      safeOrder: 1.0,
      baseBlock: 1.2,
      wallBonus: 1.5,
      synergy: 0.75,
      forceBurn: 8,
      splitBonus: 2.5,
      swapGain: 1.5,
      mobility: 2.6,
      noise: 2.6,
      slip: 0.09,
    },
    thinkMs: [650, 1150],
  },
  defensive: {
    id: 'defensive',
    label: 'Defensive',
    weights: {
      progress: 0.96,
      capture: 0.95,
      ownLoss: 1.9,
      safeBonus: 16,
      threat: 1.8,
      enter: 3.4,
      safeOrder: 1.35,
      baseBlock: 2.4,
      wallBonus: 2.4,
      synergy: 0.95,
      forceBurn: 6.5,
      splitBonus: 1.4,
      swapGain: 0.9,
      mobility: 3.2,
      noise: 2.0,
      slip: 0.05,
    },
    thinkMs: [1000, 1700],
  },
  balanced: {
    id: 'balanced',
    label: 'Balanced',
    weights: {
      progress: 1.0,
      capture: 1.12,
      ownLoss: 1.7,
      safeBonus: 15,
      threat: 1.2,
      enter: 2.9,
      safeOrder: 1.2,
      baseBlock: 1.6,
      wallBonus: 1.8,
      synergy: 1.0,
      forceBurn: 8.5,
      splitBonus: 2.0,
      swapGain: 1.2,
      mobility: 2.9,
      noise: 2.8,
      slip: 0.07,
    },
    thinkMs: [850, 1450],
  },
  risky: {
    id: 'risky',
    label: 'Risk-taker',
    weights: {
      progress: 1.14,
      capture: 1.24,
      ownLoss: 1.25,
      safeBonus: 13,
      threat: 0.62,
      enter: 2.3,
      safeOrder: 0.95,
      baseBlock: 0.9,
      wallBonus: 1.0,
      synergy: 0.85,
      forceBurn: 7,
      splitBonus: 3.0,
      swapGain: 1.9,
      mobility: 2.4,
      noise: 4.2,
      slip: 0.12,
    },
    thinkMs: [600, 1050],
  },
  strategic: {
    id: 'strategic',
    label: 'Strategic',
    weights: {
      progress: 1.02,
      capture: 1.1,
      ownLoss: 1.75,
      safeBonus: 17,
      threat: 1.35,
      enter: 3.2,
      safeOrder: 1.7,
      baseBlock: 1.9,
      wallBonus: 2.1,
      synergy: 1.5,
      forceBurn: 10,
      splitBonus: 1.8,
      swapGain: 1.35,
      mobility: 3.0,
      noise: 1.4,
      slip: 0.04,
    },
    thinkMs: [1050, 1900],
  },
};

export function botProfileFor(player: Team): BotProfileId {
  if (player === 'blue') return 'strategic';
  if (player === 'red') return 'aggressive';
  return 'defensive';
}

export function botThinkMs(profileId: BotProfileId, rng: () => number): number {
  const [lo, hi] = BOT_PROFILES[profileId].thinkMs;
  return Math.round(lo + rng() * (hi - lo));
}

const FORWARD_RANKS: Record<number, Rank[]> = {
  1: ['A'],
  2: ['2'],
  3: ['3'],
  5: ['5'],
  6: ['6'],
  7: ['7'],
  8: ['8'],
  9: ['9'],
  10: ['10'],
  11: ['A'],
  12: ['Q'],
  13: ['K'],
};

type UnseenPool = { total: number; byRank: Map<Rank, number> };

function unseenPool(state: GameState, player: Team): UnseenPool {
  const seen = new Set<Card>([...state.players[player].hand, ...state.discard]);
  const byRank = new Map<Rank, number>();
  let total = 0;
  for (const c of buildDeck(RULESET.deck.ranks, RULESET.deck.suits)) {
    if (seen.has(c)) continue;
    const r = cardRank(c);
    byRank.set(r, (byRank.get(r) ?? 0) + 1);
    total += 1;
  }
  return { total, byRank };
}

function chanceToHold(poolTotal: number, hits: number, draws: number): number {
  if (hits <= 0 || draws <= 0 || poolTotal <= 0) return 0;
  const drawsN = Math.min(draws, poolTotal);
  if (hits >= poolTotal) return 1;
  let pNone = 1;
  for (let i = 0; i < drawsN; i += 1) {
    const avail = poolTotal - hits - i;
    if (avail <= 0) {
      pNone = 0;
      break;
    }
    pNone *= avail / (poolTotal - i);
  }
  return 1 - pNone;
}

function captureThreat(
  state: GameState,
  side: Set<Team>,
  m: Marble,
  pool: UnseenPool,
): number {
  const cell = absCell(m);
  let best = 0;
  for (const o of state.marbles) {
    if (o.zone !== 'track' || side.has(o.owner)) continue;
    const handCount = state.players[o.owner].hand.length;
    if (handCount <= 0) continue;
    const d = (cell - absCell(o) + TRACK_LEN) % TRACK_LEN;
    let hits = 0;
    if (d >= 1 && d <= 13) {
      for (const r of FORWARD_RANKS[d] ?? []) hits += pool.byRank.get(r) ?? 0;
    }
    if (d === TRACK_LEN - 4) hits += pool.byRank.get('4') ?? 0;
    if (hits <= 0) continue;
    const p = chanceToHold(pool.total, hits, handCount);
    if (p > best) best = p;
  }
  return best;
}

function trackValue(m: Marble, w: BotWeights): number {
  if (m.zone === 'home') return 0;
  if (m.zone === 'safe') return 132 + (m.progress - SAFE_START) * 1.6;
  return m.progress * 1.3 * w.progress + (m.progress === 0 ? 4 : 0);
}

export function cardUtility(card: Card, state: GameState, player: Team): number {
  const rank = cardRank(card);
  const controller = controlledOwner(state, player);
  const mine = state.marbles.filter((m) => m.owner === controller);
  const atHome = mine.filter((m) => m.zone === 'home').length;
  const onBoard = mine.filter((m) => m.zone !== 'home');
  let util = 1;
  if (rank === 'A') util = atHome > 0 ? 7 : 5.2;
  else if (rank === 'K') util = atHome > 0 ? 6.4 : 1.2;
  else if (rank === 'Q') util = onBoard.length ? 4.2 : 0.6;
  else if (rank === 'J') util = onBoard.length ? 3.8 : 0.6;
  else if (rank === '10') util = onBoard.length ? 4.4 : 1.2;
  else if (rank === '7') util = onBoard.length ? 4.8 : 0.6;
  else if (rank === '5') util = 3.4;
  else if (rank === '4') util = 4.4;
  else util = onBoard.length ? 2 + Number(rank) * 0.16 : 0.5;
  for (const s of MOVEMENT_STEPS[rank]) {
    if (mine.some((m) => m.zone !== 'home' && simulateMove(state.marbles, m.id, s))) {
      util += 2.6;
      break;
    }
  }
  return util;
}

export function evaluateState(state: GameState, player: Team, w: BotWeights): number {
  const side = new Set<Team>([player, PARTNER[player]]);
  const controller = controlledOwner(state, player);
  const prot = computeProtections(state.marbles);
  const pool = unseenPool(state, player);
  const marbles = state.marbles;
  const hand = state.players[player].hand;
  let score = 0;

  const ownGroup = marbles.filter((m) => m.owner === controller);
  const outside = ownGroup.filter((m) => m.zone !== 'safe').length;

  for (const m of marbles) {
    const own = side.has(m.owner);
    const v = trackValue(m, w);
    score += own ? v : -v;
  }

  score += w.mobility * ownGroup.filter((m) => m.zone !== 'home').length;

  for (const m of marbles) {
    if (m.zone !== 'track') continue;
    const ownSide = side.has(m.owner);
    const shielded = isProtected(prot, m.id);
    if (ownSide) {
      if (!shielded) {
        const risk = captureThreat(state, side, m, pool);
        const value = m.progress * 1.3 + 6;
        score -= risk * (value + 16) * w.threat;
      }
      if (m.owner === controller) {
        if (prot.base.has(m.id)) score += w.baseBlock;
        else if (prot.wall.has(m.id)) score += w.wallBonus;
      }
      if (m.owner === controller) {
        let matches = 0;
        for (const card of hand) {
          for (const s of MOVEMENT_STEPS[cardRank(card)]) {
            if (simulateMove(marbles, m.id, s)) {
              matches += 1;
              break;
            }
          }
        }
        score += w.synergy * matches * 0.55;
      }
    } else if (!shielded) {
      let setup = 0;
      for (const myM of ownGroup) {
        if (myM.zone !== 'track') continue;
        const d = (absCell(m) - absCell(myM) + TRACK_LEN) % TRACK_LEN;
        let canHit = false;
        for (const card of hand) {
          const rank = cardRank(card);
          for (const s of MOVEMENT_STEPS[rank]) {
            if (s === d) canHit = true;
          }
        }
        if (d === 4 && hand.some((c) => cardRank(c) === '4')) canHit = false;
        if (canHit) {
          setup += 1;
          break;
        }
      }
      if (setup > 0) {
        score += (2.4 + (m.progress * 0.09)) * w.capture;
      }
    }
  }

  for (const m of ownGroup) {
    if (m.zone !== 'safe' || outside === 0) continue;
    const depth = m.progress - SAFE_START;
    score -= w.safeOrder * (3 - depth);
  }

  return score;
}

function cellProgress(owner: Team, cell: number): number {
  return (cell - START_INDEX[owner] + TRACK_LEN) % TRACK_LEN;
}

export function eventBonus(events: GameEvent[], player: Team, w: BotWeights, next: GameState): number {
  const side = new Set<Team>([player, PARTNER[player]]);
  let bonus = 0;
  for (const e of events) {
    if (e.type === 'CAPTURE') {
      const p = e.from.zone === 'track' ? cellProgress(e.owner, e.from.cell) : 0;
      const val = 14 + p * 1.45;
      if (side.has(e.owner)) bonus -= val * w.ownLoss;
      else bonus += val * w.capture;
    } else if (e.type === 'SAFE') {
      if (side.has(e.owner)) bonus += w.safeBonus + (e.place === 4 ? 6 : 0);
    } else if (e.type === 'MOVE' && e.mode === 'enter') {
      const outCount = next.marbles.filter((m) => m.owner === e.owner && m.zone !== 'home').length;
      const mult = outCount <= 1 ? 3.2 : outCount === 2 ? 2.4 : outCount === 3 ? 1.0 : 0.4;
      bonus += w.enter * mult;
    } else if (e.type === 'SWAP') {
      const minePart = side.has(e.a.owner) ? e.a : side.has(e.b.owner) ? e.b : null;
      if (minePart && minePart.from.zone === 'track' && minePart.to.zone === 'track') {
        const gain = cellProgress(minePart.owner, minePart.to.cell) - cellProgress(minePart.owner, minePart.from.cell);
        bonus += gain * 1.15 * (gain >= 0 ? w.swapGain : w.ownLoss);
      }
    } else if (e.type === 'PLAYER_FINISHED') {
      bonus += side.has(e.player) ? 18 : -18;
    } else if (e.type === 'FORCED_BURN') {
      if (side.has(e.victim)) bonus -= 70;
      else bonus += w.forceBurn * (1.2 + next.players[e.victim].hand.length * 0.35);
    } else if (e.type === 'BURNED') {
      if (e.player === player) {
        const keep = e.cards.reduce((acc, c) => acc + cardUtility(c, next, player), 0);
        bonus -= keep * 0.9;
      }
    } else if (e.type === 'GAME_OVER') {
      bonus += e.winner === SIDE_OF[player] ? 100000 : -100000;
    }
  }
  return bonus;
}

export type BotChoice = { action: LegalAction; score: number };

export function chooseBotAction(
  state: GameState,
  profileId: BotProfileId,
  rng: () => number,
): BotChoice | null {
  const legal = getLegalActions(state);
  if (!legal.length) return null;
  const base = BOT_PROFILES[profileId].weights;
  const player = state.turn;
  if (legal.length === 1) return { action: legal[0], score: 0 };
  const mood = 0.82 + rng() * 0.36;
  const w: BotWeights = {
    ...base,
    capture: base.capture * mood,
    threat: base.threat * (1.66 - mood),
  };
  const scored: BotChoice[] = [];
  for (const action of legal) {
    const res = applyUnchecked(state, action);
    if (!res.ok) continue;
    let score = evaluateState(res.state, player, w) + eventBonus(res.events, player, w, res.state);
    if (action.kind === 'split') score += w.splitBonus;
    score += (rng() - 0.5) * w.noise;
    scored.push({ action, score });
  }
  if (!scored.length) return null;
  scored.sort((a, b) => b.score - a.score);
  if (scored.length > 1 && rng() < w.slip) {
    const best = scored[0].score;
    const margin = Math.max(5, Math.abs(best) * 0.05);
    const near = scored.slice(0, Math.min(3, scored.length)).filter((s) => s.score >= best - margin);
    if (near.length > 1) {
      const idx = 1 + Math.floor(rng() * (near.length - 1));
      return near[idx];
    }
  }
  return scored[0];
}
