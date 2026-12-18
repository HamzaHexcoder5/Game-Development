import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, G, LinearGradient as SvgLinearGradient, Mask, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { INTRO_IMAGES } from '../assets/jackaroo';
import { IconSparkle } from '../components/Icons';
import { FF } from '../theme/fonts';
import { DEBUG_ENABLED } from './debug';
import { PLAYERS, type Team } from './data';

const MARBLE_HEX: Record<Team, string> = {
  gold: '#2f6bff',
  blue: '#1fbf55',
  red: '#e5303c',
  green: '#ffc933',
};

export const GLORY_CLOSE_AT = DEBUG_ENABLED ? 60000 : 2300;
export const GLORY_TOTAL_MS = GLORY_CLOSE_AT + 820;
export const GRIEF_CLOSE_AT = DEBUG_ENABLED ? 60000 : 2550;
export const GRIEF_TOTAL_MS = GRIEF_CLOSE_AT + 820;
export const INTRO_CLOSE_AT = DEBUG_ENABLED ? 300000 : 2450;
export const INTRO_TOTAL_MS = DEBUG_ENABLED ? 302000 : 3500;

function glowBox(color: string, radius: number): object {
  if (Platform.OS === 'web') {
    return { boxShadow: `0 0 ${Math.round(radius)}px ${color}` } as object;
  }
  return {
    shadowColor: color,
    shadowOpacity: 0.85,
    shadowRadius: radius / 2.4,
    shadowOffset: { width: 0, height: 0 },
  };
}

function useLoop(from: number, to: number, half: number, active = true) {
  const [v] = useState(() => new Animated.Value(from));
  useEffect(() => {
    if (!active) return undefined;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: to, duration: half, easing: Easing.inOut(Easing.quad), useNativeDriver: false }),
        Animated.timing(v, { toValue: from, duration: half, easing: Easing.inOut(Easing.quad), useNativeDriver: false }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [v, from, to, half, active]);
  return v;
}

function Star({ x, y, size, delay, panelW }: { x: number; y: number; size: number; delay: number; panelW: number }) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(v, { toValue: 1, duration: 1500, easing: Easing.inOut(Easing.quad), useNativeDriver: false }),
        Animated.timing(v, { toValue: 0, duration: 1500, easing: Easing.inOut(Easing.quad), useNativeDriver: false }),
        Animated.delay(delay),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [v, delay]);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: x * panelW - size / 2,
        top: y * panelW - size / 2,
        opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.18, 1] }),
        transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1.12] }) }],
        zIndex: 6,
      }}
    >
      <IconSparkle size={size} color="#fff3c4" />
    </Animated.View>
  );
}

function RoundAvatar({ team, size }: { team: Team; size: number }) {
  return (
    <View style={{ width: size, height: size }}>
      <LinearGradient
        colors={['#fff1b8', '#c78b27', '#f4cb62', '#8c5a14', '#fff1b8']}
        start={{ x: 0.05, y: 0 }}
        end={{ x: 0.95, y: 1 }}
        style={{
          width: size,
          height: size,
          borderRadius: size,
          padding: size * 0.085,
          ...glowBox(`${MARBLE_HEX[team]}AA`, size * 0.42),
        }}
      >
        <View
          style={{
            flex: 1,
            borderRadius: size,
            overflow: 'hidden',
            backgroundColor: '#10162c',
            borderWidth: Math.max(1, size * 0.022),
            borderColor: 'rgba(255,232,160,0.6)',
          }}
        >
          <Image source={PLAYERS[team].avatar} resizeMode="cover" style={{ width: '100%', height: '100%' }} />
        </View>
      </LinearGradient>
      <View
        style={{
          position: 'absolute',
          right: -size * 0.06,
          bottom: -size * 0.06,
          width: size * 0.34,
          height: size * 0.34,
          borderRadius: size,
          backgroundColor: '#d9a940',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            width: size * 0.24,
            height: size * 0.24,
            borderRadius: size,
            backgroundColor: MARBLE_HEX[team],
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.35)',
          }}
        />
      </View>
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: size * 0.5 - size * 0.075,
          top: -size * 0.13,
          width: size * 0.15,
          height: size * 0.15,
          transform: [{ rotate: '45deg' }],
          backgroundColor: '#1fbdb1',
          borderWidth: 1,
          borderColor: '#b6fff5',
        }}
      />
    </View>
  );
}

function Part({ x, y, a, d, dur, s, color }: { x: number; y: number; a: number; d: number; dur: number; s: number; color: string }) {
  const [t] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(t, { toValue: 1, duration: dur, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
  }, [t, dur]);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: x - s / 2,
        top: y - s / 2,
        width: s,
        height: s,
        borderRadius: s,
        backgroundColor: color,
        opacity: t.interpolate({ inputRange: [0, 0.15, 1], outputRange: [1, 1, 0] }),
        transform: [
          { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(a) * d] }) },
          { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(a) * d] }) },
          { scale: t.interpolate({ inputRange: [0, 1], outputRange: [1, 0.25] }) },
        ],
      }}
    />
  );
}

function Burst({
  x,
  y,
  panelW,
  ringSize,
  count,
  minD,
  maxD,
  color,
  ringColor,
  maxScale = 2.9,
  dur = 900,
}: {
  x: number;
  y: number;
  panelW: number;
  ringSize: number;
  count: number;
  minD: number;
  maxD: number;
  color: string;
  ringColor: string;
  maxScale?: number;
  dur?: number;
}) {
  const [t] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(t, { toValue: 1, duration: dur, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
  }, [t, dur]);
  const k = panelW / 825;
  const parts = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        a: (i * 2.399963 + 0.6) % 6.283,
        d: (minD + (((i * 37 + 13) % 100) / 100) * (maxD - minD)) * k,
        dur: 650 + ((i * 53) % 100) * 6,
        s: (4.5 + (((i * 29) % 100) / 100) * 3.5) * Math.min(1.3, k * 1.6),
      })),
    [count, minD, maxD, k],
  );
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Animated.View
        style={{
          position: 'absolute',
          left: x * panelW - ringSize / 2,
          top: y * panelW - ringSize / 2,
          width: ringSize,
          height: ringSize,
          borderRadius: ringSize,
          borderWidth: Math.max(2, ringSize * 0.03),
          borderColor: ringColor,
          opacity: t.interpolate({ inputRange: [0, 0.2, 1], outputRange: [1, 0.85, 0] }),
          transform: [{ scale: t.interpolate({ inputRange: [0, 1], outputRange: [0.3, maxScale] }) }],
          ...glowBox(ringColor, ringSize * 0.2),
        }}
      />
      {parts.map((p, i) => (
        <Part key={i} x={x * panelW} y={y * panelW} {...p} color={color} />
      ))}
    </View>
  );
}

function ShineSweep({ panelW, panelH, delay = 1400 }: { panelW: number; panelH: number; delay?: number }) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const run = () => {
      v.setValue(0);
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 1650, easing: Easing.inOut(Easing.quad), useNativeDriver: false }),
        Animated.delay(5200),
      ]).start(({ finished }) => {
        if (finished) run();
      });
    };
    const timer = setTimeout(run, delay);
    return () => clearTimeout(timer);
  }, [v, delay]);
  const bandW = panelW * 0.36;
  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: panelW * 0.03,
        right: panelW * 0.03,
        top: panelW * 0.03,
        bottom: panelW * 0.03,
        borderRadius: panelW * 0.07,
        overflow: 'hidden',
      }}
    >
      <Animated.View
        style={{
          position: 'absolute',
          top: -panelH * 0.35,
          height: panelH * 1.7,
          width: bandW,
          transform: [
            { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-panelW * 1.1, panelW * 1.25] }) },
            { rotate: '16deg' },
          ],
        }}
      >
        <LinearGradient
          colors={['rgba(255,244,200,0)', 'rgba(255,244,200,0.42)', 'rgba(255,244,200,0)']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
}

function RaysLayer({ W, H, opacity }: { W: number; H: number; opacity: Animated.AnimatedInterpolation<number> }) {
  const [rot] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(rot, { toValue: 1, duration: 60000, easing: Easing.linear, useNativeDriver: false }),
    );
    loop.start();
    return () => loop.stop();
  }, [rot]);
  const R = Math.max(W, H) * 1.75;
  const wedges = useMemo(() => {
    const out: string[] = [];
    for (let i = 0; i < 24; i += 1) {
      const a0 = ((i * 15 - 2.5) * Math.PI) / 180;
      const a1 = ((i * 15 + 2.5) * Math.PI) / 180;
      const c = R;
      const x0 = c + Math.cos(a0) * c;
      const y0 = c + Math.sin(a0) * c;
      const x1 = c + Math.cos(a1) * c;
      const y1 = c + Math.sin(a1) * c;
      out.push(`M${c} ${c}L${x0.toFixed(1)} ${y0.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}Z`);
    }
    return out;
  }, [R]);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: W / 2 - R,
        top: H / 2 - R,
        width: R * 2,
        height: R * 2,
        opacity,
        transform: [{ rotate: rot.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }],
      }}
    >
      <Svg width={R * 2} height={R * 2} viewBox={`0 0 ${R * 2} ${R * 2}`}>
        <Defs>
          <RadialGradient id="rayFade" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#ffffff" stopOpacity={1} />
            <Stop offset="0.35" stopColor="#ffffff" stopOpacity={0.85} />
            <Stop offset="0.55" stopColor="#ffffff" stopOpacity={0.4} />
            <Stop offset="1" stopColor="#ffffff" stopOpacity={0} />
          </RadialGradient>
          <Mask id="rayMask">
            <Rect x={0} y={0} width={R * 2} height={R * 2} fill="url(#rayFade)" />
          </Mask>
        </Defs>
        <G mask="url(#rayMask)">
          {wedges.map((d, i) => (
            <Path key={i} d={d} fill="rgba(255,208,110,0.5)" />
          ))}
        </G>
      </Svg>
    </Animated.View>
  );
}

const INTRO_TEAM_ORDER: Team[] = ['gold', 'blue', 'red', 'green'];
const INTRO_SLOTS: [number, number][] = [
  [(184 - 19) / 825, (641 - 210) / 707],
  [(266 - 19) / 825, (641 - 210) / 707],
  [(680 - 19) / 825, (641 - 210) / 707],
  [(598 - 19) / 825, (641 - 210) / 707],
];
const INTRO_SPARKS: [number, number, number][] = [
  [52, 358, 0],
  [812, 358, 0.37],
  [52, 848, 0.74],
  [812, 848, 1.11],
  [432, 290, 1.48],
  [432, 567, 1.85],
  [432, 716, 2.22],
  [359, 641, 2.59],
  [505, 641, 2.96],
];

export function MatchIntro() {
  const { width: W, height: H } = useWindowDimensions();
  const panelW = Math.min(W * 0.94, ((H - 70) * 825) / 707);
  const panelH = (panelW * 707) / 825;
  const u = panelW / 825;
  const avSize = 54 * u;
  const [bd] = useState(() => new Animated.Value(0));
  const [p] = useState(() => new Animated.Value(0));
  const [ex] = useState(() => new Animated.Value(0));
  const [exBd] = useState(() => new Animated.Value(0));
  const [exAv] = useState(() => new Animated.Value(0));
  const avVs = useMemo(() => INTRO_TEAM_ORDER.map(() => new Animated.Value(0)), []);
  const [burst, setBurst] = useState(false);
  const glow = useLoop(1, 0.35, 1800);

  useEffect(() => {
    Animated.timing(bd, { toValue: 1, duration: DEBUG_ENABLED ? 500 : 420, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
    Animated.timing(p, {
      toValue: 1,
      duration: DEBUG_ENABLED ? 1400 : 900,
      easing: Easing.bezier(0.17, 1.2, 0.3, 1),
      useNativeDriver: false,
    }).start();
    avVs.forEach((v, i) => {
      Animated.sequence([
        Animated.delay(DEBUG_ENABLED ? 1600 + i * 150 : 820 + i * 120),
        Animated.timing(v, {
          toValue: 1,
          duration: DEBUG_ENABLED ? 1100 : 680,
          easing: Easing.bezier(0.2, 0.9, 0.3, 1),
          useNativeDriver: false,
        }),
      ]).start();
    });
    const tBurst = setTimeout(() => setBurst(true), DEBUG_ENABLED ? 1800 : 620);
    const tClose = setTimeout(() => {
      Animated.timing(ex, { toValue: 1, duration: 560, delay: 360, easing: Easing.in(Easing.quad), useNativeDriver: false }).start();
      Animated.timing(exAv, { toValue: 1, duration: 300, easing: Easing.in(Easing.quad), useNativeDriver: false }).start();
      Animated.timing(exBd, { toValue: 1, duration: 400, delay: 560, easing: Easing.in(Easing.quad), useNativeDriver: false }).start();
    }, INTRO_CLOSE_AT);
    return () => {
      clearTimeout(tBurst);
      clearTimeout(tClose);
    };
  }, [bd, p, ex, exAv, exBd, avVs]);

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { zIndex: 54 }]}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: '#04060e' }]}>
        <Svg width={W} height={H} style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id="introBg" cx="50%" cy="46%" r="62%">
              <Stop offset="0" stopColor="#1a2146" />
              <Stop offset="0.55" stopColor="#0b1024" />
              <Stop offset="1" stopColor="#04060e" />
            </RadialGradient>
          </Defs>
          <Rect x={0} y={0} width={W} height={H} fill="url(#introBg)" />
        </Svg>
      </View>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#04060e', opacity: exBd }]} />
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { alignItems: 'center', justifyContent: 'center', opacity: bd.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' }) },
        ]}
      >
        <Animated.View
          style={{
            width: panelW,
            height: panelH,
            opacity: ex.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
            transform: [
              { perspective: 1400 },
              { translateY: ex.interpolate({ inputRange: [0, 1], outputRange: [0, panelH * 0.05] }) },
              { rotateX: ex.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-16deg'] }) },
              { scale: ex.interpolate({ inputRange: [0, 1], outputRange: [1, 0.8] }) },
            ],
          }}
        >
          <Animated.View
            style={{
              width: panelW,
              height: panelH,
              opacity: p.interpolate({ inputRange: [0, 0.55, 1], outputRange: [0, 1, 1] }),
              transform: [
                { perspective: 1400 },
                { translateY: p.interpolate({ inputRange: [0, 1], outputRange: [panelH * 0.07, 0] }) },
                { rotateX: p.interpolate({ inputRange: [0, 1], outputRange: ['22deg', '0deg'] }) },
                { scale: p.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) },
              ],
            }}
          >
            <Image
              source={INTRO_IMAGES.matchIntro}
              resizeMode="contain"
              style={{ position: 'absolute', left: 0, top: 0, width: panelW, height: panelH }}
            />
            <ShineSweep panelW={panelW} panelH={panelH} delay={DEBUG_ENABLED ? 2400 : 1400} />
            <Animated.View
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: panelW * 0.5 - panelW * 0.15,
                top: panelH * 0.6082 - panelW * 0.15,
                width: panelW * 0.3,
                height: panelW * 0.3,
                opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }),
              }}
            >
              <Svg width="100%" height="100%" viewBox="0 0 100 100">
                <Defs>
                  <RadialGradient id="introGlow" cx="50%" cy="50%" r="50%">
                    <Stop offset="0" stopColor="#FFD66E" stopOpacity={0.5} />
                    <Stop offset="0.55" stopColor="#FFD66E" stopOpacity={0.16} />
                    <Stop offset="1" stopColor="#FFD66E" stopOpacity={0} />
                  </RadialGradient>
                </Defs>
                <Circle cx={50} cy={50} r={50} fill="url(#introGlow)" />
              </Svg>
            </Animated.View>
            {INTRO_SPARKS.map(([sx, sy, dl], i) => (
              <Star key={i} x={(sx - 19) / 825} y={(sy - 210) / 707} size={Math.max(8, 15 * u)} delay={Math.round(dl * 1000)} panelW={panelW} />
            ))}
            {INTRO_TEAM_ORDER.map((team, i) => {
              const fx = INTRO_SLOTS[i][0];
              const fy = INTRO_SLOTS[i][1];
              const v = avVs[i];
              return (
                <Animated.View
                  key={team}
                  style={{
                    position: 'absolute',
                    left: fx * panelW - avSize / 2,
                    top: fy * panelH - avSize / 2,
                    width: avSize,
                    height: avSize,
                    opacity: v.interpolate({ inputRange: [0, 0.25, 1], outputRange: [0, 1, 1] }),
                    transform: [
                      { translateY: v.interpolate({ inputRange: [0, 0.62, 1], outputRange: [-2.7 * avSize, 0, 0] }) },
                      { scale: v.interpolate({ inputRange: [0, 0.62, 1], outputRange: [0.2, 1.2, 1] }) },
                      { scale: exAv.interpolate({ inputRange: [0, 1], outputRange: [1, 0.2] }) },
                    ],
                  }}
                >
                  <RoundAvatar team={team} size={avSize} />
                </Animated.View>
              );
            })}
            {burst ? (
              <Burst
                x={(432 - 19) / 825}
                y={(640 - 210) / 707}
                panelW={panelW}
                ringSize={150 * u}
                count={30}
                minD={70}
                maxD={260}
                color="#ffe28a"
                ringColor="#ffdc7c"
                maxScale={2.8}
                dur={900}
              />
            ) : null}
          </Animated.View>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

export type CapturedPanelProps = {
  captor: Team;
  victim: Team;
  message: string;
};

export function CapturedPanel({ captor, victim, message }: CapturedPanelProps) {
  const { width: W, height: H } = useWindowDimensions();
  const panelW = Math.min(W * 0.88, H * 0.78 * 0.84 * (825 / 708));
  const panelH = (panelW * 708) / 825;
  const u = panelW / 825;
  const k = u;
  const avSize = 54 * u;
  const [bd] = useState(() => new Animated.Value(0));
  const [bar] = useState(() => new Animated.Value(0));
  const [rays] = useState(() => new Animated.Value(0));
  const [panel] = useState(() => new Animated.Value(0));
  const [blIn] = useState(() => new Animated.Value(0));
  const [capAv] = useState(() => new Animated.Value(0));
  const [vicAv] = useState(() => new Animated.Value(0));
  const [msg] = useState(() => new Animated.Value(0));
  const [slash] = useState(() => new Animated.Value(0));
  const [dim] = useState(() => new Animated.Value(0));
  const [ex] = useState(() => new Animated.Value(0));
  const [flash] = useState(() => new Animated.Value(0));
  const [hot] = useState(() => new Animated.Value(0));
  const [glint] = useState(() => new Animated.Value(0));
  const [shake] = useState(() => new Animated.Value(0));
  const [ringOn, setRingOn] = useState(false);
  const zoom = useLoop(1, 1.03, 4200);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const ts = timers.current;
    const at = (fn: () => void, ms: number) => {
      ts.push(setTimeout(fn, ms));
    };
    const t0 = DEBUG_ENABLED ? 1.6 : 1;
    Animated.timing(bd, { toValue: 1, duration: 300 * t0, useNativeDriver: false }).start();
    Animated.timing(bar, { toValue: 1, duration: 380 * t0, easing: Easing.bezier(0.2, 0.8, 0.2, 1), useNativeDriver: false }).start();
    at(() => Animated.timing(rays, { toValue: 1, duration: 800 * t0, useNativeDriver: false }).start(), 250 * t0);
    at(() => Animated.timing(panel, { toValue: 1, duration: 430 * t0, easing: Easing.bezier(0.16, 1, 0.3, 1), useNativeDriver: false }).start(), 100 * t0);
    at(() => Animated.timing(blIn, { toValue: 1, duration: 380 * t0, easing: Easing.bezier(0.3, 0.8, 0.2, 1), useNativeDriver: false }).start(), 520 * t0);
    at(() => Animated.timing(capAv, { toValue: 1, duration: 450 * t0, easing: Easing.bezier(0.2, 0.9, 0.3, 1), useNativeDriver: false }).start(), 620 * t0);
    at(() => Animated.timing(vicAv, { toValue: 1, duration: 400 * t0, easing: Easing.bezier(0.2, 0.9, 0.3, 1), useNativeDriver: false }).start(), 680 * t0);
    at(() => Animated.timing(dim, { toValue: 1, duration: 500 * t0, useNativeDriver: false }).start(), 1000 * t0);
    at(() => Animated.timing(slash, { toValue: 1, duration: 380 * t0, easing: Easing.out(Easing.quad), useNativeDriver: false }).start(), 1000 * t0);
    at(() => Animated.timing(msg, { toValue: 1, duration: 420 * t0, useNativeDriver: false }).start(), 1000 * t0);
    at(() => {
      setRingOn(true);
      Animated.sequence([
        Animated.timing(flash, { toValue: 1, duration: 130 * t0, useNativeDriver: false }),
        Animated.timing(flash, { toValue: 0, duration: 220 * t0, useNativeDriver: false }),
      ]).start();
      Animated.sequence([
        Animated.timing(hot, { toValue: 1, duration: 90 * t0, useNativeDriver: false }),
        Animated.timing(hot, { toValue: 0, duration: 430 * t0, useNativeDriver: false }),
      ]).start();
      Animated.sequence([
        Animated.timing(glint, { toValue: 0.5, duration: 150 * t0, useNativeDriver: false }),
        Animated.timing(glint, { toValue: 1, duration: 370 * t0, useNativeDriver: false }),
      ]).start();
      Animated.timing(shake, { toValue: 1, duration: 340 * t0, easing: Easing.linear, useNativeDriver: false }).start();
    }, 400 * t0);
    at(() => {
      Animated.timing(msg, { toValue: 0, duration: 150, easing: Easing.in(Easing.quad), useNativeDriver: false }).start();
      Animated.timing(ex, { toValue: 1, duration: 340, delay: 160, easing: Easing.bezier(0.5, 0, 0.9, 0.4), useNativeDriver: false }).start();
      Animated.timing(rays, { toValue: 0, duration: 350, delay: 150, useNativeDriver: false }).start();
      Animated.timing(bd, { toValue: 0, duration: 300, delay: 350, useNativeDriver: false }).start();
      Animated.timing(bar, { toValue: 0, duration: 330, delay: 380, easing: Easing.in(Easing.quad), useNativeDriver: false }).start();
    }, GLORY_CLOSE_AT);
    return () => {
      ts.forEach(clearTimeout);
      timers.current = [];
    };
  }, [bd, bar, rays, panel, blIn, capAv, vicAv, msg, slash, dim, ex, flash, hot, glint, shake]);

  const shakeX = shake.interpolate({ inputRange: [0, 0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88, 1], outputRange: [0, 7 * k, -6.1 * k, 5.2 * k, -4.4 * k, 3.5 * k, -2.6 * k, 1.75 * k - 0.9 * k, 0] });
  const shakeY = shake.interpolate({ inputRange: [0, 0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88, 1], outputRange: [0, -4 * k, 3.5 * k, -3 * k, 2.5 * k, -2 * k, 1.5 * k, -1 * k + 0.5 * k, 0] });
  const barH = Math.round(H * 0.11);
  const fy = (736 - 210) / 708;
  const capX = (165 - 19) / 825;
  const vicX = (699 - 19) / 825;

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { zIndex: 55 }]}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#020308', opacity: bd }]} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: '#0c1024' }]}>
        <Svg width={W} height={H} style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id="capBg" cx="50%" cy="48%" r="62%">
              <Stop offset="0" stopColor="#1c1f40" />
              <Stop offset="0.55" stopColor="#0a0d20" />
              <Stop offset="1" stopColor="#020308" />
            </RadialGradient>
          </Defs>
          <Rect x={0} y={0} width={W} height={H} fill="url(#capBg)" />
        </Svg>
      </View>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: rays }]}>
        <RaysLayer W={W} H={H} opacity={rays} />
      </Animated.View>
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
        <Animated.View style={{ width: panelW, height: panelH, transform: [{ scale: zoom }] }}>
          <Animated.View
            style={{
              width: panelW,
              height: panelH,
              opacity: panel.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, 1, 1] }),
              transform: [
                { translateX: shakeX },
                { translateY: shakeY },
                { scale: panel.interpolate({ inputRange: [0, 1], outputRange: [1.7, 1] }) },
                { scale: ex.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] }) },
                { translateY: ex.interpolate({ inputRange: [0, 1], outputRange: [0, panelH * 0.035] }) },
              ],
            }}
          >
            <Animated.View style={[StyleSheet.absoluteFill, { opacity: ex.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }]}>
              <Image source={INTRO_IMAGES.captured} resizeMode="contain" style={{ position: 'absolute', left: 0, top: 0, width: panelW, height: panelH }} />
              <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#fff1c0', opacity: hot.interpolate({ inputRange: [0, 1], outputRange: [0, 0.4] }) }]} />
              <ShineSweep panelW={panelW} panelH={panelH} delay={DEBUG_ENABLED ? 2400 : 2200} />
              {[[52, 358], [812, 358], [52, 848], [812, 848], [432, 290]].map(([sx, sy], i) => (
                <Star key={i} x={(sx - 19) / 825} y={(sy - 210) / 708} size={Math.max(8, 15 * u)} delay={i * 500} panelW={panelW} />
              ))}
              <Animated.View
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  left: panelW * 0.5 - u * 90,
                  top: panelH * 0.33 - u * 90,
                  width: u * 180,
                  height: u * 180,
                  opacity: glint.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 1, 0] }),
                  transform: [{ scale: glint.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.3, 1.4, 2] }) }],
                }}
              >
                <Svg width="100%" height="100%" viewBox="0 0 100 100">
                  <Defs>
                    <RadialGradient id="glintG" cx="50%" cy="50%" r="50%">
                      <Stop offset="0" stopColor="#ffffff" stopOpacity={1} />
                      <Stop offset="0.2" stopColor="#ffe28c" stopOpacity={0.8} />
                      <Stop offset="0.55" stopColor="#ffe28c" stopOpacity={0} />
                    </RadialGradient>
                  </Defs>
                  <Circle cx={50} cy={50} r={50} fill="url(#glintG)" />
                </Svg>
              </Animated.View>
              <Animated.View style={[StyleSheet.absoluteFill, { opacity: blIn }]}>
                <Animated.View
                  style={{
                    position: 'absolute',
                    left: capX * panelW - avSize / 2,
                    top: fy * panelH - avSize / 2,
                    width: avSize,
                    height: avSize,
                    opacity: capAv.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }),
                    transform: [
                      { translateX: capAv.interpolate({ inputRange: [0, 0.75, 1], outputRange: [-3 * avSize, 0, 0] }) },
                      { scale: capAv.interpolate({ inputRange: [0, 0.75, 1], outputRange: [0.6, 1.12, 1] }) },
                      { scale: ex.interpolate({ inputRange: [0, 1], outputRange: [1, 0.5] }) },
                    ],
                  }}
                >
                  <RoundAvatar team={captor} size={avSize} />
                </Animated.View>
                <Animated.View
                  style={{
                    position: 'absolute',
                    left: vicX * panelW - avSize / 2,
                    top: fy * panelH - avSize / 2,
                    width: avSize,
                    height: avSize,
                    opacity: vicAv.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 1, 1] }),
                    transform: [
                      { translateX: vicAv.interpolate({ inputRange: [0, 1], outputRange: [2.2 * avSize, 0] }) },
                      { scale: vicAv.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) },
                      { scale: dim.interpolate({ inputRange: [0, 1], outputRange: [1, 0.94] }) },
                      { scale: ex.interpolate({ inputRange: [0, 1], outputRange: [1, 0.5] }) },
                    ],
                  }}
                >
                  <RoundAvatar team={victim} size={avSize} />
                  <Animated.View
                    pointerEvents="none"
                    style={[
                      {
                        position: 'absolute',
                        left: 0,
                        top: 0,
                        width: avSize,
                        height: avSize,
                        borderRadius: avSize,
                        backgroundColor: 'rgba(8,10,20,0.6)',
                      },
                      { opacity: dim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] }) },
                    ]}
                  />
                </Animated.View>
                <Animated.View
                  pointerEvents="none"
                  style={{
                    position: 'absolute',
                    left: vicX * panelW - 46 * u,
                    top: fy * panelH - 1.5 * u,
                    width: 92 * u,
                    height: 3 * u,
                    borderRadius: 2,
                    transform: [
                      { rotate: '-38deg' },
                      { scaleX: slash.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1.15] }) },
                    ],
                    opacity: slash.interpolate({ inputRange: [0, 0.15, 0.7, 1], outputRange: [0, 1, 1, 0] }),
                    ...glowBox('rgba(255,106,106,0.9)', 8),
                  }}
                >
                  <LinearGradient
                    colors={['rgba(255,255,255,0)', '#ffffff', 'rgba(255,255,255,0)']}
                    start={{ x: 0, y: 0.5 }}
                    end={{ x: 1, y: 0.5 }}
                    style={{ flex: 1, borderRadius: 2 }}
                  />
                </Animated.View>
                <Animated.View
                  style={{
                    position: 'absolute',
                    left: panelW * 0.5 - 200 * u,
                    top: fy * panelH - 14 * u,
                    width: 400 * u,
                    opacity: msg,
                    transform: [{ translateY: msg.interpolate({ inputRange: [0, 1], outputRange: [2.6 * u, 0] }) }],
                  }}
                >
                  <Text
                    allowFontScaling={false}
                    numberOfLines={1}
                    style={{
                      textAlign: 'center',
                      fontFamily: FF.bold,
                      fontSize: Math.max(8.5, 19 * u),
                      letterSpacing: 1.1,
                      textTransform: 'uppercase',
                      color: '#f3e2aa',
                      textShadowColor: 'rgba(0,0,0,0.75)',
                      textShadowRadius: 3,
                      textShadowOffset: { width: 0, height: 1.5 },
                    }}
                  >
                    {message}
                  </Text>
                </Animated.View>
              </Animated.View>
              {ringOn ? (
                <Burst
                  x={0.5006}
                  y={(520 - 210) / 708}
                  panelW={panelW}
                  ringSize={150 * u}
                  count={16}
                  minD={70}
                  maxD={250}
                  color="#ffe28a"
                  ringColor="#ffdc7c"
                  maxScale={3.4}
                  dur={650}
                />
              ) : null}
            </Animated.View>
          </Animated.View>
        </Animated.View>
      </View>
      <View style={[StyleSheet.absoluteFill, { zIndex: 56 }]} pointerEvents="none">
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { opacity: flash.interpolate({ inputRange: [0, 1], outputRange: [0, 0.5] }) }]}
        >
          <Svg width={W} height={H} style={StyleSheet.absoluteFill}>
            <Defs>
              <RadialGradient id="capFlash" cx="50%" cy="46%" r="65%">
                <Stop offset="0" stopColor="#ffffff" stopOpacity={1} />
                <Stop offset="0.3" stopColor="#ffe7a0" stopOpacity={0.7} />
                <Stop offset="0.65" stopColor="#ffc85a" stopOpacity={0.25} />
                <Stop offset="1" stopColor="#ffc85a" stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Rect x={0} y={0} width={W} height={H} fill="url(#capFlash)" />
          </Svg>
        </Animated.View>
        <Animated.View
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            height: barH,
            backgroundColor: '#000',
            transform: [{ translateY: bar.interpolate({ inputRange: [0, 1], outputRange: [-barH, 0] }) }],
          }}
        />
        <Animated.View
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: barH,
            backgroundColor: '#000',
            transform: [{ translateY: bar.interpolate({ inputRange: [0, 1], outputRange: [barH, 0] }) }],
          }}
        />
      </View>
    </View>
  );
}

export type SentHomePanelProps = {
  player: Team;
  message: string;
};

export function SentHomePanel({ player, message }: SentHomePanelProps) {
  const { width: W, height: H } = useWindowDimensions();
  const panelW = Math.min(W * 0.88, H * 0.78 * 0.84 * (825 / 708));
  const panelH = (panelW * 708) / 825;
  const u = panelW / 825;
  const avSize = 54 * u;
  const [bd] = useState(() => new Animated.Value(0));
  const [bar] = useState(() => new Animated.Value(0));
  const [panel] = useState(() => new Animated.Value(0));
  const [blIn] = useState(() => new Animated.Value(0));
  const [avIn] = useState(() => new Animated.Value(0));
  const [homeIn] = useState(() => new Animated.Value(0));
  const [msg] = useState(() => new Animated.Value(0));
  const [dim] = useState(() => new Animated.Value(0));
  const [fly] = useState(() => new Animated.Value(0));
  const [dotIn] = useState(() => new Animated.Value(1));
  const [homePulse] = useState(() => new Animated.Value(0));
  const [thud, setThud] = useState(false);
  const [vg] = useState(() => new Animated.Value(0));
  const [hot] = useState(() => new Animated.Value(0));
  const [shake] = useState(() => new Animated.Value(0));
  const [ex] = useState(() => new Animated.Value(0));
  const zoom = useLoop(1, 1.03, 4200);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const ts = timers.current;
    const at = (fn: () => void, ms: number) => {
      ts.push(setTimeout(fn, ms));
    };
    const t0 = DEBUG_ENABLED ? 1.6 : 1;
    Animated.timing(bd, { toValue: 1, duration: 400 * t0, useNativeDriver: false }).start();
    Animated.timing(bar, { toValue: 1, duration: 380 * t0, easing: Easing.bezier(0.2, 0.8, 0.2, 1), useNativeDriver: false }).start();
    Animated.timing(panel, { toValue: 1, duration: 700 * t0, easing: Easing.bezier(0.3, 0.6, 0.4, 1), useNativeDriver: false }).start();
    at(() => Animated.timing(blIn, { toValue: 1, duration: 460 * t0, easing: Easing.bezier(0.4, 0.1, 0.2, 1), useNativeDriver: false }).start(), 760 * t0);
    at(() => Animated.timing(avIn, { toValue: 1, duration: 450 * t0, easing: Easing.bezier(0.2, 0.9, 0.3, 1), useNativeDriver: false }).start(), 860 * t0);
    at(() => Animated.timing(homeIn, { toValue: 1, duration: 450 * t0, easing: Easing.bezier(0.2, 0.9, 0.3, 1), useNativeDriver: false }).start(), 960 * t0);
    at(() => Animated.timing(dim, { toValue: 1, duration: 500 * t0, useNativeDriver: false }).start(), 1100 * t0);
    at(() => Animated.timing(msg, { toValue: 1, duration: 480 * t0, useNativeDriver: false }).start(), 1050 * t0);
    at(() => {
      setThud(true);
      Animated.sequence([
        Animated.timing(vg, { toValue: 1, duration: 220 * t0, useNativeDriver: false }),
        Animated.timing(vg, { toValue: 0, duration: 680 * t0, useNativeDriver: false }),
      ]).start();
      Animated.sequence([
        Animated.timing(hot, { toValue: 1, duration: 130 * t0, useNativeDriver: false }),
        Animated.timing(hot, { toValue: 0, duration: 520 * t0, useNativeDriver: false }),
      ]).start();
      Animated.timing(shake, { toValue: 1, duration: 420 * t0, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
    }, 560 * t0);
    at(() => {
      Animated.timing(dotIn, { toValue: 0, duration: 160 * t0, useNativeDriver: false }).start();
      Animated.timing(fly, { toValue: 1, duration: 680 * t0, easing: Easing.linear, useNativeDriver: false }).start();
    }, 1250 * t0);
    at(() => {
      Animated.sequence([
        Animated.timing(homePulse, { toValue: 1, duration: 180, useNativeDriver: false }),
        Animated.timing(homePulse, { toValue: 0, duration: 240, useNativeDriver: false }),
      ]).start();
    }, 1890 * t0);
    at(() => {
      Animated.timing(fly, { toValue: 0, duration: 1, useNativeDriver: false }).start();
      Animated.timing(dotIn, { toValue: 0, duration: 1, useNativeDriver: false }).start();
      Animated.timing(msg, { toValue: 0, duration: 170, easing: Easing.in(Easing.quad), useNativeDriver: false }).start();
      Animated.timing(avIn, { toValue: 0, duration: 180, easing: Easing.in(Easing.quad), useNativeDriver: false }).start();
      Animated.timing(homeIn, { toValue: 0, duration: 180, easing: Easing.in(Easing.quad), useNativeDriver: false }).start();
      Animated.timing(blIn, { toValue: 0, duration: 240, delay: 60, easing: Easing.in(Easing.quad), useNativeDriver: false }).start();
      Animated.timing(ex, { toValue: 1, duration: 360, delay: 160, easing: Easing.bezier(0.5, 0, 0.9, 0.4), useNativeDriver: false }).start();
      Animated.timing(bd, { toValue: 0, duration: 300, delay: 350, useNativeDriver: false }).start();
      Animated.timing(bar, { toValue: 0, duration: 330, delay: 380, easing: Easing.in(Easing.quad), useNativeDriver: false }).start();
    }, GRIEF_CLOSE_AT);
    return () => {
      ts.forEach(clearTimeout);
      timers.current = [];
    };
  }, [bd, bar, panel, blIn, avIn, homeIn, msg, dim, fly, dotIn, homePulse, vg, hot, shake, ex]);

  const barH = Math.round(H * 0.11);
  const fy = (736 - 210) / 708;
  const playerX = (165 - 19) / 825;
  const homeX = (699 - 19) / 825;
  const flyX0 = (187 - 19) / 825;
  const flyY0 = (752 - 210) / 708;
  const flyX1 = homeX;
  const flyY1 = fy;
  const color = MARBLE_HEX[player];
  const dotSize = 16 * u;

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { zIndex: 55 }]}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#020309', opacity: bd }]} />
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: '#0a0c1c',
            opacity: bd.interpolate({ inputRange: [0, 0.4, 1], outputRange: [1, 0.72, 1] }),
          },
        ]}
      >
        <Svg width={W} height={H} style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id="griefBg" cx="50%" cy="48%" r="62%">
              <Stop offset="0" stopColor="#161a36" />
              <Stop offset="0.55" stopColor="#080b1b" />
              <Stop offset="1" stopColor="#020309" />
            </RadialGradient>
          </Defs>
          <Rect x={0} y={0} width={W} height={H} fill="url(#griefBg)" />
        </Svg>
      </Animated.View>
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
        <Animated.View style={{ width: panelW, height: panelH, transform: [{ scale: zoom }] }}>
          <Animated.View
            style={{
              width: panelW,
              height: panelH,
              opacity: panel.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 1, 1] }),
              transform: [
                { translateY: shake.interpolate({ inputRange: [0, 0.3, 0.65, 1], outputRange: [0, 7 * u, -2 * u, 0] }) },
                { translateY: panel.interpolate({ inputRange: [0, 0.6, 0.82, 1], outputRange: [-0.16 * panelH, 0.018 * panelH, -0.005 * panelH, 0] }) },
                { scale: panel.interpolate({ inputRange: [0, 1], outputRange: [1.05, 1] }) },
                { scale: ex.interpolate({ inputRange: [0, 1], outputRange: [1, 0.97] }) },
                { translateY: ex.interpolate({ inputRange: [0, 1], outputRange: [0, panelH * 0.05] }) },
              ],
            }}
          >
            <Animated.View style={[StyleSheet.absoluteFill, { opacity: ex.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }]}>
              <Image source={INTRO_IMAGES.sentHome} resizeMode="contain" style={{ position: 'absolute', left: 0, top: 0, width: panelW, height: panelH }} />
              <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#9db4ff', opacity: hot.interpolate({ inputRange: [0, 1], outputRange: [0, 0.35] }) }]} />
              <Animated.View style={[StyleSheet.absoluteFill, { opacity: blIn, transform: [{ scaleX: blIn.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }] }]}>
                <Animated.View
                  style={{
                    position: 'absolute',
                    left: playerX * panelW - avSize / 2,
                    top: fy * panelH - avSize / 2,
                    width: avSize,
                    height: avSize,
                    opacity: avIn.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] }),
                    transform: [
                      { translateY: avIn.interpolate({ inputRange: [0, 1], outputRange: [0.2 * avSize, 0] }) },
                      { scale: avIn.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) },
                    ],
                  }}
                >
                  <RoundAvatar team={player} size={avSize} />
                  <Animated.View
                    pointerEvents="none"
                    style={[
                      { position: 'absolute', left: 0, top: 0, width: avSize, height: avSize, borderRadius: avSize, backgroundColor: 'rgba(8,10,20,0.5)' },
                      { opacity: dim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] }) },
                    ]}
                  />
                  <Animated.View
                    pointerEvents="none"
                    style={{
                      position: 'absolute',
                      right: -avSize * 0.06,
                      bottom: -avSize * 0.06,
                      width: avSize * 0.34,
                      height: avSize * 0.34,
                      borderRadius: avSize,
                      backgroundColor: '#d9a940',
                      alignItems: 'center',
                      justifyContent: 'center',
                      opacity: dotIn,
                    }}
                  >
                    <View style={{ width: avSize * 0.24, height: avSize * 0.24, borderRadius: avSize, backgroundColor: color }} />
                  </Animated.View>
                </Animated.View>
                <Animated.View
                  style={{
                    position: 'absolute',
                    left: homeX * panelW - avSize / 2,
                    top: fy * panelH - avSize / 2,
                    width: avSize,
                    height: avSize,
                    opacity: homeIn.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] }),
                    transform: [
                      { translateY: homeIn.interpolate({ inputRange: [0, 1], outputRange: [0.2 * avSize, 0] }) },
                      { scale: homeIn.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.8, 1, 1] }) },
                      { scale: homePulse.interpolate({ inputRange: [0, 0.45, 1], outputRange: [1, 1.14, 1] }) },
                    ],
                  }}
                >
                  <View style={{ width: avSize, height: avSize }}>
                    <LinearGradient
                      colors={['#fff1b8', '#c78b27', '#f4cb62', '#8c5a14', '#fff1b8']}
                      start={{ x: 0.05, y: 0 }}
                      end={{ x: 0.95, y: 1 }}
                      style={{ width: avSize, height: avSize, borderRadius: avSize, padding: avSize * 0.085, ...glowBox('rgba(143,166,255,0.8)', avSize * 0.4) }}
                    >
                      <View style={{ flex: 1, borderRadius: avSize, backgroundColor: '#141a38', alignItems: 'center', justifyContent: 'center' }}>
                        <Svg width={avSize * 0.56} height={avSize * 0.56} viewBox="0 0 24 24">
                          <Defs>
                            <SvgLinearGradient id="hg" x1="0" y1="0" x2="0" y2="1">
                              <Stop offset="0" stopColor="#fff1b8" />
                              <Stop offset="1" stopColor="#b9852a" />
                            </SvgLinearGradient>
                          </Defs>
                          <Path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" fill="url(#hg)" stroke="#6b4410" strokeWidth={0.6} strokeLinejoin="round" />
                        </Svg>
                      </View>
                    </LinearGradient>
                    <View
                      pointerEvents="none"
                      style={{
                        position: 'absolute',
                        left: avSize * 0.5 - avSize * 0.075,
                        top: -avSize * 0.13,
                        width: avSize * 0.15,
                        height: avSize * 0.15,
                        transform: [{ rotate: '45deg' }],
                        backgroundColor: '#1fbdb1',
                        borderWidth: 1,
                        borderColor: '#b6fff5',
                      }}
                    />
                  </View>
                </Animated.View>
                <Animated.View
                  style={{
                    position: 'absolute',
                    left: panelW * 0.5 - 215 * u,
                    top: fy * panelH - 12 * u,
                    width: 430 * u,
                    opacity: msg,
                    transform: [{ translateY: msg.interpolate({ inputRange: [0, 1], outputRange: [0.24 * avSize, 0] }) }],
                  }}
                >
                  <Text
                    allowFontScaling={false}
                    numberOfLines={1}
                    style={{
                      textAlign: 'center',
                      fontFamily: FF.bold,
                      fontSize: Math.max(8, 15.5 * u),
                      letterSpacing: 0.9,
                      textTransform: 'uppercase',
                      color: '#f3e2aa',
                      textShadowColor: 'rgba(0,0,0,0.75)',
                      textShadowRadius: 3,
                      textShadowOffset: { width: 0, height: 1.5 },
                    }}
                  >
                    {message}
                  </Text>
                </Animated.View>
                <Animated.View
                  pointerEvents="none"
                  style={{
                    position: 'absolute',
                    left: (flyX0 + (flyX1 - flyX0) * 0 + 0) * panelW - dotSize / 2,
                    top: (flyY0 + (flyY1 - flyY0) * 0) * panelH - dotSize / 2,
                    width: dotSize,
                    height: dotSize,
                    opacity: fly.interpolate({ inputRange: [0, 0.02, 0.9, 1], outputRange: [0, 1, 1, 0] }),
                    transform: [
                      { translateX: fly.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, 0.15625 * (flyX1 - flyX0) * panelW, 0.5 * (flyX1 - flyX0) * panelW, 0.84375 * (flyX1 - flyX0) * panelW, (flyX1 - flyX0) * panelW] }) },
                      { translateY: fly.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, 0.15625 * (flyY1 - flyY0) * panelH - 0.75 * 120 * u, 0.5 * (flyY1 - flyY0) * panelH - 1 * 120 * u, 0.84375 * (flyY1 - flyY0) * panelH - 0.75 * 120 * u, (flyY1 - flyY0) * panelH] }) },
                      { scale: fly.interpolate({ inputRange: [0, 0.9, 1], outputRange: [1, 1, 0.25] }) },
                    ],
                  }}
                >
                  <View
                    style={{
                      width: dotSize,
                      height: dotSize,
                      borderRadius: dotSize,
                      backgroundColor: color,
                      borderWidth: 1,
                      borderColor: 'rgba(255,255,255,0.45)',
                      ...glowBox(`${color}DD`, 9 * u),
                    }}
                  />
                </Animated.View>
              </Animated.View>
              {thud ? (
                <Burst
                  x={0.5006}
                  y={(520 - 210) / 708}
                  panelW={panelW}
                  ringSize={150 * u}
                  count={0}
                  minD={0}
                  maxD={0}
                  color="#b9c8ff"
                  ringColor="#b9c8ff"
                  maxScale={4}
                  dur={1000}
                />
              ) : null}
            </Animated.View>
          </Animated.View>
        </Animated.View>
      </View>
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { zIndex: 56, opacity: vg.interpolate({ inputRange: [0, 1], outputRange: [0, 0.9] }) }]}
      >
        <Svg width={W} height={H} style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id="griefVg" cx="50%" cy="50%" r="72%">
              <Stop offset="0.3" stopColor="rgba(120,10,30,0)" />
              <Stop offset="0.72" stopColor="rgba(120,10,30,0.28)" />
              <Stop offset="1" stopColor="rgba(120,10,30,0.62)" />
            </RadialGradient>
          </Defs>
          <Rect x={0} y={0} width={W} height={H} fill="url(#griefVg)" />
        </Svg>
      </Animated.View>
      <View style={[StyleSheet.absoluteFill, { zIndex: 57 }]} pointerEvents="none">
        <Animated.View
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            height: barH,
            backgroundColor: '#000',
            transform: [{ translateY: bar.interpolate({ inputRange: [0, 1], outputRange: [-barH, 0] }) }],
          }}
        />
        <Animated.View
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: barH,
            backgroundColor: '#000',
            transform: [{ translateY: bar.interpolate({ inputRange: [0, 1], outputRange: [barH, 0] }) }],
          }}
        />
      </View>
    </View>
  );
}
