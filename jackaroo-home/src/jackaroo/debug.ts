import { cardRank } from './engine/cards';
import { getLegalActions } from './engine/moves';
import type { GameEvent, GameState, LegalAction } from './engine/types';

function readFlag(): boolean {
  try {
    if (typeof __DEV__ !== 'undefined' && __DEV__) return true;
    const g = globalThis as unknown as { location?: { search?: string } };
    const s = g.location?.search ?? '';
    if (s.includes('jackarooDebug=0')) return false;
    return s.includes('jackarooDebug=1');
  } catch {
    return false;
  }
}

export const DEBUG_ENABLED = readFlag();

function spotText(spot: { zone: string; cell?: number; place?: number; slot?: number }): string {
  if (spot.zone === 'track') return `cell ${spot.cell}`;
  if (spot.zone === 'safe') return `safe ${spot.place}`;
  return `home slot ${spot.slot}`;
}

export function describeAction(action: LegalAction): string {
  switch (action.kind) {
    case 'enter':
      return `enter ${action.marbleId}`;
    case 'walk':
      return `${action.marbleId} +${action.steps}`;
    case 'back':
      return `${action.marbleId} -${action.steps}`;
    case 'split':
      return `split ${action.parts[0].marbleId}+${action.parts[0].steps} then ${action.parts[1].marbleId}+${action.parts[1].steps}`;
    case 'swap':
      return `swap ${action.marbleId} <-> ${action.targetId}`;
    case 'forceBurn':
      return `force burn (${action.card})`;
    case 'burn':
      return `burn ${action.card}`;
    case 'burnAll':
      return 'burn whole hand';
  }
}

export function logTurnStart(state: GameState): void {
  if (!DEBUG_ENABLED) return;
  const legal = getLegalActions(state);
  console.log(
    `[jackaroo] turn ${state.turnCount} · ${state.turn} · deal ${state.dealNumber} · hand [${state.players[state.turn].hand.join(' ')}]`,
  );
  console.log(`[jackaroo] legal (${legal.length}): ${legal.slice(0, 24).map(describeAction).join(' | ')}${legal.length > 24 ? ' …' : ''}`);
}

export function logAction(state: GameState, action: LegalAction, events: GameEvent[]): void {
  if (!DEBUG_ENABLED) return;
  const rank = action.card ? cardRank(action.card) : '—';
  const parts = events.map((e) => {
    if (e.type === 'MOVE') return `move ${e.marbleId} ${spotText(e.from)} -> ${spotText(e.to)}`;
    if (e.type === 'CAPTURE') return `capture ${e.marbleId}`;
    if (e.type === 'SWAP') return `swap ${e.a.marbleId} <-> ${e.b.marbleId}`;
    if (e.type === 'SAFE') return `${e.marbleId} safe ${e.place}`;
    if (e.type === 'BURNED') return `burned ${e.cards.length} (${e.reason})`;
    if (e.type === 'DEAL') return `deal ${e.dealNumber}`;
    if (e.type === 'GAME_OVER') return `game over ${e.winner}`;
    return '';
  }).filter(Boolean);
  console.log(
    `[jackaroo] ${state.turn} played ${action.kind} ${rank} · ${describeAction(action)} => ${parts.join(', ')}`,
  );
}
