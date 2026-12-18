import { HOME_HOLES, PAD_OF, SAFE_LANES, START_INDEX, TRACK, type Team } from './engine/board';
import { spotOf } from './engine/moves';
import type { Marble, Spot } from './engine/types';

export type RunnerKind = 'walk' | 'back' | 'enter' | 'swap' | 'capture';

export type RunnerMove = {
  nonce: number;
  from: [number, number];
  path: [number, number][];
  kind?: RunnerKind;
};

export type VisualMarble = {
  id: string;
  team: Team;
  x: number;
  z: number;
  zone: 'home' | 'track' | 'safe';
};

export type BoardFxItem = {
  id: number;
  kind: 'capture' | 'safe' | 'home' | 'swap' | 'win';
  x: number;
  y: number;
  label?: string;
};

export function spotWorld(spot: Spot): [number, number] {
  if (spot.zone === 'track') return TRACK[spot.cell] ?? TRACK[0];
  if (spot.zone === 'safe') {
    const lane = SAFE_LANES[spot.owner];
    return lane[Math.max(0, Math.min(lane.length - 1, spot.place - 1))] ?? lane[0];
  }
  const holes = HOME_HOLES[PAD_OF[spot.owner]];
  return holes[spot.slot] ?? holes[0];
}

export function marbleWorld(m: Marble): [number, number] {
  return spotWorld(spotOf(m));
}

export function startWorld(owner: Team): [number, number] {
  return TRACK[START_INDEX[owner]] ?? TRACK[0];
}

export function toVisualMarbles(marbles: Marble[]): VisualMarble[] {
  return marbles.map((m) => {
    const [x, z] = marbleWorld(m);
    return { id: m.id, team: m.owner, x, z, zone: m.zone };
  });
}
