import type { Team } from './board';

export type Card = string;
export type ActionKind = 'enter' | 'walk' | 'back' | 'split' | 'swap' | 'forceBurn' | 'burn' | 'burnAll';
export type BurnReason = 'stuck' | 'forced' | 'home';

export type MarbleZone = 'home' | 'track' | 'safe';

export type Marble = {
  id: string;
  owner: Team;
  zone: MarbleZone;
  progress: number;
  slot: number;
};

export type Spot =
  | { zone: 'home'; owner: Team; slot: number }
  | { zone: 'track'; cell: number }
  | { zone: 'safe'; owner: Team; place: number; slot: number };

export type MovePart = { marbleId: string; steps: number };

type ActionBase = { player: Team; card: Card; cardIndex?: number };

export type LegalAction =
  | (ActionBase & { kind: 'enter'; marbleId: string })
  | (ActionBase & { kind: 'walk'; marbleId: string; steps: number })
  | (ActionBase & { kind: 'back'; marbleId: string; steps: number })
  | (ActionBase & { kind: 'split'; parts: [MovePart, MovePart] })
  | (ActionBase & { kind: 'swap'; marbleId: string; targetId: string })
  | (ActionBase & { kind: 'forceBurn' })
  | (ActionBase & { kind: 'burn'; reason: BurnReason })
  | (ActionBase & { kind: 'burnAll'; cardIndex?: number });

export type MoveMode = 'enter' | 'walk' | 'back';

export type GameEvent =
  | { type: 'CARD_PLAYED'; player: Team; card: Card; actionKind: ActionKind }
  | { type: 'MOVE'; marbleId: string; owner: Team; from: Spot; to: Spot; route: Spot[]; mode: MoveMode }
  | { type: 'CAPTURE'; marbleId: string; owner: Team; by: Team; from: Spot; to: Spot }
  | {
      type: 'SWAP';
      a: { marbleId: string; owner: Team; from: Spot; to: Spot };
      b: { marbleId: string; owner: Team; from: Spot; to: Spot };
    }
  | { type: 'SAFE'; marbleId: string; owner: Team; place: number; slot: number }
  | { type: 'PLAYER_FINISHED'; player: Team }
  | { type: 'FORCED_BURN'; by: Team; victim: Team }
  | { type: 'BURNED'; player: Team; cards: Card[]; reason: BurnReason }
  | { type: 'DEAL'; dealNumber: number; starter: Team }
  | { type: 'TURN_CHANGED'; player: Team }
  | { type: 'GAME_OVER'; winner: 'gold' | 'red'; winningTeam: Team[] };

export type PlayerState = {
  id: Team;
  hand: Card[];
};

export type GameState = {
  rulesetId: string;
  seed: number;
  rngState: number;
  dealNumber: number;
  starter: Team;
  turn: Team;
  phase: 'AWAITING_ACTION' | 'GAME_OVER';
  players: Record<Team, PlayerState>;
  marbles: Marble[];
  stock: Card[];
  discard: Card[];
  forceBurn: Team | null;
  turnCount: number;
  winner: 'gold' | 'red' | null;
};

export type ApplyResult =
  | { ok: true; state: GameState; events: GameEvent[] }
  | { ok: false; error: string };
