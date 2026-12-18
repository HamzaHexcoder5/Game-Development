import { memo, useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';
import { CARD_BACK, JACKAROO_IMAGES } from '../assets/jackaroo';
import { IconSparkle } from '../components/Icons';
import { FF } from '../theme/fonts';
import { glowOf, PLAYERS, type Pad, type TableMarble } from './data';
import { SAFE_LANES } from './engine/board';
import { DEBUG_ENABLED } from './debug';
import type { UiDest, UiHighlight, UiRoute } from './uiModel';
import type { BoardFxItem, RunnerMove, VisualMarble } from './view';

const MARBLE_R_PX = 14.6;
const MARBLE_D_NORM = (MARBLE_R_PX * 2) / 1024;

const MARBLE_BY_PAD: Record<Pad, (typeof JACKAROO_IMAGES.marbles)['blue']> = {
  green: JACKAROO_IMAGES.marbles.green,
  yellow: JACKAROO_IMAGES.marbles.gold,
  red: JACKAROO_IMAGES.marbles.red,
  blue: JACKAROO_IMAGES.marbles.blue,
};

const PAD_NAME: Record<Pad, string> = {
  green: 'green',
  yellow: 'yellow',
  red: 'red',
  blue: 'blue',
};

const ENEMY_LINE = '#FFB4AA';
const ENEMY_SOFT = 'rgba(255,150,138,0.22)';
const ENEMY_GLOW = 'rgba(255,150,138,0.9)';

function glowBox(color: string, radius: number): object {
  if (Platform.OS === 'web') {
    return { boxShadow: `0 0 ${Math.round(radius)}px ${color}` } as object;
  }
  return {
    shadowColor: color,
    shadowOpacity: 0.9,
    shadowRadius: radius / 2.4,
    shadowOffset: { width: 0, height: 0 },
    elevation: 6,
  };
}

function usePulse(active: boolean, duration: number) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!active) {
      v.setValue(0);
      return undefined;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration, easing: Easing.inOut(Easing.quad), useNativeDriver: false }),
        Animated.timing(v, { toValue: 0, duration, easing: Easing.inOut(Easing.quad), useNativeDriver: false }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [active, duration, v]);
  return v;
}

const BoardMarbleItem = memo(function BoardMarbleItem({
  marble,
  size,
}: {
  marble: TableMarble;
  size: number;
}) {
  const d = (size * (MARBLE_R_PX * 2)) / 1024;
  const team = PLAYERS[marble.team];
  const webShadow =
    Platform.OS === 'web'
      ? ({ filter: 'drop-shadow(0px 2px 2px rgba(0,0,0,0.5))' } as object)
      : null;
  const safeGlow =
    marble.zone === 'safe' && Platform.OS === 'web'
      ? ({ filter: 'drop-shadow(0 0 5px rgba(255,214,130,0.95)) drop-shadow(0px 2px 2px rgba(0,0,0,0.45))' } as object)
      : null;
  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: marble.x * size - d / 2,
        top: marble.z * size - d / 2,
        width: d,
        height: d,
        zIndex: 10,
      }}
    >
      {marble.zone === 'safe' ? (
        <View
          style={{
            position: 'absolute',
            left: -d * 0.3,
            top: -d * 0.3,
            width: d * 1.6,
            height: d * 1.6,
            borderRadius: d,
            borderWidth: Math.max(1.3, d * 0.09),
            borderColor: 'rgba(255,221,146,0.95)',
            backgroundColor: 'rgba(255,205,110,0.18)',
          }}
        />
      ) : null}
      <Image
        accessibilityLabel={`${team.short} ${PAD_NAME[team.pad]} marble`}
        source={MARBLE_BY_PAD[team.pad]}
        resizeMode="contain"
        style={[{ width: d, height: d }, webShadow, safeGlow]}
      />
    </View>
  );
});

function stepDuration(n: number, far: boolean, kind: RunnerMove['kind']): number {
  if (kind === 'capture') return 235;
  if (far) return 230;
  if (n > 9) return 86;
  if (n > 6) return 98;
  if (n > 3) return 112;
  return 128;
}

function MarbleRunner({
  id,
  team,
  size,
  from,
  path,
  kind,
  onDone,
  onStep,
  onSpot,
}: {
  id: string;
  team: TableMarble['team'];
  size: number;
  from: [number, number];
  path: [number, number][];
  kind?: RunnerMove['kind'];
  onDone: (id: string) => void;
  onStep?: (index: number, back: boolean) => void;
  onSpot?: (x: number, y: number, team: TableMarble['team']) => void;
}) {
  const d = (size * (MARBLE_R_PX * 2)) / 1024;
  const pad = PLAYERS[team].pad;
  const [tx] = useState(() => new Animated.Value(from[0] * size));
  const [ty] = useState(() => new Animated.Value(from[1] * size));
  const [sc] = useState(() => new Animated.Value(1));
  const doneRef = useRef(onDone);
  const stepRef = useRef(onStep);
  const spotRef = useRef(onSpot);
  useEffect(() => {
    doneRef.current = onDone;
  }, [onDone]);
  useEffect(() => {
    stepRef.current = onStep;
  }, [onStep]);
  useEffect(() => {
    spotRef.current = onSpot;
  }, [onSpot]);

  useEffect(() => {
    const pts: [number, number][] = [from, ...path];
    const n = path.length;
    if (!n) {
      doneRef.current(id);
      return undefined;
    }
    const last = pts[pts.length - 1];
    const far = Math.abs(from[0] - last[0]) + Math.abs(from[1] - last[1]) > 0.16;
    const stepDur = stepDuration(n, far, kind);
    const arcH =
      kind === 'capture'
        ? size * 0.05
        : far
          ? size * 0.066
          : kind === 'enter' || kind === 'swap'
            ? size * 0.052
            : size * 0.03;
    const trailOn = kind !== 'capture' && kind !== 'swap';
    const total = stepDur * n;
    let t0 = -1;
    let raf = 0;
    let cancelled = false;
    let finished = false;
    let lastStep = 0;
    const tick = (now: number) => {
      if (cancelled) return;
      if (t0 < 0) t0 = now;
      const sf = Math.min(n, Math.max(0, (now - t0) / stepDur));
      while (lastStep < Math.floor(sf)) {
        lastStep += 1;
        stepRef.current?.(lastStep, kind === 'back');
        if (trailOn) {
          const sp = pts[lastStep];
          if (sp) spotRef.current?.(sp[0], sp[1], team);
        }
      }
      const i = Math.min(n - 1, Math.max(0, Math.floor(sf)));
      const f = Math.min(1, Math.max(0, sf - i));
      const a = pts[i];
      const b = pts[i + 1];
      if (a && b) {
        const e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
        const px = (a[0] + (b[0] - a[0]) * e) * size;
        const py = (a[1] + (b[1] - a[1]) * e) * size;
        const hop = Math.sin(Math.PI * f) * arcH;
        tx.setValue(px);
        ty.setValue(py - hop);
        sc.setValue(1 + Math.sin(Math.PI * f) * (kind === 'capture' ? 0.04 : 0.085));
      }
      if (now - t0 < total) {
        raf = requestAnimationFrame(tick);
      } else {
        tx.setValue(last[0] * size);
        ty.setValue(last[1] * size);
        sc.setValue(1);
        if (!finished) {
          finished = true;
          if (trailOn) spotRef.current?.(last[0], last[1], team);
          doneRef.current(id);
        }
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [from, path, id, size, tx, ty, sc, kind, team]);

  const webShadow =
    Platform.OS === 'web'
      ? ({ filter: 'drop-shadow(0px 3px 3px rgba(0,0,0,0.5))' } as object)
      : null;

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: -d / 2,
        top: -d / 2,
        width: d,
        height: d,
        zIndex: 40,
        transform: [{ translateX: tx }, { translateY: ty }, { scale: sc }],
      }}
    >
      <Image
        source={MARBLE_BY_PAD[pad]}
        resizeMode="contain"
        style={[{ width: d, height: d }, webShadow]}
      />
    </Animated.View>
  );
}

function DeckPileBody({ w, h, radius }: { w: number; h: number; radius: number }) {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <View
          key={i}
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: i * 1.5,
            top: i * 2.2,
            width: w,
            height: h,
            borderRadius: radius,
            backgroundColor: i % 2 ? '#F4E9CE' : '#E8D8B6',
            borderWidth: 1,
            borderColor: 'rgba(92,69,27,0.5)',
          }}
        />
      ))}
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: 3,
          top: 0,
          width: w - 6,
          height: h - 3,
          borderRadius: radius,
          overflow: 'hidden',
          backgroundColor: '#15120C',
          borderWidth: 1,
          borderColor: 'rgba(120,92,44,0.75)',
        }}
      >
        <Image source={CARD_BACK} resizeMode="cover" style={{ width: '100%', height: '100%' }} />
        <LinearGradient
          colors={['rgba(255,255,255,0.14)', 'rgba(0,0,0,0.16)']}
          style={StyleSheet.absoluteFill}
        />
      </View>
    </>
  );
}

function BoardDeck({
  size,
  onPress,
  shuffleNonce,
}: {
  size: number;
  onPress?: () => void;
  shuffleNonce: number;
}) {
  const dw = Math.max(46, Math.round(size * 0.166));
  const dh = Math.round(dw * 1.4286);
  const [shuffle] = useState(() => new Animated.Value(0));
  const [shuffling, setShuffling] = useState(false);
  const seen = useRef(shuffleNonce);
  const [glow] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.ease), useNativeDriver: false }),
        Animated.timing(glow, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.ease), useNativeDriver: false }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [glow]);

  useEffect(() => {
    if (seen.current === shuffleNonce) return;
    seen.current = shuffleNonce;
    setShuffling(true);
    shuffle.setValue(0);
    Animated.timing(shuffle, {
      toValue: 1,
      duration: DEBUG_ENABLED ? 45000 : 940,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) setShuffling(false);
    });
  }, [shuffleNonce, shuffle]);

  const edgeLayers = Array.from({ length: 10 }, (_, idx) => 10 - idx);
  const pileW = Math.round(dw * 0.8);
  const pileH = Math.round(dh * 0.94);
  const flyW = Math.round(dw * 0.78);
  const flyH = Math.round(dh * 0.9);
  const splitX = dw * 0.36;
  const liftY = -dw * 0.06;
  const radius = dw * 0.1;

  const leftX = shuffle.interpolate({ inputRange: [0, 0.14, 0.62, 0.84, 1], outputRange: [0, -splitX, -splitX * 0.9, 0, 0] });
  const rightX = shuffle.interpolate({ inputRange: [0, 0.14, 0.62, 0.84, 1], outputRange: [0, splitX, splitX * 0.9, 0, 0] });
  const pileY = shuffle.interpolate({ inputRange: [0, 0.14, 0.62, 0.84, 1], outputRange: [0, liftY, liftY, 0, 0] });
  const leftRot = shuffle.interpolate({ inputRange: [0, 0.14, 0.62, 0.84, 1], outputRange: ['0deg', '-7deg', '-5deg', '0deg', '0deg'] });
  const rightRot = shuffle.interpolate({ inputRange: [0, 0.14, 0.62, 0.84, 1], outputRange: ['0deg', '7deg', '5deg', '0deg', '0deg'] });
  const pileOpacity = shuffle.interpolate({ inputRange: [0, 0.05, 0.78, 0.86, 1], outputRange: [0, 1, 1, 0, 0] });
  const deckScale = shuffle.interpolate({ inputRange: [0, 0.12, 0.62, 0.84, 0.93, 1], outputRange: [1, 0.95, 0.98, 1, 1.045, 1] });
  const ringOpacity = shuffle.interpolate({ inputRange: [0, 0.76, 0.84, 1], outputRange: [0, 0, 0.72, 0] });
  const ringScale = shuffle.interpolate({ inputRange: [0, 0.76, 1], outputRange: [0.5, 0.5, 2.05] });
  const sparkA = shuffle.interpolate({ inputRange: [0, 0.8, 0.88, 0.97, 1], outputRange: [0, 0, 1, 0.85, 0] });
  const ringEl = Math.round(dw * 1.9);

  const flyCards = Array.from({ length: 10 }, (_, i) => {
    const side = i % 2 === 0 ? -1 : 1;
    const st = 0.17 + i * 0.05;
    const en = st + 0.2;
    const k = [0, st, st + 0.06, st + 0.14, en, 1];
    const tx = shuffle.interpolate({
      inputRange: k,
      outputRange: [side * splitX * 0.92, side * splitX * 0.92, side * splitX * 0.52, side * splitX * 0.12, 0, 0],
    });
    const ty = shuffle.interpolate({
      inputRange: [0, st, st + 0.1, en, 1],
      outputRange: [liftY, liftY, liftY * 0.3 + dh * 0.015, dh * 0.035, dh * 0.035],
    });
    const rot = shuffle.interpolate({
      inputRange: k,
      outputRange: [`${side * -6}deg`, `${side * -6}deg`, `${side * -2}deg`, `${side * 2}deg`, '0deg', '0deg'],
    });
    const sc = shuffle.interpolate({ inputRange: k, outputRange: [0.9, 0.9, 0.94, 0.86, 0.8, 0.8] });
    const op = shuffle.interpolate({
      inputRange: [0, st, st + 0.035, en - 0.06, en, 0.96, 1],
      outputRange: [0, 0, 1, 1, 0, 0, 0],
    });
    return { i, tx, ty, rot, sc, op };
  });

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: size / 2 - dw / 2,
        top: size / 2 - dh / 2,
        width: dw,
        height: dh,
        zIndex: 14,
        transform: [{ rotate: '-13deg' }],
      }}
    >
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: -dw * 0.3,
          top: -dw * 0.3,
          width: dw * 1.6,
          height: dw * 1.6,
          opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }),
        }}
      >
        <Svg width="100%" height="100%" viewBox="0 0 100 100">
          <Defs>
            <RadialGradient id="deckAura" cx="50" cy="50" r="50" gradientUnits="userSpaceOnUse">
              <Stop offset="0" stopColor="#FFD27A" stopOpacity={0.42} />
              <Stop offset="0.5" stopColor="#E7A94A" stopOpacity={0.16} />
              <Stop offset="1" stopColor="#E7A94A" stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Ellipse cx={50} cy={50} rx={48} ry={48} fill="url(#deckAura)" />
        </Svg>
      </Animated.View>

      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: dw / 2 - ringEl / 2,
          top: dh / 2 - ringEl / 2,
          width: ringEl,
          height: ringEl,
          borderRadius: ringEl,
          borderWidth: 2.4,
          borderColor: 'rgba(255,222,150,0.9)',
          zIndex: 6,
          opacity: ringOpacity,
          transform: [{ scale: ringScale }],
          ...glowBox('rgba(255,205,110,0.9)', 18),
        }}
      />

      <Animated.View
        pointerEvents="box-none"
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: dw,
          height: dh,
          transform: [{ scale: deckScale }],
        }}
      >
        {edgeLayers.map((i) => (
          <View
            key={i}
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: i * dw * 0.0052,
              top: i * dw * 0.0078,
              width: dw,
              height: dh,
              borderRadius: dw * 0.11,
              backgroundColor: i % 2 === 0 ? '#E7D7B2' : '#F4EAD1',
              borderWidth: Math.max(0.6, dw * 0.011),
              borderColor: 'rgba(92,69,27,0.55)',
            }}
          />
        ))}

        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: dw,
            height: dh,
            borderRadius: dw * 0.11,
            overflow: 'hidden',
            backgroundColor: '#1B1710',
            transform: [{ translateX: dw * 0.035 }, { translateY: dw * 0.03 }, { rotate: '3deg' }],
            shadowColor: '#000000',
            shadowOpacity: 0.18,
            shadowRadius: dw * 0.05,
            shadowOffset: { width: 0, height: dw * 0.02 },
          }}
        >
          <Image source={CARD_BACK} resizeMode="cover" style={{ width: '100%', height: '100%' }} />
          <LinearGradient
            colors={['rgba(255,255,255,0.1)', 'rgba(0,0,0,0.2)']}
            style={StyleSheet.absoluteFill}
          />
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Deck — tap for stock and discard count"
          onPress={onPress}
          disabled={!onPress}
          style={({ pressed }) => ({
            position: 'absolute',
            left: 0,
            top: 0,
            width: dw,
            height: dh,
            borderRadius: dw * 0.11,
            overflow: 'hidden',
            backgroundColor: '#17130C',
            transform: [{ rotate: '-1.8deg' }, { scale: pressed ? 0.96 : 1 }],
            shadowColor: '#000000',
            shadowOpacity: 0.2,
            shadowRadius: dw * 0.055,
            shadowOffset: { width: 0, height: dw * 0.022 },
            elevation: 3,
          })}
        >
          <Image source={CARD_BACK} resizeMode="cover" style={{ width: '100%', height: '100%' }} />
          <LinearGradient
            colors={['rgba(255,255,255,0.16)', 'rgba(255,255,255,0)', 'rgba(0,0,0,0.16)']}
            locations={[0, 0.45, 1]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: dw * 0.035,
              right: dw * 0.035,
              top: dw * 0.035,
              bottom: dw * 0.035,
              borderRadius: dw * 0.085,
              borderWidth: 1,
              borderColor: 'rgba(255,224,160,0.34)',
            }}
          />
        </Pressable>

        {shuffling ? (
          <>
            <Animated.View
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: (dw - pileW) / 2,
                top: (dh - pileH) / 2,
                width: pileW,
                height: pileH,
                zIndex: 8,
                opacity: pileOpacity,
                transform: [{ translateX: leftX }, { translateY: pileY }, { rotate: leftRot }],
              }}
            >
              <DeckPileBody w={pileW} h={pileH} radius={radius} />
            </Animated.View>
            <Animated.View
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: (dw - pileW) / 2,
                top: (dh - pileH) / 2,
                width: pileW,
                height: pileH,
                zIndex: 8,
                opacity: pileOpacity,
                transform: [{ translateX: rightX }, { translateY: pileY }, { rotate: rightRot }],
              }}
            >
              <DeckPileBody w={pileW} h={pileH} radius={radius} />
            </Animated.View>
            {flyCards.map((c) => (
              <Animated.View
                key={c.i}
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  left: (dw - flyW) / 2,
                  top: (dh - flyH) / 2,
                  width: flyW,
                  height: flyH,
                  zIndex: 11 + c.i,
                  opacity: c.op,
                  transform: [{ translateX: c.tx }, { translateY: c.ty }, { rotate: c.rot }, { scale: c.sc }],
                }}
              >
                <View
                  style={{
                    flex: 1,
                    borderRadius: radius,
                    overflow: 'hidden',
                    backgroundColor: '#EFE2C4',
                    borderWidth: 1,
                    borderColor: 'rgba(92,69,27,0.6)',
                  }}
                >
                  <Image source={CARD_BACK} resizeMode="cover" style={{ width: '100%', height: '100%' }} />
                  <LinearGradient
                    colors={['rgba(255,255,255,0.22)', 'rgba(255,255,255,0)', 'rgba(0,0,0,0.18)']}
                    locations={[0, 0.5, 1]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                  />
                </View>
              </Animated.View>
            ))}
          </>
        ) : null}

        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: -dw * 0.2,
            left: dw * 0.02,
            opacity: sparkA,
            zIndex: 26,
          }}
        >
          <IconSparkle size={Math.max(10, dw * 0.24)} color="#FFE9B8" />
        </Animated.View>
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            bottom: -dw * 0.16,
            right: -dw * 0.02,
            opacity: sparkA,
            zIndex: 26,
          }}
        >
          <IconSparkle size={Math.max(8, dw * 0.17)} color="#FFE9B8" />
        </Animated.View>

        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: -dw * 0.16,
            right: -dw * 0.08,
            opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] }),
            transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [0.88, 1.1] }) }],
            zIndex: 5,
          }}
        >
          <IconSparkle size={Math.max(11, dw * 0.26)} color="#FFE4A6" />
        </Animated.View>
      </Animated.View>
    </View>
  );
}

function LaneGuides({ size }: { size: number }) {
  const marbleD = size * MARBLE_D_NORM;
  const ring = marbleD * 1.5;
  const teams = Object.keys(SAFE_LANES) as (keyof typeof SAFE_LANES)[];
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {teams.map((team) =>
        SAFE_LANES[team].map((pos, i) => {
          const g = glowOf(team);
          const sz = ring * (1 - i * 0.04);
          return (
            <View
              key={`${team}:${i}`}
              style={{
                position: 'absolute',
                left: pos[0] * size - sz / 2,
                top: pos[1] * size - sz / 2,
                width: sz,
                height: sz,
                borderRadius: sz,
                borderWidth: Math.max(1.2, size * 0.0034),
                borderColor: g.line,
                backgroundColor: g.soft,
                opacity: 0.36,
                zIndex: 5,
              }}
            />
          );
        }),
      )}
    </View>
  );
}

type RingPos = { x: number; z: number; team: TableMarble['team'] };

function HighlightRings({
  highlights,
  positions,
  size,
}: {
  highlights: UiHighlight[];
  positions: Map<string, RingPos>;
  size: number;
}) {
  const selectableActive = highlights.some((h) => h.tone === 'selectable');
  const focusActive = highlights.some((h) => h.tone !== 'selectable');
  const slow = usePulse(selectableActive, 900);
  const fast = usePulse(focusActive, 640);
  const marbleD = size * MARBLE_D_NORM;
  const ring = marbleD * 2.35;
  const halo = marbleD * 3.5;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {highlights.map((h) => {
        const pos = positions.get(h.id);
        if (!pos) return null;
        const cx = pos.x * size;
        const cy = pos.z * size;
        const isSelectable = h.tone === 'selectable';
        const v = isSelectable ? slow : fast;
        const g = glowOf(pos.team);
        const enemy = h.tone === 'enemy';
        const line = enemy ? ENEMY_LINE : h.tone === 'selected' ? '#FFF6E4' : g.line;
        const soft = enemy ? ENEMY_SOFT : g.soft;
        const glowC = enemy ? ENEMY_GLOW : g.glow;
        const r = h.tone === 'selected' ? ring * 1.16 : ring;
        return (
          <View key={`${h.id}:${h.tone}`} style={StyleSheet.absoluteFill} pointerEvents="none">
            <Animated.View
              style={{
                position: 'absolute',
                left: cx - halo / 2,
                top: cy - halo / 2,
                width: halo,
                height: halo,
                borderRadius: halo,
                backgroundColor: soft,
                zIndex: 8,
                opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0.95] }),
                transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.86, 1.1] }) }],
                ...glowBox(glowC, marbleD * 1.15),
              }}
            />
            <Animated.View
              style={{
                position: 'absolute',
                left: cx - r / 2,
                top: cy - r / 2,
                width: r,
                height: r,
                borderRadius: r,
                borderWidth: h.tone === 'selected' ? Math.max(2.6, size * 0.0072) : Math.max(2, size * 0.0054),
                borderColor: line,
                backgroundColor: soft,
                zIndex: 9,
                opacity: v.interpolate({ inputRange: [0, 1], outputRange: isSelectable ? [0.75, 1] : [0.85, 1] }),
                transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: isSelectable ? [0.9, 1.1] : [0.95, 1.07] }) }],
                ...glowBox(glowC, marbleD * 0.75),
              }}
            />
            {h.tone === 'selected' ? (
              <View
                style={{
                  position: 'absolute',
                  left: cx - (ring * 1.5) / 2,
                  top: cy - (ring * 1.5) / 2,
                  width: ring * 1.5,
                  height: ring * 1.5,
                  borderRadius: ring,
                  borderWidth: 1.2,
                  borderColor: 'rgba(255,246,228,0.85)',
                  zIndex: 9,
                  ...glowBox(glowC, marbleD * 0.9),
                }}
              />
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

function RouteLayer({ routes, size }: { routes: UiRoute[]; size: number }) {
  const key = routes
    .map((r) => `${r.color}:${r.points.map((p) => `${p[0].toFixed(4)},${p[1].toFixed(4)}`).join(';')}`)
    .join('|');
  const points = useMemo(() => {
    const list: { x: number; y: number; index: number; total: number; color: string; glow: string; strong: boolean }[] = [];
    for (const r of routes) {
      const total = r.points.length;
      r.points.forEach((p, i) => {
        if (i === total - 1 && total > 1) return;
        list.push({ x: p[0], y: p[1], index: i, total, color: r.color, glow: r.glow, strong: r.strong });
      });
    }
    return list;
  }, [routes]);
  const maxTotal = Math.max(2, ...routes.map((r) => r.points.length)) + 1;
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!points.length) return undefined;
    v.setValue(0);
    const loop = Animated.loop(
      Animated.timing(v, {
        toValue: maxTotal,
        duration: maxTotal * 82,
        easing: Easing.linear,
        useNativeDriver: false,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [key, maxTotal, v, points.length]);
  if (!points.length) return null;
  const dot = Math.max(6.5, size * 0.018);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {points.map((pt, i) => {
        const center = pt.index + 0.5;
        const clamped = Math.min(maxTotal - 0.6, Math.max(0.6, center));
        const base = pt.strong ? 0.42 : 0.2;
        const opacity = v.interpolate({
          inputRange: [0, clamped - 0.4, clamped, clamped + 0.4, maxTotal],
          outputRange: [base, base, 1, base, base],
          extrapolate: 'clamp',
        });
        const scale = v.interpolate({
          inputRange: [0, clamped - 0.4, clamped, clamped + 0.4, maxTotal],
          outputRange: [0.75, 0.75, 1.35, 0.75, 0.75],
          extrapolate: 'clamp',
        });
        const d = dot;
        return (
          <Animated.View
            key={`${key.slice(0, 16)}:${i}`}
            style={{
              position: 'absolute',
              left: pt.x * size - d / 2,
              top: pt.y * size - d / 2,
              width: d,
              height: d,
              borderRadius: d,
              backgroundColor: pt.color,
              borderWidth: 1,
              borderColor: 'rgba(16,12,8,0.55)',
              zIndex: 8,
              opacity,
              transform: [{ scale }],
              ...glowBox(pt.glow, d * 1.1),
            }}
          />
        );
      })}
    </View>
  );
}

function DestLayer({ dests, size }: { dests: UiDest[]; size: number }) {
  const active = dests.length > 0;
  const pulse = usePulse(active, 760);
  if (!active) return null;
  const ringBase = Math.max(26, Math.min(44, size * 0.068));
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {dests.map((dest) => {
        const ring = dest.tone === 'step' ? ringBase * 0.88 : ringBase;
        const cx = dest.x * size;
        const cy = dest.y * size;
        const badgeText = dest.badge ?? '';
        const badgeW = Math.max(28, badgeText.length * Math.max(8.5, ring * 0.32) + 16);
        return (
          <View key={dest.key} style={StyleSheet.absoluteFill} pointerEvents="none">
            <Animated.View
              style={{
                position: 'absolute',
                left: cx - ring / 2,
                top: cy - ring / 2,
                width: ring,
                height: ring,
                borderRadius: ring,
                borderWidth: Math.max(2.4, ring * 0.11),
                borderColor: dest.color,
                backgroundColor: dest.soft,
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 18,
                opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.88, 1] }),
                transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.93, 1.08] }) }],
                ...glowBox(dest.glow, ring * 0.42),
              }}
            >
              <View
                style={{
                  width: ring * 0.34,
                  height: ring * 0.34,
                  borderRadius: ring,
                  backgroundColor: dest.color,
                }}
              />
            </Animated.View>
            {badgeText ? (
              <View
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  left: cx - badgeW / 2,
                  top: cy - ring * 0.5 - Math.max(16, ring * 0.64),
                  minWidth: badgeW,
                  height: Math.max(17, ring * 0.62),
                  paddingHorizontal: 6,
                  borderRadius: Math.max(8.5, ring * 0.31),
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: 'rgba(13,11,9,0.95)',
                  borderWidth: 1.4,
                  borderColor: dest.color,
                  zIndex: 19,
                  ...glowBox(dest.glow, ring * 0.2),
                }}
              >
                <Text
                  allowFontScaling={false}
                  style={{
                    fontFamily: FF.extrabold,
                    fontSize: Math.max(9, ring * 0.36),
                    lineHeight: Math.max(11.5, ring * 0.46),
                    color: '#FFF4E2',
                    letterSpacing: 0.3,
                  }}
                >
                  {badgeText}
                </Text>
              </View>
            ) : null}
            {dest.sub ? (
              <View
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  left: cx - 64,
                  top: cy + ring * 0.58,
                  width: 128,
                  alignItems: 'center',
                  zIndex: 19,
                }}
              >
                <Text
                  allowFontScaling={false}
                  numberOfLines={1}
                  style={{
                    paddingHorizontal: 6,
                    paddingVertical: 1.5,
                    borderRadius: 6,
                    overflow: 'hidden',
                    backgroundColor: 'rgba(13,11,9,0.9)',
                    fontFamily: FF.bold,
                    fontSize: Math.max(7.8, ring * 0.27),
                    color: dest.tone === 'capture' ? '#FFC7BF' : '#F3E7CF',
                    textAlign: 'center',
                  }}
                >
                  {dest.sub}
                </Text>
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

type TrailItem = { id: number; x: number; y: number; color: string; soft: string; glow: string };

function TrailDot({ item, size }: { item: TrailItem; size: number }) {
  const [t] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(t, {
      toValue: 1,
      duration: 560,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();
  }, [t]);
  const d = Math.max(20, size * 0.056);
  return (
    <>
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: item.x * size - d / 2,
          top: item.y * size - d / 2,
          width: d,
          height: d,
          borderRadius: d,
          borderWidth: Math.max(2, size * 0.005),
          borderColor: item.color,
          backgroundColor: item.soft,
          zIndex: 11,
          opacity: t.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0.95, 0.9, 0] }),
          transform: [{ scale: t.interpolate({ inputRange: [0, 1], outputRange: [0.72, 1.45] }) }],
          ...glowBox(item.glow, d * 0.4),
        }}
      />
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: item.x * size - d * 0.1,
          top: item.y * size - d * 0.1,
          width: d * 0.2,
          height: d * 0.2,
          borderRadius: d,
          backgroundColor: item.color,
          zIndex: 11,
          opacity: t.interpolate({ inputRange: [0, 0.1, 0.7, 1], outputRange: [0.95, 1, 0.6, 0] }),
        }}
      />
    </>
  );
}

function FxItemView({ item, size }: { item: BoardFxItem; size: number }) {
  const [t] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(t, {
      toValue: 1,
      duration: 760,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [t]);
  const tone =
    item.kind === 'capture'
      ? '#FF8A7C'
      : item.kind === 'safe'
        ? '#8FE9B4'
        : item.kind === 'swap'
          ? '#B9D4FF'
          : '#FFD98A';
  const cx = item.x * size;
  const cy = item.y * size;
  const ring = Math.max(36, size * 0.095);
  const parts = item.kind === 'capture' ? 12 : 8;
  const dot = Math.max(4, size * 0.0098);
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { zIndex: 46 }]}>
      <Animated.View
        style={{
          position: 'absolute',
          left: cx - ring / 2,
          top: cy - ring / 2,
          width: ring,
          height: ring,
          borderRadius: ring,
          borderWidth: Math.max(2.6, size * 0.007),
          borderColor: tone,
          opacity: t.interpolate({ inputRange: [0, 0.12, 1], outputRange: [0.95, 0.85, 0] }),
          transform: [{ scale: t.interpolate({ inputRange: [0, 1], outputRange: [0.45, 2.4] }) }],
          ...glowBox(tone, ring * 0.35),
        }}
      />
      {item.kind === 'capture' || item.kind === 'home' ? (
        <Animated.View
          style={{
            position: 'absolute',
            left: cx - ring * 0.36,
            top: cy - ring * 0.36,
            width: ring * 0.72,
            height: ring * 0.72,
            borderRadius: ring,
            borderWidth: 2,
            borderColor: '#FFF3D6',
            opacity: t.interpolate({ inputRange: [0, 0.08, 0.7, 1], outputRange: [0, 0.9, 0.5, 0] }),
            transform: [{ scale: t.interpolate({ inputRange: [0, 1], outputRange: [0.4, 2.9] }) }],
          }}
        />
      ) : null}
      {item.kind !== 'swap'
        ? Array.from({ length: parts }).map((_, i) => {
            const ang = (i / parts) * Math.PI * 2 + 0.35;
            const dist = size * (0.05 + (i % 3) * 0.018);
            const dd = dot * (i % 2 === 0 ? 1 : 0.72);
            return (
              <Animated.View
                key={i}
                style={{
                  position: 'absolute',
                  left: cx - dd / 2,
                  top: cy - dd / 2,
                  width: dd,
                  height: dd,
                  borderRadius: dd,
                  backgroundColor: i % 2 ? '#FFF3D6' : tone,
                  opacity: t.interpolate({ inputRange: [0, 0.1, 0.68, 1], outputRange: [0, 1, 0.85, 0] }),
                  transform: [
                    { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(ang) * dist] }) },
                    { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(ang) * dist] }) },
                  ],
                }}
              />
            );
          })
        : null}
      {item.label ? (
        <Animated.Text
          allowFontScaling={false}
          style={{
            position: 'absolute',
            left: cx - 80,
            top: cy - size * 0.06,
            width: 160,
            textAlign: 'center',
            fontFamily: FF.extrabold,
            fontSize: Math.max(9.5, size * 0.022),
            letterSpacing: 1.3,
            color: item.kind === 'capture' ? '#FFC7BF' : '#FFE9BC',
            textShadowColor: 'rgba(0,0,0,0.8)',
            textShadowRadius: 4,
            textShadowOffset: { width: 0, height: 1 },
            opacity: t.interpolate({ inputRange: [0, 0.12, 0.72, 1], outputRange: [0, 1, 1, 0] }),
            transform: [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [6, -size * 0.05] }) }],
          }}
        >
          {item.label}
        </Animated.Text>
      ) : null}
    </View>
  );
}

const CONFETTI_COLORS = ['#F6CE7B', '#FF8A7C', '#8FE9B4', '#B9D4FF', '#FFF3D6', '#E7BE7A'];

function WinConfetti({ size }: { size: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: 26 }).map((_, i) => {
        const seed = (i * 9301 + 49297) % 233280;
        const r = seed / 233280;
        const r2 = ((i * 4517 + 1973) % 9973) / 9973;
        return {
          left: (i / 26) * 0.96 + r * 0.04,
          delay: Math.round(r * 500),
          dur: 1900 + Math.round(r2 * 1100),
          sway: (r2 - 0.5) * size * 0.08,
          color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          w: Math.max(5, size * 0.011) * (i % 3 === 0 ? 1.5 : 1),
          h: Math.max(8, size * 0.016),
          rot: 200 + Math.round(r2 * 420),
        };
      }),
    [size],
  );
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { zIndex: 47, overflow: 'hidden' }]}>
      {pieces.map((p, i) => (
        <ConfettiPiece key={i} size={size} {...p} />
      ))}
    </View>
  );
}

function ConfettiPiece({
  size,
  left,
  delay,
  dur,
  sway,
  color,
  w,
  h,
  rot,
}: {
  size: number;
  left: number;
  delay: number;
  dur: number;
  sway: number;
  color: string;
  w: number;
  h: number;
  rot: number;
}) {
  const [t] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.timing(t, {
        toValue: 1,
        duration: dur,
        easing: Easing.in(Easing.quad),
        useNativeDriver: false,
      }).start();
    }, delay);
    return () => clearTimeout(timer);
  }, [t, delay, dur]);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: left * size,
        top: -size * 0.04,
        width: w,
        height: h,
        borderRadius: 2,
        backgroundColor: color,
        opacity: t.interpolate({ inputRange: [0, 0.05, 0.8, 1], outputRange: [0, 1, 1, 0] }),
        transform: [
          { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, size * 1.08] }) },
          { translateX: t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, sway, 0] }) },
          { rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${rot}deg`] }) },
        ],
      }}
    />
  );
}

export type JackarooBoardProps = {
  size: number;
  marbles: VisualMarble[];
  showDeck?: boolean;
  onDeckPress?: () => void;
  shuffleNonce?: number;
  moves?: Record<string, RunnerMove>;
  onMovesDone?: (nonce: number) => void;
  highlights?: UiHighlight[];
  dests?: UiDest[];
  routes?: UiRoute[];
  fx?: BoardFxItem[];
  onMarblePress?: (id: string) => void;
  onDestPress?: (key: string) => void;
  onStep?: (index: number, back: boolean) => void;
};

export function JackarooBoard({
  size,
  marbles,
  showDeck = true,
  onDeckPress,
  shuffleNonce = 0,
  moves,
  onMovesDone,
  highlights = [],
  dests = [],
  routes = [],
  fx = [],
  onMarblePress,
  onDestPress,
  onStep,
}: JackarooBoardProps) {
  const [done, setDone] = useState<{ nonce: number; ids: string[] }>({ nonce: 0, ids: [] });
  const firedRef = useRef(0);
  const onMovesDoneRef = useRef(onMovesDone);
  useEffect(() => {
    onMovesDoneRef.current = onMovesDone;
  }, [onMovesDone]);

  const wrapRef = useRef<ComponentRef<typeof View>>(null);
  const rectRef = useRef({ x: 0, y: 0 });
  const measure = useCallback(() => {
    const node = wrapRef.current;
    if (node && typeof node.measureInWindow === 'function') {
      node.measureInWindow((x: number, y: number) => {
        rectRef.current = { x, y };
      });
    }
  }, []);

  const [trail, setTrail] = useState<TrailItem[]>([]);
  const trailIdRef = useRef(0);
  const trailTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const onMarbleSurface = useCallback((x: number, y: number, team: TableMarble['team']) => {
    const g = glowOf(team);
    trailIdRef.current += 1;
    const id = trailIdRef.current;
    setTrail((prev) => [...prev.slice(-12), { id, x, y, color: g.line, soft: g.soft, glow: g.glow }]);
    const timer = setTimeout(() => {
      trailTimersRef.current.delete(timer);
      setTrail((prev) => prev.filter((t) => t.id !== id));
    }, 640);
    trailTimersRef.current.add(timer);
  }, []);
  useEffect(() => {
    const timers = trailTimersRef.current;
    return () => {
      timers.forEach(clearTimeout);
      timers.clear();
    };
  }, []);

  const interactive = highlights.length > 0 || dests.length > 0;
  const handleBoardPress = useCallback(
    (e: GestureResponderEvent) => {
      const ne = e.nativeEvent as unknown as {
        pageX?: number;
        pageY?: number;
        locationX?: number;
        locationY?: number;
      };
      let lx = 0;
      let ly = 0;
      if (typeof ne.pageX === 'number' && typeof ne.pageY === 'number' && (rectRef.current.x !== 0 || rectRef.current.y !== 0)) {
        lx = ne.pageX - rectRef.current.x;
        ly = ne.pageY - rectRef.current.y;
      } else {
        lx = ne.locationX ?? 0;
        ly = ne.locationY ?? 0;
      }
      const nx = lx / size;
      const ny = ly / size;
      const destR = Math.max(0.036, 26 / size);
      let bestDest: UiDest | null = null;
      let bestD = destR;
      for (const d of dests) {
        const dist = Math.hypot(d.x - nx, d.y - ny);
        if (dist <= bestD) {
          bestD = dist;
          bestDest = d;
        }
      }
      if (bestDest) {
        onDestPress?.(bestDest.key);
        return;
      }
      const marbleR = Math.max(0.05, 26 / size);
      let bestId: string | null = null;
      let bestM = marbleR;
      for (const h of highlights) {
        const m = marbles.find((x) => x.id === h.id);
        if (!m) continue;
        const dist = Math.hypot(m.x - nx, m.z - ny);
        if (dist <= bestM) {
          bestM = dist;
          bestId = h.id;
        }
      }
      if (bestId) onMarblePress?.(bestId);
    },
    [dests, highlights, marbles, onDestPress, onMarblePress, size],
  );

  const active = (Object.entries(moves ?? {}) as [string, RunnerMove][]).filter(
    ([, mv]) => mv.path.length > 0,
  );
  const activeNonce = active.length ? active[0][1].nonce : 0;
  const doneIds = done.nonce === activeNonce ? done.ids : [];
  const activeIds = active.map(([id]) => id);
  const activeKey = activeIds.slice().sort().join('|');

  const activeNonceRef = useRef(activeNonce);
  useEffect(() => {
    activeNonceRef.current = activeNonce;
  }, [activeNonce]);
  const handleRunnerDone = useCallback((id: string) => {
    const nonce = activeNonceRef.current;
    setDone((prev) => ({
      nonce,
      ids: prev.nonce === nonce ? (prev.ids.includes(id) ? prev.ids : [...prev.ids, id]) : [id],
    }));
  }, []);

  useEffect(() => {
    if (!activeNonce || !activeIds.length) return;
    if (
      done.nonce === activeNonce &&
      activeIds.every((id) => done.ids.includes(id)) &&
      firedRef.current !== activeNonce
    ) {
      firedRef.current = activeNonce;
      onMovesDoneRef.current?.(activeNonce);
    }
  }, [done, activeNonce, activeKey, activeIds]);

  const step = Math.max(0.9, size * 0.0028);
  const layers = [7, 6, 5, 4, 3, 2, 1];
  const [spark] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(spark, {
          toValue: 1,
          duration: 1700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(spark, {
          toValue: 0,
          duration: 1700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [spark]);

  const webLayerFilter = (i: number) =>
    Platform.OS === 'web'
      ? ({
          filter: `brightness(${(0.32 + 0.035 * (7 - i)).toFixed(2)}) saturate(0.82)`,
        } as object)
      : { tintColor: i > 3 ? '#2A1B0D' : '#4A3219' };

  const positions = useMemo(() => {
    const map = new Map<string, RingPos>();
    for (const m of marbles) map.set(m.id, { x: m.x, z: m.z, team: m.team });
    return map;
  }, [marbles]);

  const winFx = fx.filter((f) => f.kind === 'win');

  return (
    <View
      ref={wrapRef}
      onLayout={measure}
      pointerEvents="box-none"
      style={{ width: size, height: size }}
    >
      <Svg
        pointerEvents="none"
        width={size * 1.16}
        height={size * 1.16}
        viewBox="0 0 100 100"
        style={{ position: 'absolute', left: -size * 0.08, top: size * 0.015 }}
      >
        <Defs>
          <RadialGradient id="boardShadow" cx="50" cy="52" r="50" gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor="#000000" stopOpacity={0.62} />
            <Stop offset="0.55" stopColor="#000000" stopOpacity={0.34} />
            <Stop offset="1" stopColor="#000000" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx={50} cy={55} rx={42} ry={34} fill="url(#boardShadow)" />
      </Svg>

      <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width: size, height: size }}>
        {layers.map((i) => (
          <Image
            key={i}
            source={JACKAROO_IMAGES.board}
            resizeMode="contain"
            style={[
              { position: 'absolute', left: 0, top: i * step, width: size, height: size },
              webLayerFilter(i),
            ]}
          />
        ))}
        <Image
          source={JACKAROO_IMAGES.board}
          resizeMode="contain"
          style={[
            { position: 'absolute', left: 0, top: 0, width: size, height: size },
            Platform.OS === 'web'
              ? ({ filter: 'drop-shadow(0px 10px 12px rgba(0,0,0,0.42))' } as object)
              : null,
          ]}
        />
      </View>

      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: size * 0.7,
          top: size * 0.2,
          opacity: spark.interpolate({ inputRange: [0, 1], outputRange: [0.18, 0.72] }),
          transform: [{ scale: spark.interpolate({ inputRange: [0, 1], outputRange: [0.75, 1.05] }) }],
          zIndex: 7,
        }}
      >
        <IconSparkle size={Math.max(9, size * 0.03)} color="#FFE8B2" />
      </Animated.View>
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: size * 0.22,
          top: size * 0.7,
          opacity: spark.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0.16] }),
          transform: [{ scale: spark.interpolate({ inputRange: [0, 1], outputRange: [1.05, 0.75] }) }],
          zIndex: 7,
        }}
      >
        <IconSparkle size={Math.max(7, size * 0.022)} color="#FFE8B2" />
      </Animated.View>

      <LaneGuides size={size} />
      <RouteLayer routes={routes} size={size} />
      <HighlightRings highlights={highlights} positions={positions} size={size} />

      {trail.map((t) => (
        <TrailDot key={t.id} item={t} size={size} />
      ))}

      {marbles
        .filter((m) => !activeIds.includes(m.id) || doneIds.includes(m.id))
        .map((m) => (
          <BoardMarbleItem
            key={m.id}
            marble={{ id: m.id, team: m.team, x: m.x, z: m.z, zone: m.zone }}
            size={size}
          />
        ))}

      {active
        .filter(([id]) => !doneIds.includes(id))
        .map(([id, mv]) => {
          const team = (marbles.find((m) => m.id === id)?.team ?? 'gold') as TableMarble['team'];
          return (
            <MarbleRunner
              key={`${id}:${mv.nonce}`}
              id={id}
              team={team}
              size={size}
              from={mv.from}
              path={mv.path}
              kind={mv.kind}
              onDone={handleRunnerDone}
              onStep={onStep}
              onSpot={onMarbleSurface}
            />
          );
        })}

      <DestLayer dests={dests} size={size} />

      {interactive ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Board"
          onPress={handleBoardPress}
          style={[StyleSheet.absoluteFill, { zIndex: 26 }]}
        />
      ) : null}

      {showDeck ? (
        <BoardDeck size={size} onPress={onDeckPress} shuffleNonce={shuffleNonce} />
      ) : null}

      {fx
        .filter((f) => f.kind !== 'win')
        .map((f) => (
          <FxItemView key={f.id} item={f} size={size} />
        ))}
      {winFx.map((f) => (
        <WinConfetti key={f.id} size={size} />
      ))}
    </View>
  );
}
