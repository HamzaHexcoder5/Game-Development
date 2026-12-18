import { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, Ellipse, G, Path, RadialGradient, Stop } from 'react-native-svg';
import { images } from '../assets/images';
import { FF } from '../theme/fonts';
import { HeroFoot } from './HeroFoot';
import { HeroPlayButton, PLAY_ASPECT } from './HeroPlayButton';
import { NoirTable } from './NoirTable';

const CREST_VB_W = 1254;
const CREST_VB_H = 657;
const CARDS_ASPECT = 1024 / 860;
const BOARD_ASPECT = 1008 / 900;

export function computeMasterHero(W: number, H: number) {
  const landscape = W > H;
  const bigLandscape = W >= 600 && H >= 500 && landscape;
  const tabletPortrait = W >= 600 && H >= 500 && !landscape;
  const shortLandscape = H <= 499 && landscape;

  let heroW: number;
  let aspect: number;
  if (bigLandscape) {
    aspect = 625 / 288;
    heroW = Math.min(W, (H * 625) / 288);
  } else if (shortLandscape) {
    aspect = 672 / 590;
    heroW = Math.min(W, (H * 672) / 780);
  } else {
    aspect = 672 / 590;
    heroW = Math.min(W, (H * 672) / 590);
  }
  const heroH = heroW / aspect;
  const cqw = heroW / 100;

  const footH = bigLandscape ? 5.4 * cqw : tabletPortrait ? 9 * cqw : 11 * cqw;
  const pillFont = bigLandscape
    ? 1.35 * cqw
    : tabletPortrait
      ? 2.3 * cqw
      : 3 * cqw;
  const footTop = ((bigLandscape ? 86.111 : 101) / 100) * heroH;
  const compH = Math.ceil(Math.max(heroH, footTop + footH));

  const x = (p: number) => (p / 100) * heroW;
  const y = (p: number) => (p / 100) * heroH;

  const crestW = bigLandscape ? x(32.198) : x(62.202);
  const crest = {
    left: bigLandscape ? x(33.901) : x(19.048),
    top: bigLandscape ? y(0.537) : y(2.542),
    width: crestW,
    height: (crestW * CREST_VB_H) / CREST_VB_W,
    scale: crestW / CREST_VB_W,
  };

  const tagFontSize = bigLandscape ? 1.6 * cqw : 3 * cqw;
  const tag = {
    top: bigLandscape ? y(39.236) : y(42.881),
    height: bigLandscape ? y(4.861) : y(3.051),
    fontSize: tagFontSize,
    letterSpacing: (bigLandscape ? 0.1 : 0.04) * tagFontSize,
    gap: bigLandscape ? 1.2 * cqw : 1.6 * cqw,
    lineW: bigLandscape ? 3.5 * cqw : 8 * cqw,
  };

  const table = bigLandscape
    ? { left: x(23.778), top: y(42.391), width: x(52.444), height: y(42.857) }
    : { left: x(-1.786), top: y(47.797), width: x(103.72), height: y(43.051) };

  const cardsW = bigLandscape ? x(24.617) : x(38.095);
  const cards = {
    left: bigLandscape ? x(0.24) : 0,
    top: bigLandscape ? y(41.667) : y(62.712),
    width: cardsW,
    height: cardsW / CARDS_ASPECT,
    rotate: bigLandscape ? -3 : 0,
  };

  const boardW = bigLandscape ? x(25.055) : x(37.5);
  const board = {
    left: bigLandscape ? x(74.705) : x(62.5),
    top: bigLandscape ? y(39.22) : y(61.017),
    width: boardW,
    height: boardW / BOARD_ASPECT,
    rotate: bigLandscape ? 3 : 0,
  };

  const playW = bigLandscape ? x(28.8) : x(49.702);
  const play = {
    left: bigLandscape ? x(35.6) : x(25.298),
    top: bigLandscape ? y(44.097) : y(48.305),
    width: playW,
    height: playW / PLAY_ASPECT,
  };

  return {
    W,
    H,
    heroW,
    heroH,
    cqw,
    compH,
    footTop,
    footH,
    pillFont,
    crest,
    tag,
    table,
    cards,
    board,
    play,
  };
}

type MasterHeroLayout = ReturnType<typeof computeMasterHero>;

const NATIVE_DRIVER = false;

function useEnter(delayMs: number, durationMs: number, enabled = true) {
  const [v] = useState(() => new Animated.Value(enabled ? 0 : 1));
  useEffect(() => {
    if (!enabled) return;
    Animated.timing(v, {
      toValue: 1,
      duration: durationMs,
      delay: delayMs,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: NATIVE_DRIVER,
    }).start();
  }, [v, delayMs, durationMs, enabled]);
  return v;
}

function usePulse(delayMs: number, halfMs: number, enabled: boolean) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!enabled) return;
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(v, {
          toValue: 1,
          duration: halfMs,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: NATIVE_DRIVER,
        }),
        Animated.timing(v, {
          toValue: 0,
          duration: halfMs,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: NATIVE_DRIVER,
        }),
      ]),
    );
    const id = setTimeout(() => anim.start(), delayMs);
    return () => {
      clearTimeout(id);
      anim.stop();
    };
  }, [v, delayMs, halfMs, enabled]);
  return v;
}

function FadeSlide({
  delay,
  duration,
  style,
  testID,
  children,
}: {
  delay: number;
  duration: number;
  style: object;
  testID?: string;
  children: React.ReactNode;
}) {
  const v = useEnter(delay, duration);
  return (
    <Animated.View
      testID={testID}
      style={[
        { position: 'absolute' },
        style,
        {
          opacity: v,
          transform: [
            {
              translateY: v.interpolate({
                inputRange: [0, 1],
                outputRange: [18, 0],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

function CrestPart({
  source,
  x,
  y,
  w,
  h,
  scale,
  delay,
  loop,
  origin,
  rotateDeg,
  floatPx,
  intro = true,
}: {
  source: ImageSourcePropType;
  x: number;
  y: number;
  w: number;
  h: number;
  scale: number;
  delay: number;
  loop?: 'float' | 'wiggle';
  origin?: string;
  rotateDeg?: number;
  floatPx?: number;
  intro?: boolean;
}) {
  const enter = useEnter(delay, 1200, intro);
  const loopV = usePulse(2000, 2500, !!loop);

  const loopStyle =
    loop === 'float'
      ? {
          transform: [
            {
              translateY: loopV.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -(floatPx ?? 8)],
              }),
            },
          ],
        }
      : loop === 'wiggle'
        ? ({
            transform: [
              {
                rotate: loopV.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0deg', `${rotateDeg ?? 0}deg`],
                }),
              },
            ],
            transformOrigin: origin,
          } as object)
        : null;

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: x * scale,
        top: y * scale,
        width: w * scale,
        height: h * scale,
        opacity: enter,
        transform: [
          {
            translateY: enter.interpolate({
              inputRange: [0, 1],
              outputRange: [18, 0],
            }),
          },
        ],
      }}
    >
      <Animated.View style={[{ width: '100%', height: '100%' }, loopStyle]}>
        <Image
          source={source}
          resizeMode="stretch"
          style={{ width: '100%', height: '100%' }}
        />
      </Animated.View>
    </Animated.View>
  );
}

function CrestStatic({
  source,
  x,
  y,
  w,
  h,
  scale,
}: {
  source: ImageSourcePropType;
  x: number;
  y: number;
  w: number;
  h: number;
  scale: number;
}) {
  return (
    <View
      style={{
        position: 'absolute',
        left: x * scale,
        top: y * scale,
        width: w * scale,
        height: h * scale,
      }}
    >
      <Image
        source={source}
        resizeMode="stretch"
        style={{ width: '100%', height: '100%' }}
      />
    </View>
  );
}

function HeroTag({ m, intro = true }: { m: MasterHeroLayout; intro?: boolean }) {
  const v = useEnter(500, 1000, intro);
  const t = m.tag;
  return (
    <Animated.View
      testID="hero-tagline"
      style={{
        position: 'absolute',
        left: 0,
        width: m.heroW,
        top: t.top,
        height: t.height,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        opacity: v,
        transform: [
          {
            translateY: v.interpolate({
              inputRange: [0, 1],
              outputRange: [18, 0],
            }),
          },
        ],
      }}
    >
      <LinearGradient
        colors={['rgba(214, 168, 78, 0)', '#d6a84e']}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={{ width: t.lineW, height: 1, marginRight: t.gap }}
      />
      <Text
        allowFontScaling={false}
        numberOfLines={1}
        style={{
          fontFamily: FF.semibold,
          fontSize: t.fontSize,
          lineHeight: t.fontSize,
          letterSpacing: t.letterSpacing,
          color: '#f1d593',
          includeFontPadding: false,
        }}
      >
        ✦ PLAY • STRATEGIZE • WIN ✦
      </Text>
      <LinearGradient
        colors={['#d6a84e', 'rgba(214, 168, 78, 0)']}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={{ width: t.lineW, height: 1, marginLeft: t.gap }}
      />
    </Animated.View>
  );
}

function PropArt({
  source,
  left,
  top,
  width,
  height,
  rotate,
  cqw,
  delay,
  testID,
  intro = true,
}: {
  source: ImageSourcePropType;
  left: number;
  top: number;
  width: number;
  height: number;
  rotate: number;
  cqw: number;
  delay: number;
  testID?: string;
  intro?: boolean;
}) {
  const v = useEnter(delay, 1200, intro);
  const webFilter =
    Platform.OS === 'web'
      ? ({
          filter: `drop-shadow(0 ${1.2 * cqw}px ${1.4 * cqw}px rgba(0, 0, 0, 0.8))`,
        } as object)
      : null;

  return (
    <Animated.View
      testID={testID}
      style={[
        {
          position: 'absolute',
          left,
          top,
          width,
          height,
          opacity: v,
          transform: [
            {
              translateY: v.interpolate({
                inputRange: [0, 1],
                outputRange: [18, 0],
              }),
            },
            ...(rotate ? [{ rotate: `${rotate}deg` }] : []),
          ],
        },
        webFilter,
      ]}
    >
      <Image
        source={source}
        resizeMode="stretch"
        style={{ width: '100%', height: '100%' }}
      />
    </Animated.View>
  );
}

const SPARKS: [number, number, number, number][] = [
  [0.06, 0.18, 2.0, 0.5],
  [0.12, 0.42, 1.4, 0.35],
  [0.09, 0.68, 1.8, 0.4],
  [0.18, 0.12, 1.2, 0.3],
  [0.2, 0.8, 1.6, 0.34],
  [0.27, 0.3, 1.1, 0.3],
  [0.33, 0.08, 1.5, 0.4],
  [0.4, 0.16, 1.0, 0.26],
  [0.6, 0.1, 1.2, 0.3],
  [0.68, 0.2, 1.4, 0.36],
  [0.74, 0.32, 1.0, 0.28],
  [0.82, 0.14, 1.6, 0.4],
  [0.88, 0.38, 1.3, 0.34],
  [0.93, 0.6, 1.9, 0.42],
  [0.86, 0.78, 1.4, 0.3],
  [0.72, 0.86, 1.2, 0.28],
  [0.6, 0.9, 1.6, 0.34],
  [0.44, 0.92, 1.2, 0.28],
  [0.3, 0.86, 1.5, 0.32],
  [0.14, 0.9, 1.2, 0.26],
];
const S_STARS: [number, number, number, number][] = [
  [0.11, 0.28, 8, 0.6],
  [0.9, 0.24, 9, 0.62],
  [0.78, 0.07, 7, 0.48],
  [0.22, 0.72, 7, 0.45],
  [0.88, 0.7, 7, 0.5],
  [0.06, 0.55, 6, 0.4],
  [0.94, 0.46, 6, 0.42],
  [0.5, 0.05, 6, 0.4],
];
const SPARK_D =
  'M12 0.6 C12.9 7.2 16.8 11.1 23.4 12 C16.8 12.9 12.9 16.8 12 23.4 C11.1 16.8 7.2 12.9 0.6 12 C7.2 11.1 11.1 7.2 12 0.6 Z';

function HeroSprinkles({ heroW, heroH }: { heroW: number; heroH: number }) {
  return (
    <View
      pointerEvents="none"
      style={{ position: 'absolute', left: 0, top: 0, width: heroW, height: heroH }}
    >
      <Svg
        width={heroW}
        height={heroH}
        viewBox={`0 0 ${heroW} ${heroH}`}
        style={StyleSheet.absoluteFill}
      >
        {SPARKS.map(([fx, fy, r, o], i) => (
          <Circle
            key={`c${i}`}
            cx={fx * heroW}
            cy={fy * heroH}
            r={r}
            fill="#F5D795"
            fillOpacity={o}
          />
        ))}
        {S_STARS.map(([fx, fy, sz, o], i) => (
          <G
            key={`s${i}`}
            transform={`translate(${(fx * heroW - sz / 2).toFixed(2)} ${(fy * heroH - sz / 2).toFixed(2)}) scale(${(sz / 24).toFixed(4)})`}
            fill="#F8DFA4"
            opacity={o}
          >
            <Path d={SPARK_D} />
          </G>
        ))}
      </Svg>
    </View>
  );
}

function HeroSpotlights({ heroW, heroH }: { heroW: number; heroH: number }) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(v, {
          toValue: 1,
          duration: 3600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: NATIVE_DRIVER,
        }),
        Animated.timing(v, {
          toValue: 0,
          duration: 3600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: NATIVE_DRIVER,
        }),
      ]),
    );
    const id = setTimeout(() => anim.start(), 1000);
    return () => {
      clearTimeout(id);
      anim.stop();
    };
  }, [v]);

  const W = heroW;
  const H = heroH;
  const webBlur =
    Platform.OS === 'web'
      ? ({ filter: `blur(${Math.max(7, W * 0.026).toFixed(1)}px)` } as object)
      : null;

  return (
    <View
      pointerEvents="none"
      style={{ position: 'absolute', left: 0, top: 0, width: W, height: H }}
    >
      <Animated.View
        style={[
          { position: 'absolute', left: 0, top: 0, width: W, height: H },
          {
            opacity: v.interpolate({
              inputRange: [0, 1],
              outputRange: [0.78, 1],
            }),
          },
          webBlur,
        ]}
      >
        <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <Defs>
            <RadialGradient id="hvHalo" cx="0.5" cy="0.5" r="0.5">
              <Stop offset="0" stopColor="#FFE6B4" stopOpacity="0.38" />
              <Stop offset="0.45" stopColor="#F0CB86" stopOpacity="0.18" />
              <Stop offset="0.8" stopColor="#E9BE74" stopOpacity="0.05" />
              <Stop offset="1" stopColor="#E9BE74" stopOpacity="0" />
            </RadialGradient>
            <RadialGradient id="hvCore" cx="0.5" cy="0.5" r="0.5">
              <Stop offset="0" stopColor="#FFF3D8" stopOpacity="0.3" />
              <Stop offset="0.55" stopColor="#FBE2AE" stopOpacity="0.1" />
              <Stop offset="1" stopColor="#FBE2AE" stopOpacity="0" />
            </RadialGradient>
            <RadialGradient id="hvStreak" cx="0.5" cy="0.5" r="0.5">
              <Stop offset="0" stopColor="#FFE9BE" stopOpacity="0.2" />
              <Stop offset="0.6" stopColor="#F3D291" stopOpacity="0.06" />
              <Stop offset="1" stopColor="#F3D291" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Ellipse cx={W * 0.5} cy={H * 0.71} rx={W * 0.54} ry={H * 0.27} fill="url(#hvHalo)" />
          <Ellipse cx={W * 0.5} cy={H * 0.7} rx={W * 0.36} ry={H * 0.19} fill="url(#hvCore)" />
          <Ellipse cx={W * 0.5} cy={H * 0.58} rx={W * 0.44} ry={H * 0.055} fill="url(#hvStreak)" />
        </Svg>
      </Animated.View>
    </View>
  );
}

export function Hero({
  w,
  h,
  onPlay,
  intro = true,
}: {
  w: number;
  h: number;
  onPlay?: () => void;
  intro?: boolean;
}) {
  const m = computeMasterHero(w, h);

  return (
    <View testID="hero" style={{ width: m.heroW, height: m.compH }}>
      <HeroSpotlights heroW={m.heroW} heroH={m.heroH} />
      <HeroSprinkles heroW={m.heroW} heroH={m.heroH} />
      <View
        testID="hero-crest"
        style={{
          position: 'absolute',
          left: m.crest.left,
          top: m.crest.top,
          width: m.crest.width,
          height: m.crest.height,
        }}
      >
        <CrestStatic
          source={images.crestTop}
          x={153.75}
          y={168.75}
          w={939.75}
          h={319.5}
          scale={m.crest.scale}
        />
        <CrestPart
          source={images.crestWingLeft}
          x={16.5}
          y={224.25}
          w={189}
          h={261}
          scale={m.crest.scale}
          delay={400}
          intro={intro}
          loop="wiggle"
          origin="100% 50%"
          rotateDeg={3}
        />
        <CrestPart
          source={images.crestWingRight}
          x={1055.25}
          y={222.75}
          w={176.25}
          h={262.5}
          scale={m.crest.scale}
          delay={400}
          intro={intro}
          loop="wiggle"
          origin="0% 50%"
          rotateDeg={-3}
        />
        <CrestStatic
          source={images.crestBottom}
          x={153}
          y={488.25}
          w={940.5}
          h={168.75}
          scale={m.crest.scale}
        />
        <CrestStatic
          source={images.crestName}
          x={205.5}
          y={312}
          w={849.75}
          h={172.5}
          scale={m.crest.scale}
        />
        <CrestStatic
          source={images.crestCrownBase}
          x={440.25}
          y={27.75}
          w={369.75}
          h={270.75}
          scale={m.crest.scale}
        />
        <CrestPart
          source={images.crestCrown}
          x={440.25}
          y={27.75}
          w={369.75}
          h={270.75}
          scale={m.crest.scale}
          delay={700}
          intro={intro}
          loop="float"
          floatPx={m.cqw * 1.19}
        />
      </View>

      <HeroTag m={m} intro={intro} />

      <FadeSlide
        delay={500}
        duration={1000}
        style={{
          left: m.table.left,
          top: m.table.top,
          width: m.table.width,
          height: m.table.height,
        }}
      >
        <NoirTable width={m.table.width} height={m.table.height} />
      </FadeSlide>

      <PropArt
        testID="hero-cards"
        source={images.heroCardsMaster}
        left={m.cards.left}
        top={m.cards.top}
        width={m.cards.width}
        height={m.cards.height}
        rotate={m.cards.rotate}
        cqw={m.cqw}
        delay={1000}
        intro={intro}
      />
      <PropArt
        testID="hero-board"
        source={images.heroBoardMaster}
        left={m.board.left}
        top={m.board.top}
        width={m.board.width}
        height={m.board.height}
        rotate={m.board.rotate}
        cqw={m.cqw}
        delay={1000}
        intro={intro}
      />

      <HeroPlayButton
        testID="hero-cta"
        left={m.play.left}
        top={m.play.top}
        width={m.play.width}
        cqw={m.cqw}
        onPress={onPlay}
        intro={intro}
      />

      <HeroFoot
        left={(m.heroW - m.W) / 2}
        top={m.footTop}
        width={m.W}
        height={m.footH}
        pillFont={m.pillFont}
      />
    </View>
  );
}
