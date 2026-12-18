import { START_INDEX, TEAMS, TRACK_LEN, type Team } from '../board';
import { buildDeck } from '../cards';
import { RULESET } from '../rules';
import type { Card, GameState, LegalAction, Marble } from '../types';

export function cellAt(owner: Team, cell: number): number {
  return (cell - START_INDEX[owner] + TRACK_LEN) % TRACK_LEN;
}

export type Placement =
  | { zone: 'home'; slot?: number }
  | { zone: 'track'; progress?: number; cell?: number }
  | { zone: 'safe'; place: number; slot?: number };

export function buildMarbles(placed: Record<string, Placement> = {}): Marble[] {
  const out: Marble[] = [];
  for (const team of TEAMS) {
    for (let i = 0; i < 4; i += 1) {
      const id = `${team}-${i}`;
      const p = placed[id];
      if (!p || p.zone === 'home') {
        const slot = p && p.zone === 'home' && p.slot !== undefined ? p.slot : i;
        out.push({ id, owner: team, zone: 'home', progress: -1, slot });
      } else if (p.zone === 'safe') {
        out.push({
          id,
          owner: team,
          zone: 'safe',
          progress: 76 + p.place - 1,
          slot: p.slot ?? p.place - 1,
        });
      } else {
        const progress = p.progress !== undefined ? p.progress : cellAt(team, p.cell ?? 0);
        out.push({ id, owner: team, zone: 'track', progress, slot: -1 });
      }
    }
  }
  return out;
}

export function testState(opts: {
  marbles?: Marble[];
  hands?: Partial<Record<Team, Card[]>>;
  turn?: Team;
  stock?: Card[];
  discard?: Card[];
  forceBurn?: Team | null;
  starter?: Team;
  dealNumber?: number;
  rngState?: number;
}): GameState {
  const hands: Record<Team, Card[]> = {
    gold: [],
    red: [],
    blue: [],
    green: [],
    ...opts.hands,
  };
  const used = new Set<Card>([
    ...hands.gold,
    ...hands.red,
    ...hands.blue,
    ...hands.green,
  ]);
  const discard = opts.discard ?? [];
  const discarded = new Set<Card>(discard);
  const stock =
    opts.stock ??
    buildDeck(RULESET.deck.ranks, RULESET.deck.suits).filter((c) => !used.has(c) && !discarded.has(c));
  const turn = opts.turn ?? 'gold';
  return {
    rulesetId: RULESET.id,
    seed: 1,
    rngState: opts.rngState ?? 12345,
    dealNumber: opts.dealNumber ?? 1,
    starter: opts.starter ?? 'gold',
    turn,
    phase: 'AWAITING_ACTION',
    players: {
      gold: { id: 'gold', hand: hands.gold },
      red: { id: 'red', hand: hands.red },
      blue: { id: 'blue', hand: hands.blue },
      green: { id: 'green', hand: hands.green },
    },
    marbles: opts.marbles ?? buildMarbles(),
    stock,
    discard,
    forceBurn: opts.forceBurn ?? null,
    turnCount: 0,
    winner: null,
  };
}

export function actionsFor(actions: LegalAction[], card: string): LegalAction[] {
  return actions.filter((a) => a.card === card);
}

export function pick<T extends LegalAction>(
  actions: LegalAction[],
  pred: (a: LegalAction) => boolean,
): T {
  const found = actions.find(pred);
  if (!found) throw new Error('Action not found');
  return found as T;
}
