import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Platform, StyleSheet, View } from 'react-native';
import { icons } from '../assets/images';
import { playCoinLand } from '../utils/sfx';
import type { RewardOrigin } from '../utils/coinTarget';

type Spec = {
  dx: number;
  size: number;
  delay: number;
  dur: number;
  spin: number;
  lift: number;
};

export const COIN_LAND_MS = 1400;

const SPECS: Spec[] = [
  { dx: -12, size: 25, delay: 0, dur: 820, spin: -32, lift: 86 },
  { dx: 10, size: 21, delay: 140, dur: 860, spin: 30, lift: 106 },
  { dx: -4, size: 28, delay: 280, dur: 900, spin: -26, lift: 122 },
  { dx: 15, size: 21, delay: 420, dur: 880, spin: 36, lift: 94 },
];

const STEPS = 12;
const TS = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS);

function bezier(t: number, p0: number, p1: number, p2: number) {
  const u = 1 - t;
  return u * u * p0 + 2 * u * t * p1 + t * t * p2;
}

function FlyCoin({
  start,
  target,
  spec,
  index,
}: {
  start: RewardOrigin;
  target: RewardOrigin;
  spec: Spec;
  index: number;
}) {
  const [p] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(p, {
      toValue: 1,
      duration: spec.dur,
      delay: spec.delay,
      easing: Easing.bezier(0.28, 0.04, 0.14, 1),
      useNativeDriver: false,
    }).start();
    const landTimer = setTimeout(() => playCoinLand(index), spec.delay + spec.dur - 70);
    return () => clearTimeout(landTimer);
  }, [p, spec.dur, spec.delay, index]);

  const x0 = start.x + spec.dx;
  const y0 = start.y;
  const x1 = target.x;
  const y1 = target.y;
  const cx = x0 + (x1 - x0) * 0.55 + spec.dx * 1.8;
  const cy = Math.max(10, Math.min(y0, y1) - spec.lift);

  const tx = TS.map((t) => bezier(t, x0, cx, x1) - x0);
  const ty = TS.map((t) => bezier(t, y0, cy, y1) - y0);

  const w = Math.round(spec.size);
  const h = Math.round(spec.size * icons.coin.aspect);

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: x0 - w / 2,
        top: y0 - h / 2,
        width: w,
        height: h,
        opacity: p.interpolate({
          inputRange: [0, 0.04, 0.9, 1],
          outputRange: [0, 1, 1, 0],
        }),
        transform: [
          {
            translateX: p.interpolate({
              inputRange: TS,
              outputRange: tx,
            }),
          },
          {
            translateY: p.interpolate({
              inputRange: TS,
              outputRange: ty,
            }),
          },
          {
            rotate: p.interpolate({
              inputRange: [0, 1],
              outputRange: ['0deg', `${spec.spin}deg`],
            }),
          },
          {
            scale: p.interpolate({
              inputRange: [0, 0.14, 0.78, 1],
              outputRange: [0.4, 1, 1, 0.35],
            }),
          },
        ],
      }}
    >
      <Image
        source={icons.coin.source}
        resizeMode="contain"
        style={[
          { width: '100%', height: '100%' },
          Platform.OS === 'web'
            ? ({ filter: 'drop-shadow(0px 3px 3px rgba(0,0,0,0.45)) drop-shadow(0px 0px 6px rgba(255,210,110,0.55))' } as object)
            : null,
        ]}
      />
    </Animated.View>
  );
}

export function CoinBurst({
  origin,
  target,
  onDone,
}: {
  origin: RewardOrigin;
  target: RewardOrigin;
  onDone?: () => void;
}) {
  const doneRef = useRef(onDone);
  useEffect(() => {
    doneRef.current = onDone;
  }, [onDone]);
  useEffect(() => {
    const id = setTimeout(() => doneRef.current?.(), 1750);
    return () => clearTimeout(id);
  }, []);
  return (
    <View
      testID="coin-burst"
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { zIndex: 80, elevation: 30 }]}
    >
      {SPECS.map((spec, i) => (
        <FlyCoin key={i} start={origin} target={target} spec={spec} index={i} />
      ))}
    </View>
  );
}
