import { NEXT_TURN, START_INDEX, type Team } from './engine/board';
import { cardRank } from './engine/cards';
import { absCell, actionKey, simulateMove, type MoveOutcome } from './engine/moves';
import { CARD_GUIDE } from './engine/rules';
import type { Card, GameState, LegalAction } from './engine/types';
import { glowOf, PLAYERS } from './data';
import { marbleWorld, spotWorld, startWorld } from './view';

export type Selection = {
  card: number | null;
  marbleId: string | null;
  splitArmed: boolean;
  splitSteps: number | null;
  targetId: string | null;
};

export const EMPTY_SELECTION: Selection = {
  card: null,
  marbleId: null,
  splitArmed: false,
  splitSteps: null,
  targetId: null,
};

export type UiTone = 'move' | 'capture' | 'safe' | 'enter' | 'swap' | 'step';

export type GlowPaint = { color: string; soft: string; glow: string };

export const CAPTURE_PAINT: GlowPaint = { color: '#FF8A7C', soft: 'rgba(255,138,124,0.24)', glow: 'rgba(255,138,124,0.92)' };
export const SWAP_PAINT: GlowPaint = { color: '#BFD9FF', soft: 'rgba(185,212,255,0.22)', glow: 'rgba(185,212,255,0.88)' };

export function paintFor(tone: UiTone, owner: Team): GlowPaint {
  if (tone === 'capture') return CAPTURE_PAINT;
  if (tone === 'swap') return SWAP_PAINT;
  const g = glowOf(owner);
  return { color: g.line, soft: g.soft, glow: g.glow };
}

export type UiDest = {
  key: string;
  x: number;
  y: number;
  tone: UiTone;
  badge?: string;
  sub?: string;
} & GlowPaint;

export type UiRoute = {
  points: [number, number][];
  tone: UiTone;
  strong: boolean;
  color: string;
  glow: string;
};

export type UiHighlight = { id: string; tone: 'selectable' | 'selected' | 'target' | 'enemy' };

export type ChipId = 'split' | 'whole7' | 'forceBurn';
export type ChipDef = { id: ChipId; label: string };

export type UiHint = { text: string; tone: 'info' | 'warn' | 'good' | 'danger'; chips: ChipDef[] };

export type UiModel = {
  highlights: UiHighlight[];
  dests: UiDest[];
  routes: UiRoute[];
  hint: UiHint | null;
  selectable: string[];
  targets: string[];
};

export type BurnMode = 'none' | 'forced' | 'stuck' | 'all';

const unique = <T,>(list: T[]): T[] => Array.from(new Set(list));

function captureLabel(by: Team, victim: Team): string {
  if (by === victim) return 'your own marble';
  if (victim === 'gold') return 'your marble';
  if (victim === 'blue' && by === 'gold') return 'Tareq’s marble (partner)';
  return `${PLAYERS[victim].short}’s marble`;
}

export function describeOutcome(owner: Team, steps: number, back: boolean, outcome: MoveOutcome, by: Team): string {
  const bits: string[] = [];
  bits.push(`${owner === 'gold' ? 'Your' : `${PLAYERS[owner].short}’s`} marble ${back ? `−${steps}` : `+${steps}`}`);
  if (outcome.safeArrival) bits.push(outcome.safeArrival.place === 4 ? 'HOME!' : `safe zone ${outcome.safeArrival.place}/4`);
  if (outcome.captured) bits.push(`captures ${captureLabel(by, outcome.captured.owner)}!`);
  return bits.join(' · ');
}

export function illegalReason(state: GameState, player: Team, card: Card): string {
  const rank = cardRank(card);
  const home = state.marbles.filter((m) => m.owner === player && m.zone === 'home').length;
  const inPlay = state.marbles.filter((m) => m.owner === player && m.zone !== 'home').length;
  if (inPlay === 0 && home > 0 && rank !== 'A' && rank !== 'K') {
    return 'Bring a marble out with an Ace or King first';
  }
  switch (rank) {
    case 'J':
      return 'The Jack needs one of your marbles and an opponent’s on the track';
    case '5':
      return 'The 5 needs a marble on the track';
    case '4':
      return 'The 4 needs one of your marbles on the track';
    case '7':
      return 'The 7 has no legal move right now';
    case '10':
      return 'Nothing can move 10 and no one can be forced';
    case 'A':
      return 'Ace: no marble can move 1 or 11 from here';
    case 'K':
      return 'King: no marble can move 13 from here';
    default:
      return `No marble can move ${rank} from here`;
  }
}

function pickCardHint(rank: string, opts: { hasHome: boolean; canSplit: boolean; canForce: boolean }): string {
  switch (rank) {
    case 'A':
      return opts.hasHome ? 'Ace · bring one out, or pick a marble to move 1 / 11' : 'Ace · pick a marble to move 1 or 11';
    case 'K':
      return opts.hasHome ? 'King · bring one out, or pick a marble to move 13' : 'King · pick a marble to move 13';
    case 'Q':
      return 'Queen · pick a marble to move 12';
    case 'J':
      return 'Jack · pick one of your marbles to swap';
    case '10':
      return opts.canForce ? 'Ten · pick a marble to move 10, or force a burn' : 'Ten · pick a marble to move 10';
    case '7':
      return opts.canSplit ? 'Seven · pick a marble to move 7, or split the 7' : 'Seven · pick a marble to move 7';
    case '5':
      return 'Five · pick any marble on the track to move 5';
    case '4':
      return 'Four · pick a marble to move 4 back';
    default:
      return `${CARD_GUIDE[rank as keyof typeof CARD_GUIDE]?.title ?? 'Card'} · pick a marble to move ${rank}`;
  }
}

type BuildArgs = {
  state: GameState;
  legal: LegalAction[];
  burnMode: BurnMode;
  selection: Selection;
  controller: Team;
  hand: Card[];
};

export function buildUiModel(args: BuildArgs): UiModel {
  const { state, legal, burnMode, selection, controller, hand } = args;
  const out: UiModel = {
    highlights: [],
    dests: [],
    routes: [],
    hint: null,
    selectable: [],
    targets: [],
  };
  if (burnMode === 'forced') {
    out.hint = { text: 'A 10 forced you to burn a card — tap any card', tone: 'warn', chips: [] };
    return out;
  }
  if (burnMode === 'stuck') {
    out.hint = { text: 'No legal move — tap a card to burn it', tone: 'warn', chips: [] };
    return out;
  }
  if (burnMode === 'all') {
    out.hint = { text: 'No Ace or King — your hand is burned', tone: 'warn', chips: [] };
    return out;
  }
  if (!legal.length || selection.card === null) return out;
  const card = hand[selection.card];
  if (!card) return out;
  const rank = cardRank(card);
  const cardAll = legal.filter((a) => a.card === card);
  if (!cardAll.length) return out;
  const hasSplit = cardAll.some((a) => a.kind === 'split');
  const hasForce = cardAll.some((a) => a.kind === 'forceBurn');

  if (selection.splitArmed && hasSplit) {
    const splits = cardAll.filter((a): a is Extract<LegalAction, { kind: 'split' }> => a.kind === 'split');
    if (selection.marbleId === null) {
      out.selectable = unique(splits.map((a) => a.parts[0].marbleId));
      out.highlights = out.selectable.map((id) => ({ id, tone: 'selectable' as const }));
      out.hint = { text: 'Split 7 · pick the first marble', tone: 'info', chips: [{ id: 'whole7', label: 'Play whole 7' }] };
      return out;
    }
    const m1 = selection.marbleId;
    const m1Splits = splits.filter((a) => a.parts[0].marbleId === m1);
    if (!m1Splits.length) return out;
    const firstOwner = state.marbles.find((m) => m.id === m1)?.owner ?? controller;
    if (selection.splitSteps === null) {
      out.highlights.push({ id: m1, tone: 'selected' });
      const stepsList = unique(m1Splits.map((a) => a.parts[0].steps)).sort((a, b) => a - b);
      for (const sA of stepsList) {
        const o = simulateMove(state.marbles, m1, sA);
        if (!o) continue;
        const route = o.route.map(spotWorld);
        const dest = route[route.length - 1];
        const tone: UiTone = o.safeArrival ? 'safe' : o.captured ? 'capture' : 'step';
        const paint = paintFor(tone, firstOwner);
        out.dests.push({
          key: `split1:${m1}:${sA}`,
          x: dest[0],
          y: dest[1],
          tone,
          badge: `${sA}`,
          sub: `+${7 - sA} next`,
          ...paint,
        });
        out.routes.push({ points: route, tone, strong: true, color: paint.color, glow: paint.glow });
      }
      out.hint = {
        text: `Split 7 · how far does ${firstOwner === 'gold' ? 'your' : `${PLAYERS[firstOwner].short}’s`} marble go first?`,
        tone: 'info',
        chips: [{ id: 'whole7', label: 'Play whole 7' }],
      };
      return out;
    }
    const sA = selection.splitSteps;
    const b = 7 - sA;
    const firstOutcome = simulateMove(state.marbles, m1, sA);
    if (!firstOutcome) return out;
    out.highlights.push({ id: m1, tone: 'selected' });
    out.routes.push({
      points: firstOutcome.route.map(spotWorld),
      tone: 'step',
      strong: false,
      color: paintFor('step', firstOwner).color,
      glow: paintFor('step', firstOwner).glow,
    });
    const matches = m1Splits.filter((a) => a.parts[0].steps === sA);
    out.targets = unique(matches.map((a) => a.parts[1].marbleId));
    for (const tId of out.targets) {
      const act = matches.find((a) => a.parts[1].marbleId === tId);
      if (!act) continue;
      const o2 = simulateMove(firstOutcome.marbles, tId, b);
      if (!o2) continue;
      const route = o2.route.map(spotWorld);
      const dest = route[route.length - 1];
      const tone: UiTone = o2.safeArrival ? 'safe' : o2.captured ? 'capture' : 'step';
      const paint = paintFor(tone, o2.owner);
      out.dests.push({ key: actionKey(act), x: dest[0], y: dest[1], tone, badge: `+${b}`, ...paint });
    }
    if (selection.targetId === null) {
      out.highlights.push(...out.targets.map((id) => ({ id, tone: 'target' as const })));
      out.hint = {
        text: `Split 7 · +${b} left — pick the second marble or its destination`,
        tone: 'info',
        chips: [{ id: 'whole7', label: 'Play whole 7' }],
      };
      return out;
    }
    const tId = selection.targetId;
    out.highlights.push({ id: tId, tone: 'selected' });
    const act = matches.find((a) => a.parts[1].marbleId === tId);
    if (act) {
      const o2 = simulateMove(firstOutcome.marbles, tId, b);
      if (o2) {
        const route = o2.route.map(spotWorld);
        const dest = route[route.length - 1];
        const tone: UiTone = o2.safeArrival ? 'safe' : o2.captured ? 'capture' : 'step';
        const paint = paintFor(tone, o2.owner);
        out.dests = [{ key: actionKey(act), x: dest[0], y: dest[1], tone, badge: `+${b}`, ...paint }];
        out.routes.push({ points: route, tone, strong: true, color: paint.color, glow: paint.glow });
        out.hint = {
          text: `${describeOutcome(o2.owner, b, false, o2, 'gold')} — tap the destination`,
          tone: o2.captured ? 'danger' : o2.safeArrival ? 'good' : 'info',
          chips: [],
        };
      }
    }
    return out;
  }

  const acts = cardAll.filter((a) => a.kind !== 'split');
  const chips: ChipDef[] = [];
  if (hasSplit) chips.push({ id: 'split', label: 'Split 7' });
  if (hasForce) chips.push({ id: 'forceBurn', label: `Force ${PLAYERS[NEXT_TURN.gold].short} to burn` });

  if (selection.marbleId === null) {
    const ids = unique(
      acts.flatMap((a) =>
        a.kind === 'enter' || a.kind === 'walk' || a.kind === 'back' || a.kind === 'swap' ? [a.marbleId] : [],
      ),
    );
    out.selectable = ids;
    out.highlights = ids.map((id) => ({ id, tone: 'selectable' as const }));
    const hasHome = acts.some((a) => a.kind === 'enter');
    out.hint = {
      text: pickCardHint(rank, { hasHome, canSplit: hasSplit, canForce: hasForce }),
      tone: 'info',
      chips,
    };
    return out;
  }

  const m1 = selection.marbleId;
  const m1Acts = acts.filter(
    (a) => (a.kind === 'enter' || a.kind === 'walk' || a.kind === 'back' || a.kind === 'swap') && a.marbleId === m1,
  );
  out.highlights.push({ id: m1, tone: 'selected' });
  const texts: string[] = [];
  let danger = false;
  let good = false;
  let paintOwner: Team = state.marbles.find((m) => m.id === m1)?.owner ?? controller;

  for (const a of m1Acts) {
    if (a.kind === 'enter') {
      paintOwner = controller;
      const [x, y] = startWorld(controller);
      const occupant = state.marbles.find(
        (m) => m.zone === 'track' && absCell(m) === START_INDEX[controller],
      );
      const paint = occupant ? CAPTURE_PAINT : paintFor('enter', controller);
      out.dests.push({ key: actionKey(a), x, y, tone: occupant ? 'capture' : 'enter', badge: 'OUT', ...paint });
      out.routes.push({ points: [[x, y]], tone: 'enter', strong: true, color: paint.color, glow: paint.glow });
      if (occupant) {
        texts.push(`Bring out · captures ${captureLabel('gold', occupant.owner)}!`);
        danger = true;
      } else {
        texts.push('Bring a marble out to your base');
        good = true;
      }
    } else if (a.kind === 'walk' || a.kind === 'back') {
      const back = a.kind === 'back';
      const outcome = simulateMove(state.marbles, a.marbleId, back ? -a.steps : a.steps);
      if (!outcome) continue;
      const route = outcome.route.map(spotWorld);
      const dest = route[route.length - 1];
      const tone: UiTone = outcome.safeArrival ? 'safe' : outcome.captured ? 'capture' : 'move';
      const paint = paintFor(tone, outcome.owner);
      out.dests.push({
        key: actionKey(a),
        x: dest[0],
        y: dest[1],
        tone,
        badge: back ? `−${a.steps}` : `+${a.steps}`,
        sub: outcome.captured ? captureLabel('gold', outcome.captured.owner) : outcome.safeArrival ? 'safe' : undefined,
        ...paint,
      });
      out.routes.push({ points: route, tone, strong: true, color: paint.color, glow: paint.glow });
      texts.push(describeOutcome(outcome.owner, a.steps, back, outcome, 'gold'));
      if (outcome.captured) danger = true;
      if (outcome.safeArrival) good = true;
    } else if (a.kind === 'swap') {
      const target = state.marbles.find((m) => m.id === a.targetId);
      if (!target) continue;
      const [x, y] = marbleWorld(target);
      const paint = SWAP_PAINT;
      out.dests.push({ key: actionKey(a), x, y, tone: 'swap', badge: '⇄', ...paint });
      out.targets.push(a.targetId);
    }
  }

  if (m1Acts.some((a) => a.kind === 'swap')) {
    out.targets = unique(out.targets);
    out.highlights.push(...out.targets.map((id) => ({ id, tone: 'enemy' as const })));
    out.hint = {
      text: 'Jack · pick an opponent’s marble to swap with',
      tone: 'info',
      chips,
    };
    return out;
  }

  if (m1Acts.length > 1) {
    const destList = m1Acts
      .map((a) => (a.kind === 'walk' || a.kind === 'back' ? `${a.kind === 'back' ? '−' : '+'}${a.steps}` : 'OUT'))
      .join(' or ');
    out.hint = {
      text: `${paintOwner === 'gold' ? 'Your' : `${PLAYERS[paintOwner].short}’s`} marble · tap a destination — ${destList}`,
      tone: danger ? 'danger' : good ? 'good' : 'info',
      chips,
    };
  } else {
    out.hint = {
      text: texts.join(''),
      tone: danger ? 'danger' : good ? 'good' : 'info',
      chips,
    };
  }
  return out;
}
