import {
  MARBLES_PER_PLAYER,
  NEXT_TURN,
  SAFE_PLACES,
  SAFE_START,
  SIDE_OF,
  TEAMS,
  TRACK_LEN,
  TURN_ORDER,
  type Team,
} from './board';
import { buildDeck, makeRng, randomSeed, shuffle, type Rank } from './cards';
import {
  actionKey,
  absCell,
  getLegalActions,
  isFinished,
  makeEnterOutcome,
  simulateMove,
  swapOutcome,
} from './moves';
import { RULESET } from './rules';
import type {
  ApplyResult,
  Card,
  GameEvent,
  GameState,
  LegalAction,
  Marble,
  MovePart,
} from './types';

export function makeInitialMarbles(): Marble[] {
  const out: Marble[] = [];
  for (const team of TEAMS) {
    for (let i = 0; i < MARBLES_PER_PLAYER; i += 1) {
      out.push({ id: `${team}-${i}`, owner: team, zone: 'home', progress: -1, slot: i });
    }
  }
  return out;
}

function seatsFrom(starter: Team): Team[] {
  const order: Team[] = [];
  let cur = starter;
  for (let i = 0; i < TEAMS.length; i += 1) {
    order.push(cur);
    cur = NEXT_TURN[cur];
  }
  return order;
}

function roundRobinDeal(
  deck: Card[],
  starter: Team,
): { hands: Record<Team, Card[]>; stock: Card[] } {
  const pool = deck.slice();
  const hands: Record<Team, Card[]> = { blue: [], red: [], green: [], gold: [] };
  const order = seatsFrom(starter);
  for (let r = 0; r < RULESET.handSize; r += 1) {
    for (const seat of order) {
      const card = pool.pop();
      if (card === undefined) break;
      hands[seat].push(card);
    }
  }
  return { hands, stock: pool };
}

export function createGame(opts: { seed?: number; starter?: Team } = {}): GameState {
  const seed = (opts.seed ?? randomSeed()) >>> 0;
  const starter = opts.starter ?? 'gold';
  const rng = makeRng(seed);
  const deck = shuffle(buildDeck(RULESET.deck.ranks, RULESET.deck.suits), rng);
  const { hands, stock } = roundRobinDeal(deck, starter);
  return {
    rulesetId: RULESET.id,
    seed,
    rngState: rng.state(),
    dealNumber: 1,
    starter,
    turn: starter,
    phase: 'AWAITING_ACTION',
    players: {
      blue: { id: 'blue', hand: hands.blue },
      red: { id: 'red', hand: hands.red },
      green: { id: 'green', hand: hands.green },
      gold: { id: 'gold', hand: hands.gold },
    },
    marbles: makeInitialMarbles(),
    stock,
    discard: [],
    forceBurn: null,
    turnCount: 0,
    winner: null,
  };
}

export function sidePlayers(side: 'gold' | 'red'): Team[] {
  return TURN_ORDER.filter((p) => SIDE_OF[p] === side);
}

export function winnerOf(marbles: Marble[]): 'gold' | 'red' | null {
  for (const side of ['gold', 'red'] as const) {
    if (sidePlayers(side).every((p) => isFinished(marbles, p))) return side;
  }
  return null;
}

export function safeCount(marbles: Marble[], owner: Team): number {
  let n = 0;
  for (const m of marbles) if (m.owner === owner && m.zone === 'safe') n += 1;
  return n;
}

function removeCard(hand: Card[], card: Card): Card[] {
  const i = hand.indexOf(card);
  if (i < 0) return hand.slice();
  return [...hand.slice(0, i), ...hand.slice(i + 1)];
}

type Push = (e: GameEvent) => void;

function emitOutcome(
  push: Push,
  out: NonNullable<ReturnType<typeof simulateMove>> | NonNullable<ReturnType<typeof makeEnterOutcome>>,
  player: Team,
  mode: 'enter' | 'walk' | 'back',
  safeArrivals: { owner: Team }[],
) {
  push({ type: 'MOVE', marbleId: out.marbleId, owner: out.owner, from: out.from, to: out.to, route: out.route, mode });
  if (out.captured) {
    push({ type: 'CAPTURE', marbleId: out.captured.marbleId, owner: out.captured.owner, by: player, from: out.captured.from, to: out.captured.to });
  }
  if (out.safeArrival) {
    safeArrivals.push({ owner: out.safeArrival.owner });
    push({ type: 'SAFE', marbleId: out.safeArrival.marbleId, owner: out.safeArrival.owner, place: out.safeArrival.place, slot: out.safeArrival.slot });
  }
}

export function applyUnchecked(state: GameState, action: LegalAction): ApplyResult {
  if (state.phase !== 'AWAITING_ACTION') return { ok: false, error: 'Game is over' };
  const player = state.turn;
  if (action.player !== player) return { ok: false, error: 'Not your turn' };
  const hand = state.players[player].hand;
  if (action.kind !== 'burnAll' && !hand.includes(action.card)) {
    return { ok: false, error: 'Card is not in hand' };
  }

  const events: GameEvent[] = [];
  const push: Push = (e) => events.push(e);
  const safeArrivals: { owner: Team }[] = [];
  let marbles: Marble[] = state.marbles;
  let forceBurn: Team | null = state.forceBurn;
  let nextHand = hand;
  let cardsToDiscard: Card[] = [];

  const playCard = (card: Card, kind: LegalAction['kind']) => {
    push({ type: 'CARD_PLAYED', player, card, actionKind: kind });
    nextHand = removeCard(nextHand, card);
    cardsToDiscard = [card];
  };

  switch (action.kind) {
    case 'enter': {
      const out = makeEnterOutcome(marbles, action.marbleId);
      if (!out) return { ok: false, error: 'Illegal enter' };
      playCard(action.card, 'enter');
      emitOutcome(push, out, player, 'enter', safeArrivals);
      marbles = out.marbles;
      break;
    }
    case 'walk': {
      const out = simulateMove(marbles, action.marbleId, action.steps);
      if (!out) return { ok: false, error: 'Illegal walk' };
      playCard(action.card, 'walk');
      emitOutcome(push, out, player, 'walk', safeArrivals);
      marbles = out.marbles;
      break;
    }
    case 'back': {
      const out = simulateMove(marbles, action.marbleId, -action.steps);
      if (!out) return { ok: false, error: 'Illegal back move' };
      playCard(action.card, 'back');
      emitOutcome(push, out, player, 'back', safeArrivals);
      marbles = out.marbles;
      break;
    }
    case 'split': {
      const [p1, p2]: [MovePart, MovePart] = action.parts;
      const o1 = simulateMove(marbles, p1.marbleId, p1.steps);
      if (!o1) return { ok: false, error: 'Illegal split (first)' };
      const o2 = simulateMove(o1.marbles, p2.marbleId, p2.steps);
      if (!o2) return { ok: false, error: 'Illegal split (second)' };
      playCard(action.card, 'split');
      emitOutcome(push, o1, player, 'walk', safeArrivals);
      emitOutcome(push, o2, player, 'walk', safeArrivals);
      marbles = o2.marbles;
      break;
    }
    case 'swap': {
      const sw = swapOutcome(marbles, action.marbleId, action.targetId);
      if (!sw) return { ok: false, error: 'Illegal swap' };
      playCard(action.card, 'swap');
      push({ type: 'SWAP', a: sw.a, b: sw.b });
      marbles = sw.marbles;
      break;
    }
    case 'forceBurn': {
      const victim = NEXT_TURN[player];
      if (state.players[victim].hand.length === 0) return { ok: false, error: 'No player to burn' };
      playCard(action.card, 'forceBurn');
      forceBurn = victim;
      push({ type: 'FORCED_BURN', by: player, victim });
      break;
    }
    case 'burn': {
      nextHand = removeCard(nextHand, action.card);
      cardsToDiscard = [action.card];
      if (state.forceBurn === player) forceBurn = null;
      push({ type: 'BURNED', player, cards: [action.card], reason: state.forceBurn === player ? 'forced' : 'stuck' });
      break;
    }
    case 'burnAll': {
      cardsToDiscard = hand.slice();
      nextHand = [];
      push({ type: 'BURNED', player, cards: cardsToDiscard.slice(), reason: 'home' });
      break;
    }
    default:
      return { ok: false, error: 'Unknown action' };
  }

  for (const arrival of safeArrivals) {
    if (!isFinished(state.marbles, arrival.owner) && isFinished(marbles, arrival.owner)) {
      push({ type: 'PLAYER_FINISHED', player: arrival.owner });
    }
  }

  const winner = winnerOf(marbles);
  const discard = [...state.discard, ...cardsToDiscard];
  const players = {
    ...state.players,
    [player]: { ...state.players[player], hand: nextHand },
  };

  if (winner) {
    push({ type: 'GAME_OVER', winner, winningTeam: sidePlayers(winner) });
    return {
      ok: true,
      events,
      state: {
        ...state,
        players,
        marbles,
        discard,
        forceBurn,
        turnCount: state.turnCount + 1,
        phase: 'GAME_OVER',
        winner,
      },
    };
  }

  const allEmpty = TEAMS.every((t) => players[t].hand.length === 0);
  if (allEmpty) {
    const rng = makeRng(state.rngState);
    const pool = shuffle([...state.stock, ...discard], rng);
    const newStarter = NEXT_TURN[state.starter];
    const { hands, stock } = roundRobinDeal(pool, newStarter);
    push({ type: 'DEAL', dealNumber: state.dealNumber + 1, starter: newStarter });
    return {
      ok: true,
      events,
      state: {
        ...state,
        players: {
          blue: { id: 'blue', hand: hands.blue },
          red: { id: 'red', hand: hands.red },
          green: { id: 'green', hand: hands.green },
          gold: { id: 'gold', hand: hands.gold },
        },
        marbles,
        stock,
        discard: [],
        forceBurn: null,
        rngState: rng.state(),
        dealNumber: state.dealNumber + 1,
        starter: newStarter,
        turn: newStarter,
        turnCount: state.turnCount + 1,
      },
    };
  }

  let next = NEXT_TURN[player];
  for (let i = 0; i < TEAMS.length && players[next].hand.length === 0; i += 1) {
    next = NEXT_TURN[next];
  }
  push({ type: 'TURN_CHANGED', player: next });
  return {
    ok: true,
    events,
    state: {
      ...state,
      players,
      marbles,
      discard,
      forceBurn,
      turn: next,
      turnCount: state.turnCount + 1,
    },
  };
}

export function applyAction(state: GameState, action: LegalAction): ApplyResult {
  const legal = getLegalActions(state);
  const key = actionKey(action);
  const match = legal.find((a) => actionKey(a) === key);
  if (!match) return { ok: false, error: 'Illegal action' };
  return applyUnchecked(state, match);
}

export function checkInvariants(state: GameState): string[] {
  const problems: string[] = [];
  const seenCards = new Set<Card>();
  const allCards: Card[] = [
    ...state.stock,
    ...state.discard,
    ...TEAMS.flatMap((t) => state.players[t].hand),
  ];
  for (const c of allCards) {
    if (seenCards.has(c)) problems.push(`Duplicate card ${c}`);
    seenCards.add(c);
    const rank = c.slice(0, -1);
    const suit = c.slice(-1);
    if (!(RULESET.deck.ranks as readonly string[]).includes(rank as Rank)) problems.push(`Bad rank ${c}`);
    if (!(RULESET.deck.suits as readonly string[]).includes(suit)) problems.push(`Bad suit ${c}`);
  }
  if (allCards.length !== RULESET.deck.size) {
    problems.push(`Card count ${allCards.length} !== ${RULESET.deck.size}`);
  }
  if (state.marbles.length !== TEAMS.length * MARBLES_PER_PLAYER) {
    problems.push(`Marble count ${state.marbles.length}`);
  }
  const ids = new Set<string>();
  const trackCells = new Map<number, string>();
  const padSlots = new Set<string>();
  const lanePlaces = new Set<string>();
  for (const m of state.marbles) {
    if (ids.has(m.id)) problems.push(`Duplicate marble ${m.id}`);
    ids.add(m.id);
    if (m.zone === 'home') {
      if (m.progress !== -1) problems.push(`Home marble ${m.id} has progress`);
      if (m.slot < 0 || m.slot >= SAFE_PLACES) problems.push(`Home marble ${m.id} bad slot ${m.slot}`);
      const key = `${m.owner}:${m.slot}`;
      if (padSlots.has(key)) problems.push(`Pad slot collision ${key}`);
      padSlots.add(key);
    } else if (m.zone === 'safe') {
      if (m.progress < SAFE_START || m.progress > SAFE_START + SAFE_PLACES - 1) {
        problems.push(`Safe marble ${m.id} bad progress ${m.progress}`);
      }
      if (m.slot < 0 || m.slot >= SAFE_PLACES) problems.push(`Safe marble ${m.id} bad slot ${m.slot}`);
      const key = `${m.owner}:${m.slot}`;
      if (padSlots.has(key)) problems.push(`Pad slot collision ${key}`);
      padSlots.add(key);
      const lane = `${m.owner}:${m.progress}`;
      if (lanePlaces.has(lane)) problems.push(`Lane collision ${lane}`);
      lanePlaces.add(lane);
    } else if (m.zone === 'track') {
      if (m.progress < 0 || m.progress >= TRACK_LEN) problems.push(`Track marble ${m.id} bad progress ${m.progress}`);
      const cell = absCell(m);
      if (trackCells.has(cell)) problems.push(`Track cell collision ${cell}: ${trackCells.get(cell)} & ${m.id}`);
      trackCells.set(cell, m.id);
    } else {
      problems.push(`Bad zone on ${m.id}`);
    }
  }
  const counts: Record<string, number> = {};
  for (const m of state.marbles) counts[m.owner] = (counts[m.owner] ?? 0) + 1;
  for (const t of TEAMS) if (counts[t] !== MARBLES_PER_PLAYER) problems.push(`Owner ${t} has ${counts[t]} marbles`);
  if (state.phase === 'AWAITING_ACTION') {
    if (getLegalActions(state).length === 0) problems.push('No legal actions in AWAITING_ACTION');
    if (state.players[state.turn].hand.length === 0) problems.push('Turn player has no cards');
    if (state.forceBurn !== null && state.forceBurn !== state.turn) problems.push('forceBurn out of sync');
  } else if (state.phase === 'GAME_OVER') {
    if (!state.winner) problems.push('Game over without winner');
    else if (winnerOf(state.marbles) !== state.winner) problems.push('Winner mismatch');
  }
  return problems;
}
