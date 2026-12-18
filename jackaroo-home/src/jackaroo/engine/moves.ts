import {
  MARBLES_PER_PLAYER,
  MAX_PROGRESS,
  NEXT_TURN,
  OPPONENTS,
  PARTNER,
  SAFE_PLACES,
  SAFE_START,
  START_INDEX,
  TRACK_LEN,
  type Team,
} from './board';
import { cardRank } from './cards';
import { MOVEMENT_STEPS, RULESET } from './rules';
import type { Card, GameState, LegalAction, Marble, MovePart, Spot } from './types';

export type Protections = { base: Set<string>; wall: Set<string> };

export type CaptureInfo = { marbleId: string; owner: Team; from: Spot; to: Spot };

export type MoveOutcome = {
  marbles: Marble[];
  marbleId: string;
  owner: Team;
  from: Spot;
  to: Spot;
  route: Spot[];
  mode: 'enter' | 'walk' | 'back';
  captured?: CaptureInfo;
  safeArrival?: { marbleId: string; owner: Team; place: number; slot: number };
};

export function absCell(m: Marble): number {
  return (START_INDEX[m.owner] + m.progress) % TRACK_LEN;
}

export function spotOf(m: Marble): Spot {
  if (m.zone === 'home') return { zone: 'home', owner: m.owner, slot: m.slot };
  if (m.zone === 'safe') {
    return { zone: 'safe', owner: m.owner, place: m.progress - SAFE_START, slot: m.slot };
  }
  return { zone: 'track', cell: absCell(m) };
}

export function homeSlotSpot(owner: Team, slot: number): Spot {
  return { zone: 'home', owner, slot };
}

export function computeProtections(marbles: Marble[]): Protections {
  const base = new Set<string>();
  const wall = new Set<string>();
  const occupied = new Map<number, string>();
  for (const m of marbles) {
    if (m.zone !== 'track') continue;
    if (m.progress === 0) base.add(m.id);
    occupied.set(absCell(m), m.id);
  }
  if (RULESET.walls) {
    for (const m of marbles) {
      if (m.zone !== 'track') continue;
      const behind = (absCell(m) - 1 + TRACK_LEN) % TRACK_LEN;
      const other = occupied.get(behind);
      if (other && other !== m.id) wall.add(m.id);
    }
  }
  return { base, wall };
}

export function isProtected(prot: Protections, id: string): boolean {
  return prot.base.has(id) || prot.wall.has(id);
}

export function allocatePadSlot(
  marbles: Marble[],
  owner: Team,
  excludeId?: string,
  avoidSlot = -1,
): number {
  const used = new Set<number>();
  for (const m of marbles) {
    if (m.owner !== owner || m.id === excludeId) continue;
    if (m.zone === 'home' || m.zone === 'safe') used.add(m.slot);
  }
  let fallback = -1;
  for (let s = 0; s < SAFE_PLACES; s += 1) {
    if (used.has(s)) continue;
    if (s !== avoidSlot) return s;
    if (fallback < 0) fallback = s;
  }
  return fallback;
}

export function isFinished(marbles: Marble[], owner: Team): boolean {
  for (const m of marbles) {
    if (m.owner === owner && m.zone !== 'safe') return false;
  }
  return true;
}

export function controlledOwner(state: GameState, player: Team): Team {
  if (RULESET.helper.enabled && isFinished(state.marbles, player)) return PARTNER[player];
  return player;
}

export function canEnter(
  marbles: Marble[],
  owner: Team,
  prot: Protections = computeProtections(marbles),
): boolean {
  const cell = START_INDEX[owner];
  const occupant = marbles.find((m) => m.zone === 'track' && absCell(m) === cell);
  if (!occupant) return true;
  return !isProtected(prot, occupant.id);
}

export function makeEnterOutcome(marbles: Marble[], marbleId: string): MoveOutcome | null {
  const idx = marbles.findIndex((m) => m.id === marbleId);
  if (idx < 0) return null;
  const mover = marbles[idx];
  if (mover.zone !== 'home') return null;
  const prot = computeProtections(marbles);
  if (!canEnter(marbles, mover.owner, prot)) return null;
  const cell = START_INDEX[mover.owner];
  const occupant = marbles.find((m) => m.zone === 'track' && absCell(m) === cell);
  const next = marbles.map((m) => ({ ...m }));
  let captured: CaptureInfo | undefined;
  if (occupant) {
    const oIdx = marbles.findIndex((m) => m.id === occupant.id);
    const from = spotOf(occupant);
    const slot = allocatePadSlot(next, occupant.owner, occupant.id);
    next[oIdx] = { ...occupant, zone: 'home', progress: -1, slot };
    captured = { marbleId: occupant.id, owner: occupant.owner, from, to: { zone: 'home', owner: occupant.owner, slot } };
  }
  next[idx] = { ...mover, zone: 'track', progress: 0, slot: -1 };
  return {
    marbles: next,
    marbleId: mover.id,
    owner: mover.owner,
    from: spotOf(mover),
    to: { zone: 'track', cell },
    route: [{ zone: 'track', cell }],
    mode: 'enter',
    captured,
  };
}

export function simulateMove(marbles: Marble[], marbleId: string, steps: number): MoveOutcome | null {
  const idx = marbles.findIndex((m) => m.id === marbleId);
  if (idx < 0) return null;
  const mover = marbles[idx];
  if (mover.zone === 'home') return null;
  if (steps === 0 || !Number.isInteger(steps)) return null;
  const owner = mover.owner;
  const prot = computeProtections(marbles);

  const trackAt = new Map<number, number>();
  const laneAt = new Map<number, number>();
  marbles.forEach((m, i) => {
    if (i === idx) return;
    if (m.zone === 'track') trackAt.set(absCell(m), i);
    else if (m.zone === 'safe' && m.owner === owner) laneAt.set(m.progress, i);
  });

  const from = spotOf(mover);
  let captured: CaptureInfo | undefined;

  if (steps < 0) {
    if (mover.zone !== 'track') return null;
    const back = -steps;
    const start = START_INDEX[owner];
    const route: Spot[] = [];
    let capturedIdx = -1;
    for (let k = 1; k <= back; k += 1) {
      const q = (((mover.progress - k) % TRACK_LEN) + TRACK_LEN) % TRACK_LEN;
      const cell = (start + q) % TRACK_LEN;
      const occIdx = trackAt.get(cell);
      const isDest = k === back;
      if (occIdx !== undefined) {
        const occ = marbles[occIdx];
        if (isProtected(prot, occ.id)) return null;
        if (!isDest) {
          if (occ.owner === owner) return null;
        } else {
          capturedIdx = occIdx;
        }
      }
      route.push({ zone: 'track', cell });
    }
    const newProgress = (((mover.progress - back) % TRACK_LEN) + TRACK_LEN) % TRACK_LEN;
    const next = marbles.map((m) => ({ ...m }));
    if (capturedIdx >= 0) {
      const victim = next[capturedIdx];
      const vFrom = spotOf(marbles[capturedIdx]);
      const slot = allocatePadSlot(next, victim.owner, victim.id);
      next[capturedIdx] = { ...victim, zone: 'home', progress: -1, slot };
      captured = { marbleId: victim.id, owner: victim.owner, from: vFrom, to: { zone: 'home', owner: victim.owner, slot } };
    }
    next[idx] = { ...mover, zone: 'track', progress: newProgress, slot: -1 };
    return {
      marbles: next,
      marbleId: mover.id,
      owner,
      from,
      to: { zone: 'track', cell: (start + newProgress) % TRACK_LEN },
      route,
      mode: 'back',
      captured,
    };
  }

  if (mover.zone === 'safe') {
    const target = mover.progress + steps;
    if (target > MAX_PROGRESS) return null;
    for (let q = mover.progress + 1; q <= target; q += 1) {
      if (laneAt.has(q)) return null;
    }
    const next = marbles.map((m) => ({ ...m }));
    const slot = allocatePadSlot(next, owner, mover.id, mover.slot);
    next[idx] = { ...mover, zone: 'safe', progress: target, slot };
    const place = target - SAFE_START + 1;
    const laneRoute: Spot[] = [];
    for (let q = mover.progress + 1; q <= target - 1; q += 1) {
      laneRoute.push({ zone: 'safe', owner, place: q - SAFE_START + 1, slot: 0 });
    }
    laneRoute.push({ zone: 'safe', owner, place, slot });
    return {
      marbles: next,
      marbleId: mover.id,
      owner,
      from,
      to: laneRoute[laneRoute.length - 1],
      route: laneRoute,
      mode: 'walk',
      safeArrival: { marbleId: mover.id, owner, place, slot },
    };
  }

  const start = START_INDEX[owner];
  const route: Spot[] = [];
  let capturedIdx = -1;
  for (let k = 1; k <= steps; k += 1) {
    const q = mover.progress + k;
    if (q > MAX_PROGRESS) return null;
    const isDest = k === steps;
    if (q < SAFE_START) {
      const cell = (start + q) % TRACK_LEN;
      const occIdx = trackAt.get(cell);
      if (occIdx !== undefined) {
        const occ = marbles[occIdx];
        if (isProtected(prot, occ.id)) return null;
        if (!isDest) {
          if (occ.owner === owner) return null;
        } else {
          capturedIdx = occIdx;
        }
      }
      route.push({ zone: 'track', cell });
    } else {
      if (laneAt.has(q)) return null;
      route.push({ zone: 'safe', owner, place: q - SAFE_START + 1, slot: 0 });
    }
  }

  const newProgress = mover.progress + steps;
  const next = marbles.map((m) => ({ ...m }));
  if (capturedIdx >= 0) {
    const victim = next[capturedIdx];
    const vFrom = spotOf(marbles[capturedIdx]);
    const slot = allocatePadSlot(next, victim.owner, victim.id);
    next[capturedIdx] = { ...victim, zone: 'home', progress: -1, slot };
    captured = { marbleId: victim.id, owner: victim.owner, from: vFrom, to: { zone: 'home', owner: victim.owner, slot } };
  }
  if (newProgress < SAFE_START) {
    next[idx] = { ...mover, zone: 'track', progress: newProgress, slot: -1 };
    return {
      marbles: next,
      marbleId: mover.id,
      owner,
      from,
      to: { zone: 'track', cell: (start + newProgress) % TRACK_LEN },
      route,
      mode: 'walk',
      captured,
    };
  }
  const slot = allocatePadSlot(next, owner, mover.id);
  const place = newProgress - SAFE_START + 1;
  const safeSpot: Spot = { zone: 'safe', owner, place, slot };
  next[idx] = { ...mover, zone: 'safe', progress: newProgress, slot };
  const fullRoute = route.slice();
  if (fullRoute.length) fullRoute[fullRoute.length - 1] = safeSpot;
  else fullRoute.push(safeSpot);
  return {
    marbles: next,
    marbleId: mover.id,
    owner,
    from,
    to: safeSpot,
    route: fullRoute,
    mode: 'walk',
    captured,
    safeArrival: { marbleId: mover.id, owner, place, slot },
  };
}

export function swapOutcome(
  marbles: Marble[],
  marbleId: string,
  targetId: string,
): { marbles: Marble[]; a: { marbleId: string; owner: Team; from: Spot; to: Spot }; b: { marbleId: string; owner: Team; from: Spot; to: Spot } } | null {
  const a = marbles.find((m) => m.id === marbleId);
  const b = marbles.find((m) => m.id === targetId);
  if (!a || !b || a.zone !== 'track' || b.zone !== 'track') return null;
  const cellA = absCell(a);
  const cellB = absCell(b);
  const newA = (cellB - START_INDEX[a.owner] + TRACK_LEN) % TRACK_LEN;
  const newB = (cellA - START_INDEX[b.owner] + TRACK_LEN) % TRACK_LEN;
  const next = marbles.map((m) =>
    m.id === a.id
      ? { ...m, progress: newA }
      : m.id === b.id
        ? { ...m, progress: newB }
        : { ...m },
  );
  return {
    marbles: next,
    a: { marbleId: a.id, owner: a.owner, from: { zone: 'track', cell: cellA }, to: { zone: 'track', cell: cellB } },
    b: { marbleId: b.id, owner: b.owner, from: { zone: 'track', cell: cellB }, to: { zone: 'track', cell: cellA } },
  };
}

export function sameSide(a: Team, b: Team): boolean {
  return a === b || PARTNER[a] === b;
}

export function moveKey(kind: 'enter' | 'walk' | 'back', marbleId: string, steps: number): string {
  return `${kind}:${marbleId}:${steps}`;
}

export function actionKey(action: LegalAction): string {
  switch (action.kind) {
    case 'enter':
      return `enter:${action.card}:${action.marbleId}`;
    case 'walk':
      return `walk:${action.card}:${action.marbleId}:${action.steps}`;
    case 'back':
      return `back:${action.card}:${action.marbleId}:${action.steps}`;
    case 'split':
      return `split:${action.card}:${action.parts[0].marbleId}:${action.parts[0].steps}>${action.parts[1].marbleId}:${action.parts[1].steps}`;
    case 'swap':
      return `swap:${action.card}:${action.marbleId}>${action.targetId}`;
    case 'forceBurn':
      return `forceBurn:${action.card}`;
    case 'burn':
      return `burn:${action.card}`;
    case 'burnAll':
      return 'burnAll';
    default:
      return '';
  }
}

export function legalActionsForCard(state: GameState, player: Team, card: Card): LegalAction[] {
  const rank = cardRank(card);
  const marbles = state.marbles;
  const out: LegalAction[] = [];
  const controller = controlledOwner(state, player);
  const mine = marbles.filter((m) => m.owner === controller);
  const movable = mine.filter((m) => m.zone !== 'home');
  const prot = computeProtections(marbles);

  const pushForward = (steps: number) => {
    for (const m of movable) {
      if (simulateMove(marbles, m.id, steps)) {
        out.push({ kind: 'walk', player, card, marbleId: m.id, steps });
      }
    }
  };

  const pushEnter = () => {
    if (!canEnter(marbles, controller, prot)) return;
    for (const m of mine) {
      if (m.zone === 'home') out.push({ kind: 'enter', player, card, marbleId: m.id });
    }
  };

  switch (rank) {
    case 'A':
      if (RULESET.ace.enter) pushEnter();
      for (const s of RULESET.ace.steps) pushForward(s);
      break;
    case 'K':
      if (RULESET.king.enter) pushEnter();
      for (const s of RULESET.king.steps) pushForward(s);
      break;
    case 'Q':
      for (const s of RULESET.queen.steps) pushForward(s);
      break;
    case 'J': {
      if (!RULESET.jack.swap) break;
      const opp = OPPONENTS[player];
      const mineOk = mine.filter((m) => m.zone === 'track' && !isProtected(prot, m.id));
      const targets = marbles.filter(
        (m) => m.zone === 'track' && opp.includes(m.owner) && !isProtected(prot, m.id),
      );
      for (const a of mineOk) {
        for (const b of targets) {
          out.push({ kind: 'swap', player, card, marbleId: a.id, targetId: b.id });
        }
      }
      break;
    }
    case '10': {
      for (const s of RULESET.ten.steps) pushForward(s);
      if (RULESET.ten.forceBurn) {
        const victim = NEXT_TURN[player];
        if (state.players[victim].hand.length > 0) {
          out.push({ kind: 'forceBurn', player, card });
        }
      }
      break;
    }
    case '7': {
      for (const s of RULESET.seven.steps) pushForward(s);
      if (RULESET.seven.split) {
        const maxPart = RULESET.seven.steps[0] - 1;
        for (const m1 of movable) {
          for (let a = 1; a <= maxPart; a += 1) {
            const b = RULESET.seven.steps[0] - a;
            const p1 = simulateMove(marbles, m1.id, a);
            if (!p1) continue;
            for (const m2 of movable) {
              if (m2.id === m1.id) continue;
              const p2 = simulateMove(p1.marbles, m2.id, b);
              if (!p2) continue;
              const parts: [MovePart, MovePart] = [
                { marbleId: m1.id, steps: a },
                { marbleId: m2.id, steps: b },
              ];
              out.push({ kind: 'split', player, card, parts });
            }
          }
        }
      }
      break;
    }
    case '5': {
      if (!RULESET.five.anyTrackMarble) {
        for (const s of RULESET.five.steps) pushForward(s);
        break;
      }
      for (const m of marbles) {
        if (m.zone !== 'track') continue;
        if (prot.base.has(m.id)) continue;
        const res = simulateMove(marbles, m.id, RULESET.five.steps[0]);
        if (!res) continue;
        if (res.to.zone === 'safe' && !RULESET.five.canDeliverOpponentHome && !sameSide(m.owner, player)) {
          continue;
        }
        out.push({ kind: 'walk', player, card, marbleId: m.id, steps: RULESET.five.steps[0] });
      }
      break;
    }
    case '4': {
      for (const m of mine) {
        if (m.zone !== 'track') continue;
        const res = simulateMove(marbles, m.id, -RULESET.four.steps[0]);
        if (res) out.push({ kind: 'back', player, card, marbleId: m.id, steps: RULESET.four.steps[0] });
      }
      break;
    }
    default: {
      const steps = MOVEMENT_STEPS[rank];
      if (!steps) break;
      for (const s of steps) pushForward(s);
    }
  }
  return out;
}

export function getLegalActions(state: GameState): LegalAction[] {
  if (state.phase !== 'AWAITING_ACTION') return [];
  const player = state.turn;
  const hand = state.players[player].hand;
  if (!hand.length) return [];
  if (state.forceBurn === player) {
    return hand.map((card) => ({ kind: 'burn', player, card, reason: 'forced' }) as LegalAction);
  }
  const moves: LegalAction[] = [];
  for (const card of hand) {
    for (const a of legalActionsForCard(state, player, card)) moves.push(a);
  }
  if (moves.length) return moves;
  const controller = controlledOwner(state, player);
  const allHome = state.marbles.every((m) => m.owner !== controller || m.zone === 'home');
  if (allHome && RULESET.burn.allWhenStuckAtHome) {
    return [{ kind: 'burnAll', player, card: '' }];
  }
  return hand.map((card) => ({ kind: 'burn', player, card, reason: 'stuck' }) as LegalAction);
}
