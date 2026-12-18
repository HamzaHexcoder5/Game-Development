import type { GestureResponderEvent } from 'react-native';

export type RewardOrigin = { x: number; y: number };

let target: RewardOrigin = { x: 0, y: 0 };
let ready = false;

export function setCoinTarget(x: number, y: number) {
  target = { x, y };
  ready = true;
}

export function getCoinTarget(): RewardOrigin & { ready: boolean } {
  return { x: target.x, y: target.y, ready };
}

export function eventOrigin(
  e?: GestureResponderEvent | null,
): RewardOrigin | undefined {
  const ne = e?.nativeEvent as { pageX?: number; pageY?: number } | undefined;
  if (!ne || typeof ne.pageX !== 'number' || typeof ne.pageY !== 'number') {
    return undefined;
  }
  return { x: ne.pageX, y: ne.pageY };
}
