import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { icons } from '../assets/images';
import { CARD_IMAGES, JACKAROO_IMAGES } from '../assets/jackaroo';
import { PressableScale } from '../components/PressableScale';
import { IconSparkle } from '../components/Icons';
import {
  PLAYERS,
  QUICK_REACTIONS,
  type JackarooSession,
  type Team,
} from '../jackaroo/data';
import {
  IconExit,
  IconGear,
  IconMic,
  IconMicOff,
  IconSendLine,
  IconSmileLine,
} from '../jackaroo/GameIcons';
import {
  GiftSheet,
  HelpSheet,
  TableMenuSheet,
} from '../jackaroo/GameSheets';
import { JackarooBoard } from '../jackaroo/JackarooBoard';
import {
  useJackarooGame,
  type CinematicPayload,
  type GameHint,
  type NoticeTone,
  type SfxCue,
} from '../jackaroo/useJackarooGame';
import type { ChipId } from '../jackaroo/uiModel';
import {
  CapturedPanel,
  GRIEF_TOTAL_MS,
  GLORY_TOTAL_MS,
  MatchIntro,
  SentHomePanel,
} from '../jackaroo/CinematicPanels';
import { useApp } from '../state/AppState';
import { FF } from '../theme/fonts';
import {
  playBurn,
  playCapture,
  playCardSnap,
  playDeal,
  playDealTick,
  playDefeat,
  playEnter,
  playGiftChime,
  playHome,
  playInvalid,
  playLand,
  playSafe,
  playSelect,
  playSpecial,
  playStep,
  playSwap,
  playTurn,
  playVictory,
} from '../utils/sfx';

type Bubble = {
  id: number;
  team: Team;
  emoji?: string;
  text?: string;
  gift?: boolean;
};

type Notice = { id: number; text: string; tone: NoticeTone };

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const pick = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)];

const PLAYED_TILT: Record<Team, number> = { gold: 8, red: -9, blue: -7, green: 10 };
const SUIT_NAME: Record<string, string> = { S: 'spades', H: 'hearts', D: 'diamonds', C: 'clubs' };
type BoardLayout = ReturnType<typeof computeLayout>;

function podCenter(team: Team, W: number, L: BoardLayout) {
  const p = PLAYERS[team];
  const left = p.side === 'tl' || p.side === 'bl';
  const top = p.side === 'tl' || p.side === 'tr';
  const av = top ? L.avTop : L.avBot;
  const podTop = top ? L.topPodTop : L.bottomPodTop;
  return {
    x: left ? L.sidePad + (av + 26 * L.u) / 2 : W - L.sidePad - (av + 26 * L.u) / 2,
    y: podTop + av * 0.5,
    av,
    left,
  };
}

function PlayedCard({
  card,
  width,
  height,
  targetX,
  targetY,
  startX,
  startY,
  tilt,
  burned,
}: {
  card: string;
  width: number;
  height: number;
  targetX: number;
  targetY: number;
  startX: number;
  startY: number;
  tilt: number;
  burned?: boolean;
}) {
  const [fly] = useState(() => new Animated.Value(0));
  const [scale] = useState(() => new Animated.Value(0.55));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fly, {
        toValue: 1,
        duration: 310,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.sequence([
        Animated.spring(scale, {
          toValue: 1.04,
          friction: 6,
          tension: 120,
          useNativeDriver: false,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: 220,
          easing: Easing.out(Easing.quad),
          useNativeDriver: false,
        }),
      ]),
    ]).start();
  }, [fly, scale]);

  const burnedFilter =
    burned && Platform.OS === 'web'
      ? ({ filter: 'grayscale(0.55) brightness(0.78)' } as object)
      : null;

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: targetX - width / 2,
        top: targetY - height / 2,
        width,
        height,
        zIndex: 40,
        transform: [
          {
            translateX: fly.interpolate({ inputRange: [0, 1], outputRange: [startX - targetX, 0] }),
          },
          {
            translateY: fly.interpolate({ inputRange: [0, 1], outputRange: [startY - targetY, 0] }),
          },
          { rotate: `${burned ? tilt * 1.8 : tilt}deg` },
          { scale },
        ],
      }}
    >
      <Image
        source={CARD_IMAGES[card]}
        resizeMode="contain"
        style={[{ width: '100%', height: '100%' }, burnedFilter]}
      />
    </Animated.View>
  );
}

function ActiveAvatarRing({
  team,
  W,
  L,
  timeLeft,
  finished,
}: {
  team: Team;
  W: number;
  L: BoardLayout;
  timeLeft: number;
  finished: boolean;
}) {
  const c = podCenter(team, W, L);
  const p = PLAYERS[team];
  const size = c.av + 28 * L.u;
  const [enter] = useState(() => new Animated.Value(0));
  const [spin] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.spring(enter, {
      toValue: 1,
      friction: 7,
      tension: 110,
      useNativeDriver: false,
    }).start();
  }, [enter]);

  useEffect(() => {
    if (team === 'gold') return;
    spin.setValue(0);
    const loop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 1400,
        easing: Easing.linear,
        useNativeDriver: false,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [team, spin]);

  const C = 2 * Math.PI * 43;
  const isUser = team === 'gold' && !finished;
  const frac = isUser ? clamp(timeLeft / 30, 0.02, 1) : 0.3;

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: c.x - size / 2,
        top: c.y - size / 2,
        width: size,
        height: size,
        zIndex: 22,
        opacity: enter,
        transform: [
          { scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.72, 1] }) },
          {
            rotate: isUser
              ? '0deg'
              : spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }),
          },
        ],
      }}
    >
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Circle cx={50} cy={50} r={43} fill="none" stroke="rgba(10,12,22,0.42)" strokeWidth={4.4} />
        <Circle
          cx={50}
          cy={50}
          r={43}
          fill="none"
          stroke={isUser ? '#F6CE7B' : p.accent}
          strokeWidth={3.4}
          strokeLinecap="round"
          strokeDasharray={`${C * frac} ${C}`}
          transform="rotate(-90 50 50)"
        />
      </Svg>
    </Animated.View>
  );
}

function computeLayout(W: number, H: number, topInset: number, bottomInset: number) {
  if (W > H && H < 540) {
    const u = clamp(H / 640, 0.5, 0.78);
    const hudU = 0.84;
    const hudH = Math.max(34, 50 * u);
    const hudTop = topInset + 6;
    const hudLeft = 12;
    const hudW = W - 24;
    const avTop = Math.max(36, 58 * u);
    const avBot = Math.max(40, 62 * u);
    const plateTop = 22;
    const plateBot = 22;
    const podHTop = avTop + 12;
    const podHBot = avBot + 12;
    const topPodTop = hudTop + hudH + 6;
    const chatH = Math.max(30, 42 * u);
    const chatBottom = bottomInset + 6;
    const chatW = Math.min(480, W * 0.46);
    const chatLeft = (W - chatW) / 2;
    const chatTop = H - chatBottom - chatH;
    const cardW = clamp(H * 0.16, 46, 70);
    const cardH = cardW * 1.4286;
    const handH = cardH + 4;
    const handBottom = chatTop - 6 * u;
    const handTop = handBottom - handH;
    const stageTop = hudTop + hudH + 4;
    const S = Math.max(150, Math.min(H * 0.72, W * 0.47, 560, Math.max(150, handTop - 6 - stageTop)));
    const stageLeft = (W - S) / 2;
    const bottomPodTop = H - chatBottom - chatH - 8 - podHBot;
    const sidePad = Math.max(14, stageLeft - (avBot + 80));
    return {
      mode: 'compact' as const,
      u,
      hudU,
      hud: { left: hudLeft, top: hudTop, width: hudW, height: hudH, showBrand: true, showWifi: true },
      avTop, avBot, plateTop, plateBot, podHTop, podHBot, sidePad, topPodTop, bottomPodTop,
      stage: { left: stageLeft, top: stageTop, size: S },
      chat: { left: chatLeft, top: chatTop, width: chatW, height: chatH, bottom: chatBottom },
      hand: { top: handTop, cardW, cardH, spacing: cardW * 0.5, bottom: handBottom },
      turnTop: hudTop + hudH + 6,
      noticeTop: hudTop + hudH + 36,
    };
  }

  if (W > H) {
    const u = clamp(Math.min(H / 852, W / 1100), 0.72, 1.22);
    const hudH = 52 * u;
    const hudTop = topInset + 10 * u;
    const hudW = Math.min(840 * u, W - 48 * u, 940);
    const hudLeft = (W - hudW) / 2;
    const avTop = 76 * u;
    const avBot = 82 * u;
    const plateTop = 26 * u;
    const plateBot = 28 * u;
    const podHTop = avTop + 18 * u;
    const podHBot = avBot + 20 * u;
    const topPodTop = hudTop + hudH + 8 * u;
    const chatH = 46 * u;
    const chatBottom = bottomInset + 10 * u;
    const chatW = Math.min(560 * u, W - 80 * u, 650);
    const chatLeft = (W - chatW) / 2;
    const chatTop = H - chatBottom - chatH;
    const cardW = clamp(H * 0.112, 64, 112);
    const cardH = cardW * 1.4286;
    const handH = cardH + 10 * u;
    const handBottom = chatTop - 6 * u;
    const handTop = handBottom - handH;
    const bottomPodTop = handTop - podHBot - 14 * u;
    const stageTop = topPodTop;
    const S = Math.max(170, Math.min(H * 0.86, W * 0.62, 820 * u, Math.max(170, handTop - 8 * u - stageTop)));
    const stageLeft = (W - S) / 2;
    return {
      mode: 'wide' as const,
      u,
      hudU: u,
      hud: { left: hudLeft, top: hudTop, width: hudW, height: hudH, showBrand: true, showWifi: true },
      avTop, avBot, plateTop, plateBot, podHTop, podHBot,
      sidePad: Math.max(14 * u, stageLeft - 86 * u),
      topPodTop, bottomPodTop,
      stage: { left: stageLeft, top: stageTop, size: S },
      chat: { left: chatLeft, top: chatTop, width: chatW, height: chatH, bottom: chatBottom },
      hand: { top: handTop, cardW, cardH, spacing: cardW * 0.58, bottom: handBottom },
      turnTop: hudTop + hudH + 8 * u,
      noticeTop: topPodTop + 4 * u,
    };
  }

  const u = clamp(Math.min(W / 393, H / 852), 0.64, 1.16);
  const hudH = 54 * u;
  const hudTop = topInset + 8 * u;
  const hudLeft = 12 * u;
  const hudW = W - 24 * u;
  const avTop = 76 * u;
  const avBot = 84 * u;
  const plateTop = 26 * u;
  const plateBot = 28 * u;
  const podHTop = avTop + 18 * u;
  const podHBot = avBot + 20 * u;
  const topPodTop = hudTop + hudH + 16 * u;
  const chatH = 46 * u;
  const chatBottom = bottomInset + 8 * u;
  const chatLeft = 12 * u;
  const chatW = W - 24 * u;
  const chatTop = H - chatBottom - chatH;
  const cardW = clamp(W * 0.195, 58, 150);
  const cardH = cardW * 1.4286;
  const handH = cardH + 10 * u;
  const handBottom = chatTop - 6 * u;
  const handTop = handBottom - handH;
  const bottomPodTop = handTop - podHBot - 8 * u;
  const avail = bottomPodTop - (topPodTop + podHTop);
  const minGap = 5 * u;
  const S = Math.max(170, Math.min(W - 26 * u, avail - 2 * minGap));
  const gap = Math.max(minGap, (avail - S) / 2);
  const stageTop = topPodTop + podHTop + gap;
  const stageLeft = (W - S) / 2;
  const sidePad = Math.max(12 * u, stageLeft - avBot * 0.42);
  return {
    mode: 'portrait' as const,
    u,
    hudU: u,
    hud: { left: hudLeft, top: hudTop, width: hudW, height: hudH, showBrand: hudW >= 332, showWifi: hudW >= 352 },
    avTop, avBot, plateTop, plateBot, podHTop, podHBot, sidePad, topPodTop, bottomPodTop,
    stage: { left: stageLeft, top: stageTop, size: S },
    chat: { left: chatLeft, top: chatTop, width: chatW, height: chatH, bottom: chatBottom },
    hand: { top: handTop, cardW, cardH, spacing: cardW * 0.58, bottom: handBottom },
    turnTop: hudTop + hudH + 8 * u,
    noticeTop: topPodTop + 6 * u,
  };
}

function TimerRing({ timeLeft, size }: { timeLeft: number; size: number }) {
  const r = 14;
  const C = 2 * Math.PI * r;
  const urgent = timeLeft <= 10;
  const off = C * (1 - clamp(timeLeft / 30, 0, 1));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} viewBox="0 0 36 36">
        <Circle cx={18} cy={18} r={r} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth={3} />
        <Circle
          cx={18}
          cy={18}
          r={r}
          fill="none"
          stroke={urgent ? '#F2837C' : '#F4CB75'}
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray={`${C} ${C}`}
          strokeDashoffset={off}
          transform="rotate(-90 18 18)"
        />
      </Svg>
      <Text
        allowFontScaling={false}
        style={{
          position: 'absolute',
          fontFamily: FF.bold,
          fontSize: Math.max(8.5, size * 0.36),
          color: urgent ? '#FFB0A8' : '#FBEFD4',
        }}
      >
        {timeLeft}
      </Text>
    </View>
  );
}

function BubbleView({
  bubble,
  side,
  lift,
  av,
  u,
}: {
  bubble: Bubble;
  side: 'left' | 'right';
  lift: number;
  av: number;
  u: number;
}) {
  const [anim] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.spring(anim, { toValue: 1, friction: 5, tension: 150, useNativeDriver: false }).start();
  }, [anim]);
  const scale = anim.interpolate({ inputRange: [0, 0.65, 1], outputRange: [0.25, 1.16, 1] });
  const opacity = anim.interpolate({ inputRange: [0, 0.35, 1], outputRange: [0, 1, 1] });

  if (bubble.text) {
    return (
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: lift - av * 0.34,
          ...(side === 'left' ? { left: av * 0.86 } : { right: av * 0.86 }),
          width: Math.max(118, 146 * u),
          zIndex: 30,
          opacity,
          transform: [{ scale }],
        }}
      >
        <View
          style={{
            paddingHorizontal: 10 * u,
            paddingVertical: 6 * u,
            borderRadius: 14 * u,
            backgroundColor: 'rgba(248,243,232,0.97)',
            borderWidth: 1,
            borderColor: 'rgba(231,190,122,0.65)',
            shadowColor: '#000000',
            shadowOpacity: 0.35,
            shadowRadius: 6,
            shadowOffset: { width: 0, height: 3 },
          }}
        >
          <Text
            allowFontScaling={false}
            style={{
              fontFamily: FF.semibold,
              fontSize: Math.max(10.5, 11.6 * u),
              lineHeight: Math.max(14, 15.6 * u),
              color: '#2B2112',
            }}
          >
            {bubble.text}
          </Text>
        </View>
      </Animated.View>
    );
  }

  const isGift = !!bubble.gift;
  const box = (isGift ? 54 : 50) * u;
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        top: lift - av * (isGift ? 0.36 : 0.26),
        ...(side === 'left' ? { left: av * 0.68 } : { right: av * 0.68 }),
        width: box,
        height: box,
        borderRadius: box / 2,
        zIndex: 30,
        opacity,
        transform: [{ scale }],
        shadowColor: isGift ? '#F3C867' : '#FFE2A6',
        shadowOpacity: isGift ? 0.6 : 0.55,
        shadowRadius: isGift ? 12 : 10,
        shadowOffset: { width: 0, height: 4 },
        elevation: 9,
      }}
    >
      {isGift ? (
        <View
          style={{
            flex: 1,
            borderRadius: box / 2,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(50,31,8,0.94)',
            borderWidth: 1.5,
            borderColor: 'rgba(243,200,103,0.85)',
          }}
        >
          <Text allowFontScaling={false} style={{ fontSize: box * 0.58, lineHeight: box * 0.7 }}>
            {bubble.emoji}
          </Text>
        </View>
      ) : (
        <LinearGradient
          colors={['#FFF8E6', '#F4D796', '#D8A653']}
          start={{ x: 0.15, y: 0 }}
          end={{ x: 0.85, y: 1 }}
          style={{
            flex: 1,
            borderRadius: box / 2,
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            borderWidth: 1.5,
            borderColor: 'rgba(255,250,235,0.95)',
          }}
        >
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: box * 0.07,
              left: box * 0.15,
              right: box * 0.15,
              height: box * 0.34,
              borderRadius: box,
              backgroundColor: 'rgba(255,255,255,0.34)',
            }}
          />
          <Text allowFontScaling={false} style={{ fontSize: box * 0.56, lineHeight: box * 0.7 }}>
            {bubble.emoji}
          </Text>
        </LinearGradient>
      )}
    </Animated.View>
  );
}

function PlayerPod({
  team,
  av,
  plateW,
  plateH,
  active,
  bubble,
  side,
  lift,
  u,
  safe,
  helper,
  onPress,
}: {
  team: Team;
  av: number;
  plateW: number;
  plateH: number;
  active: boolean;
  bubble?: Bubble;
  side: 'left' | 'right';
  lift: number;
  u: number;
  safe: number;
  helper: boolean;
  onPress: () => void;
}) {
  const p = PLAYERS[team];
  const [glow] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!active) {
      glow.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [active, glow]);

  const wrapW = av + 26 * u;
  const arSize = Math.max(10, 11.6 * u);
  const enSize = Math.max(6.4, 7.2 * u);
  const pip = Math.max(3.6, 4.4 * u);

  return (
    <View style={{ width: wrapW, alignItems: 'center' }}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${p.short} avatar`} onPress={onPress} hitSlop={6}>
        <View style={{ width: av, height: av, alignItems: 'center', justifyContent: 'center' }}>
          {active ? (
            <Animated.View
              pointerEvents="none"
              style={{
                position: 'absolute',
                width: av + 16 * u,
                height: av + 16 * u,
                borderRadius: (av + 16 * u) / 2,
                borderWidth: 1.5,
                borderColor: p.accent,
                opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.95] }),
                transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [0.98, 1.06] }) }],
              }}
            />
          ) : null}
          <LinearGradient
            colors={['#FFF2CE', '#DFB35E', '#8E6628']}
            start={{ x: 0.1, y: 0 }}
            end={{ x: 0.9, y: 1 }}
            style={{
              width: av,
              height: av,
              borderRadius: av / 2,
              alignItems: 'center',
              justifyContent: 'center',
              shadowColor: team === 'gold' ? '#F3C867' : '#000000',
              shadowOpacity: team === 'gold' ? 0.55 : 0.4,
              shadowRadius: team === 'gold' ? 12 : 8,
              shadowOffset: { width: 0, height: 4 },
            }}
          >
            <LinearGradient
              colors={[p.accent, p.plate[0], p.plate[1]]}
              start={{ x: 0.1, y: 0 }}
              end={{ x: 0.9, y: 1 }}
              style={{ width: av - 5 * u, height: av - 5 * u, borderRadius: av / 2, alignItems: 'center', justifyContent: 'center' }}
            >
              <View style={{ width: av - 10 * u, height: av - 10 * u, borderRadius: av / 2, overflow: 'hidden', backgroundColor: p.plate[1] }}>
                <Image source={p.avatar} resizeMode="cover" style={{ width: '100%', height: '100%' }} />
              </View>
            </LinearGradient>
          </LinearGradient>
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: -3 * u,
              width: 10 * u,
              height: 10 * u,
              borderRadius: 2.2 * u,
              backgroundColor: team === 'gold' ? '#FFE6A6' : p.accent,
              borderWidth: 1,
              borderColor: 'rgba(255,245,220,0.85)',
              transform: [{ rotate: '45deg' }],
            }}
          />
          <View pointerEvents="none" style={{ position: 'absolute', left: 1 * u, top: av * 0.46, width: 6.5 * u, height: 6.5 * u, borderRadius: 1.6 * u, backgroundColor: p.accent, opacity: 0.9, transform: [{ rotate: '45deg' }] }} />
          <View pointerEvents="none" style={{ position: 'absolute', right: 1 * u, top: av * 0.46, width: 6.5 * u, height: 6.5 * u, borderRadius: 1.6 * u, backgroundColor: p.accent, opacity: 0.9, transform: [{ rotate: '45deg' }] }} />
        </View>
      </Pressable>

      <View
        style={{
          marginTop: -plateH * 0.42,
          height: plateH,
          width: plateW,
          borderRadius: plateH / 2,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: team === 'gold' ? 'rgba(255,225,158,0.85)' : 'rgba(255,240,214,0.32)',
          shadowColor: '#000000',
          shadowOpacity: 0.45,
          shadowRadius: 7,
          shadowOffset: { width: 0, height: 3 },
        }}
      >
        <LinearGradient colors={[p.plate[0], p.plate[1]]} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={StyleSheet.absoluteFill} />
        <LinearGradient colors={['rgba(255,255,255,0.22)', 'rgba(255,255,255,0)']} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '52%' }} />
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 7 * u }}>
          <IconMic size={Math.max(9.5, 11.5 * u)} color="#FFF5E0" />
          <View style={{ flex: 1, marginLeft: 5 * u, alignItems: 'center' }}>
            <Text allowFontScaling={false} numberOfLines={1} style={{ fontFamily: FF.bold, fontSize: arSize, lineHeight: arSize * 1.12, color: '#FFFFFF' }}>
              {p.ar}
            </Text>
            <Text allowFontScaling={false} numberOfLines={1} style={{ fontFamily: FF.semibold, fontSize: enSize, lineHeight: enSize * 1.2, letterSpacing: 0.22, color: team === 'gold' ? '#FBE7BD' : 'rgba(255,255,255,0.82)' }}>
              {p.en}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 3 * u }}>
            {[0, 1, 2, 3].map((i) => (
              <View
                key={i}
                style={{
                  width: pip,
                  height: pip,
                  borderRadius: pip,
                  marginLeft: i === 0 ? 0 : Math.max(1.4, 1.8 * u),
                  backgroundColor: i < safe ? (helper ? '#FFE1A0' : '#FFFFFF') : 'rgba(255,255,255,0.22)',
                  borderWidth: i < safe ? 0.6 : 0,
                  borderColor: 'rgba(30,20,6,0.45)',
                }}
              />
            ))}
          </View>
        </View>
      </View>

      {bubble ? <BubbleView bubble={bubble} side={side} lift={lift} av={av} u={u} /> : null}
    </View>
  );
}

type HandCardState = 'playable' | 'selected' | 'disabled' | 'burnable' | 'idle';

function HandCard({
  card,
  index,
  count,
  W,
  top,
  cardW,
  cardH,
  spacing,
  u,
  shakeNonce,
  state,
  dimmed,
  dealIndex,
  dealFromX,
  dealFromY,
  onDealLand,
  onPress,
}: {
  card: string;
  index: number;
  count: number;
  W: number;
  top: number;
  cardW: number;
  cardH: number;
  spacing: number;
  u: number;
  shakeNonce: number;
  state: HandCardState;
  dimmed: boolean;
  dealIndex: number;
  dealFromX: number;
  dealFromY: number;
  onDealLand?: (index: number) => void;
  onPress: () => void;
}) {
  const offset = index - (count - 1) / 2;
  const left = W / 2 - cardW / 2 + offset * spacing;
  const rot = offset * 4.4;
  const arc = Math.pow(Math.abs(offset), 1.3) * 3.2 * u;
  const [enter] = useState(() => new Animated.Value(0));
  const [shake] = useState(() => new Animated.Value(0));
  const landRef = useRef(onDealLand);
  useEffect(() => {
    landRef.current = onDealLand;
  }, [onDealLand]);

  useEffect(() => {
    const delay = dealIndex * 76;
    const anim = Animated.sequence([
      Animated.delay(delay),
      Animated.timing(enter, {
        toValue: 1,
        duration: 285,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);
    anim.start();
    const landTimer = setTimeout(() => {
      landRef.current?.(dealIndex);
    }, delay + 245);
    return () => {
      anim.stop();
      clearTimeout(landTimer);
    };
  }, [enter, dealIndex]);

  useEffect(() => {
    if (!shakeNonce) return;
    shake.setValue(0);
    Animated.sequence([
      Animated.timing(shake, { toValue: 1, duration: 55, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -1, duration: 65, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0.7, duration: 55, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -0.5, duration: 55, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0, duration: 55, useNativeDriver: true }),
    ]).start();
  }, [shakeNonce, shake]);

  const webShadow =
    Platform.OS === 'web'
      ? ({
          filter:
            state === 'selected'
              ? 'drop-shadow(0px 0px 13px rgba(255,214,130,0.95)) drop-shadow(0px 10px 9px rgba(0,0,0,0.5)) brightness(1.07)'
              : state === 'playable'
                ? `drop-shadow(0px 0px 7px rgba(243,200,103,${dimmed ? 0.28 : 0.68})) drop-shadow(0px 8px 7px rgba(0,0,0,0.48))${dimmed ? ' brightness(0.82) saturate(0.85)' : ''}`
                : state === 'burnable'
                  ? 'drop-shadow(0px 0px 8px rgba(242,131,124,0.7)) drop-shadow(0px 8px 7px rgba(0,0,0,0.46)) brightness(1.02)'
                  : state === 'disabled'
                    ? 'grayscale(0.92) brightness(0.84) drop-shadow(0px 6px 6px rgba(0,0,0,0.42))'
                    : 'grayscale(0.4) brightness(0.94) drop-shadow(0px 6px 6px rgba(0,0,0,0.42))',
        } as object)
      : null;

  const rank = card.slice(0, -1);
  const suit = SUIT_NAME[card.slice(-1)] ?? '';
  const label = `${rank} of ${suit}`;
  const a11y =
    state === 'playable' || state === 'selected'
      ? `Play ${label}`
      : state === 'burnable'
        ? `Burn ${label}`
        : state === 'disabled'
          ? `${label} — not playable`
          : label;

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left,
        top,
        width: cardW,
        height: cardH,
        zIndex: state === 'selected' ? 30 : 10 + index,
        opacity: enter.interpolate({ inputRange: [0, 0.35, 1], outputRange: [0, 1, 1] }),
        transform: [
          { translateX: enter.interpolate({ inputRange: [0, 1], outputRange: [dealFromX, 0] }) },
          {
            translateY: enter.interpolate({
              inputRange: [0, 1],
              outputRange: [
                dealFromY,
                state === 'selected' ? -24 * u : state === 'playable' ? -7 * u : state === 'burnable' ? -4 * u : 0,
              ],
            }),
          },
          { translateX: shake.interpolate({ inputRange: [-1, 1], outputRange: [-8, 8] }) },
          { rotate: enter.interpolate({ inputRange: [0, 1], outputRange: ['-18deg', '0deg'] }) },
          { rotate: `${state === 'selected' ? rot * 0.35 : rot}deg` },
          {
            scale: enter.interpolate({
              inputRange: [0, 1],
              outputRange: [0.45, state === 'selected' ? 1.07 : 1],
            }),
          },
        ],
      }}
    >
      <Animated.View style={{ flex: 1, marginTop: arc }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={a11y}
          accessibilityState={{ disabled: state === 'idle' }}
          disabled={state === 'idle'}
          onPress={onPress}
          style={({ pressed }) => ({ flex: 1, transform: [{ scale: pressed ? 0.955 : 1 }] })}
        >
          <Image source={CARD_IMAGES[card]} resizeMode="contain" style={[{ width: '100%', height: '100%' }, webShadow]} />
          {state === 'disabled' ? (
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: cardW * 0.03,
                right: cardW * 0.03,
                top: cardH * 0.025,
                bottom: cardH * 0.025,
                borderRadius: cardW * 0.1,
                backgroundColor: 'rgba(12,14,24,0.34)',
              }}
            />
          ) : null}
          {state === 'selected' ? (
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: cardW * 0.028,
                right: cardW * 0.028,
                top: cardH * 0.022,
                bottom: cardH * 0.022,
                borderRadius: cardW * 0.1,
                borderWidth: 1.6,
                borderColor: 'rgba(255,228,170,0.85)',
              }}
            />
          ) : null}
          {state === 'burnable' ? (
            <>
              <View
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  left: cardW * 0.028,
                  right: cardW * 0.028,
                  top: cardH * 0.022,
                  bottom: cardH * 0.022,
                  borderRadius: cardW * 0.1,
                  borderWidth: 1.4,
                  borderColor: 'rgba(242,131,124,0.6)',
                  backgroundColor: 'rgba(60,14,14,0.16)',
                }}
              />
              <View
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  top: 4 * u,
                  alignSelf: 'center',
                  paddingHorizontal: 5 * u,
                  paddingVertical: 1.4 * u,
                  borderRadius: 6,
                  backgroundColor: 'rgba(46,12,12,0.88)',
                  borderWidth: 0.8,
                  borderColor: 'rgba(242,131,124,0.7)',
                }}
              >
                <Text
                  allowFontScaling={false}
                  style={{ fontFamily: FF.extrabold, fontSize: Math.max(6.2, 7.2 * u), letterSpacing: 0.7, color: '#FFC7BF' }}
                >
                  BURN
                </Text>
              </View>
            </>
          ) : null}
        </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

const TONE_DOT: Record<NoticeTone, string> = {
  info: '#F3C867',
  good: '#57D9A4',
  warn: '#F2837C',
  danger: '#FF8579',
};

function NoticePill({ text, top, tone }: { text: string; top: number; tone: NoticeTone }) {
  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        top,
        left: 0,
        right: 0,
        alignItems: 'center',
        zIndex: 25,
        paddingHorizontal: 16,
      }}
    >
      <View
        style={{
          maxWidth: '96%',
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 13,
          paddingVertical: 7,
          borderRadius: 15,
          backgroundColor: 'rgba(12,14,24,0.93)',
          borderWidth: 1,
          borderColor: 'rgba(231,190,122,0.42)',
          shadowColor: '#000000',
          shadowOpacity: 0.45,
          shadowRadius: 9,
          shadowOffset: { width: 0, height: 4 },
        }}
      >
        <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: TONE_DOT[tone], marginRight: 8 }} />
        <Text
          allowFontScaling={false}
          numberOfLines={2}
          style={{
            fontFamily: FF.semibold,
            fontSize: 11.6,
            lineHeight: 15.5,
            color: '#F7EBD2',
            flexShrink: 1,
          }}
        >
          {text}
        </Text>
      </View>
    </View>
  );
}

function ThinkingDots({ color, u }: { color: string; u: number }) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 850, easing: Easing.inOut(Easing.ease), useNativeDriver: false }),
        Animated.timing(v, { toValue: 0, duration: 450, easing: Easing.inOut(Easing.ease), useNativeDriver: false }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [v]);
  const d = Math.max(4, 4.6 * u);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 7 * u }}>
      {[0, 1, 2].map((i) => (
        <Animated.View
          key={i}
          style={{
            width: d,
            height: d,
            borderRadius: d,
            marginHorizontal: 1.1,
            backgroundColor: color,
            opacity: v.interpolate({
              inputRange: [0, 0.35, 0.7, 1],
              outputRange: i === 0 ? [0.35, 1, 0.5, 0.35] : i === 1 ? [0.5, 0.55, 1, 0.5] : [0.35, 0.5, 0.6, 1],
            }),
            transform: [{ translateY: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, -2.2, 0] }) }],
          }}
        />
      ))}
    </View>
  );
}

function GameOverOverlay({
  win,
  W,
  u,
  dealNumber,
  turnCount,
  capturesGold,
  safeGold,
  safeRed,
  onAgain,
  onLeave,
}: {
  win: boolean;
  W: number;
  u: number;
  dealNumber: number;
  turnCount: number;
  capturesGold: number;
  safeGold: number;
  safeRed: number;
  onAgain: () => void;
  onLeave: () => void;
}) {
  const [enter] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const anim = Animated.sequence([
      Animated.delay(260),
      Animated.spring(enter, { toValue: 1, friction: 7, tension: 90, useNativeDriver: false }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [enter]);
  const panelW = Math.min(W * 0.88, 372);
  const winTeam: Team[] = win ? ['gold', 'blue'] : ['red', 'green'];
  const accent = win ? '#F6D28C' : '#F6B5AE';
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        zIndex: 60,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(4,6,12,0.74)',
        opacity: enter,
      }}
    >
      <Animated.View
        style={{
          width: panelW,
          borderRadius: 26 * Math.min(1, u),
          paddingHorizontal: 20,
          paddingTop: 24,
          paddingBottom: 18,
          borderWidth: 1.4,
          borderColor: win ? 'rgba(246,210,140,0.7)' : 'rgba(246,181,174,0.5)',
          backgroundColor: 'rgba(16,18,30,0.98)',
          alignItems: 'center',
          shadowColor: win ? '#E7BE7A' : '#000000',
          shadowOpacity: win ? 0.5 : 0.6,
          shadowRadius: 26,
          shadowOffset: { width: 0, height: 10 },
          overflow: 'hidden',
          transform: [{ scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.86, 1] }) }],
        }}
      >
        <LinearGradient
          colors={win ? ['rgba(246,210,140,0.2)', 'rgba(246,210,140,0)'] : ['rgba(246,181,174,0.14)', 'rgba(246,181,174,0)']}
          style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 150 }}
        />
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <IconSparkle size={20} color={accent} />
          <View style={{ marginHorizontal: 10 }}>
            <Text
              allowFontScaling={false}
              style={{
                fontFamily: FF.cinzel,
                fontSize: Math.min(34, 32 * Math.min(1, u)),
                letterSpacing: 2.4,
                color: accent,
                textShadowColor: win ? 'rgba(246,210,140,0.45)' : 'rgba(0,0,0,0.5)',
                textShadowRadius: 12,
                textShadowOffset: { width: 0, height: 2 },
              }}
            >
              {win ? 'VICTORY' : 'DEFEAT'}
            </Text>
          </View>
          <IconSparkle size={20} color={accent} />
        </View>
        <Text
          allowFontScaling={false}
          style={{ fontFamily: FF.bold, fontSize: 13.5, color: '#F4EDDF', marginTop: 4 }}
        >
          {win ? 'فوز فريقك — جاكارو!' : 'فريق الخصم فاز هذه الجولة'}
        </Text>
        <Text
          allowFontScaling={false}
          style={{ fontFamily: FF.regular, fontSize: 11.6, color: '#AEB4C6', marginTop: 3, textAlign: 'center' }}
        >
          {win
            ? 'Gold & Blue brought all 8 marbles home.'
            : 'Red & Green brought all 8 marbles home first.'}
        </Text>

        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 16 }}>
          {winTeam.map((t) => (
            <View
              key={t}
              style={{
                alignItems: 'center',
                marginHorizontal: 8,
                opacity: win ? 1 : 0.85,
              }}
            >
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  padding: 2,
                  borderWidth: 1.4,
                  borderColor: PLAYERS[t].accent,
                  backgroundColor: PLAYERS[t].plate[1],
                }}
              >
                <Image source={PLAYERS[t].avatar} resizeMode="cover" style={{ width: '100%', height: '100%', borderRadius: 20 }} />
              </View>
              <Text allowFontScaling={false} style={{ fontFamily: FF.bold, fontSize: 10, color: '#EDE6D6', marginTop: 4 }}>
                {PLAYERS[t].en}
              </Text>
            </View>
          ))}
        </View>

        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            marginTop: 16,
            width: '100%',
          }}
        >
          {[
            { k: 'Marbles home', v: `${safeGold} / 8`, gold: true },
            { k: 'Opponents home', v: `${safeRed} / 8` },
            { k: 'Deals played', v: `${dealNumber}` },
            { k: 'Turns', v: `${turnCount}` },
            { k: 'Your captures', v: `${capturesGold}` },
          ].map((s) => (
            <View
              key={s.k}
              style={{
                width: '50%',
                paddingVertical: 7,
                paddingHorizontal: 4,
              }}
            >
              <Text allowFontScaling={false} style={{ fontFamily: FF.bold, fontSize: 8.8, letterSpacing: 0.8, color: '#9C927E' }}>
                {s.k.toUpperCase()}
              </Text>
              <Text allowFontScaling={false} style={{ fontFamily: FF.extrabold, fontSize: 16, color: s.gold ? accent : '#F2F3F8', marginTop: 1 }}>
                {s.v}
              </Text>
            </View>
          ))}
        </View>

        <PressableScale
          fill
          accessibilityLabel="Play again"
          onPress={onAgain}
          style={{ height: 46, borderRadius: 15, overflow: 'hidden', marginTop: 12, width: '100%' }}
        >
          <LinearGradient
            colors={['#F8E3A6', '#E6BE6E', '#C8964A']}
            start={{ x: 0.1, y: 0 }}
            end={{ x: 0.9, y: 1 }}
            style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
          >
            <Text allowFontScaling={false} style={{ fontFamily: FF.extrabold, fontSize: 13.4, color: '#2A1C07', letterSpacing: 0.4 }}>
              Play Again
            </Text>
          </LinearGradient>
        </PressableScale>
        <PressableScale
          fill
          accessibilityLabel="Leave table"
          onPress={onLeave}
          style={{
            height: 44,
            borderRadius: 15,
            marginTop: 9,
            width: '100%',
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.16)',
            backgroundColor: 'rgba(255,255,255,0.045)',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text allowFontScaling={false} style={{ fontFamily: FF.bold, fontSize: 12.8, color: '#DFE3EE' }}>
            Leave Table
          </Text>
        </PressableScale>
      </Animated.View>
    </Animated.View>
  );
}

function HintDock({
  hint,
  u,
  bottom,
  maxW,
  showCancel,
  onChip,
  onCancel,
}: {
  hint: GameHint;
  u: number;
  bottom: number;
  maxW: number;
  showCancel: boolean;
  onChip: (id: ChipId) => void;
  onCancel: () => void;
}) {
  const [enter] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.spring(enter, { toValue: 1, friction: 9, tension: 130, useNativeDriver: false }).start();
  }, [enter]);
  const danger = hint.tone === 'danger';
  const dot =
    hint.tone === 'warn' ? '#F2837C' : hint.tone === 'good' ? '#57D9A4' : danger ? '#FF8579' : '#F6CE7B';
  const hasButtons = hint.chips.length > 0 || showCancel;
  return (
    <Animated.View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom,
        alignItems: 'center',
        zIndex: 34,
        paddingHorizontal: 8,
        opacity: enter.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, 1, 1] }),
        transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [22, 0] }) }],
      }}
    >
      <View
        pointerEvents="box-none"
        style={{
          width: maxW,
          borderRadius: 18 * u,
          backgroundColor: 'rgba(9,11,21,0.97)',
          borderWidth: 1,
          borderColor: danger ? 'rgba(255,133,121,0.6)' : 'rgba(231,190,122,0.5)',
          paddingHorizontal: 12 * u,
          paddingVertical: 8 * u,
          shadowColor: '#000000',
          shadowOpacity: 0.55,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 5 },
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: dot, marginRight: 8 }} />
          <Text
            allowFontScaling={false}
            numberOfLines={2}
            style={{
              flex: 1,
              fontFamily: FF.semibold,
              fontSize: Math.max(10.6, 11.8 * Math.min(1.08, u)),
              lineHeight: Math.max(14, 16 * Math.min(1.08, u)),
              color: '#F7EBD2',
            }}
          >
            {hint.text}
          </Text>
        </View>
        {hasButtons ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 * u }}>
            {hint.chips.map((chip) => {
              const isDanger = chip.id === 'forceBurn';
              return (
                <Pressable
                  key={chip.id}
                  accessibilityRole="button"
                  accessibilityLabel={chip.label}
                  onPress={() => onChip(chip.id)}
                  hitSlop={6}
                  style={({ pressed }) => ({
                    marginRight: 8,
                    paddingHorizontal: 14,
                    height: Math.max(32, 34 * u),
                    borderRadius: 17,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: isDanger ? 'rgba(242,131,124,0.2)' : 'rgba(231,190,122,0.2)',
                    borderWidth: 1,
                    borderColor: isDanger ? 'rgba(242,131,124,0.8)' : 'rgba(231,190,122,0.85)',
                    opacity: pressed ? 0.75 : 1,
                  })}
                >
                  <Text
                    allowFontScaling={false}
                    style={{
                      fontFamily: FF.bold,
                      fontSize: Math.max(10.2, 11.2 * Math.min(1.08, u)),
                      color: isDanger ? '#FFC7BF' : '#F8E2AE',
                      letterSpacing: 0.2,
                    }}
                  >
                    {chip.label}
                  </Text>
                </Pressable>
              );
            })}
            <View style={{ flex: 1 }} />
            {showCancel ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cancel selection"
                onPress={onCancel}
                hitSlop={6}
                style={({ pressed }) => ({
                  paddingHorizontal: 14,
                  height: Math.max(32, 34 * u),
                  borderRadius: 17,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: 'rgba(255,255,255,0.08)',
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.22)',
                  opacity: pressed ? 0.75 : 1,
                })}
              >
                <Text
                  allowFontScaling={false}
                  style={{
                    fontFamily: FF.bold,
                    fontSize: Math.max(10.2, 11.2 * Math.min(1.08, u)),
                    color: '#E3E7F0',
                  }}
                >
                  Cancel
                </Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </View>
    </Animated.View>
  );
}

export function JackarooTableScreen() {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const app = useApp();
  const session: JackarooSession = app.jackarooSession ?? {
    room: 'Demo Match',
    stake: 'Practice · No stakes',
    code: 'DEMO',
    mode: 'demo',
  };

  const L = useMemo(() => computeLayout(W, H, insets.top, insets.bottom), [W, H, insets.top, insets.bottom]);
  const { u } = L;

  const [lang, setLang] = useState<'en' | 'ar'>('ar');
  const [muted, setMuted] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [musicOn, setMusicOn] = useState(true);
  const [hapticsOn, setHapticsOn] = useState(true);
  const soundRef = useRef(true);

  const [menuOpen, setMenuOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [giftOpen, setGiftOpen] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);

  const [msg, setMsg] = useState('');
  const [notice, setNotice] = useState<Notice | null>(null);
  const noticeId = useRef(0);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const bubbleId = useRef(0);
  const bubbleTimers = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());
  const replyTimers = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  const paused = menuOpen || helpOpen || giftOpen;

  const pushNotice = useCallback((text: string, tone: NoticeTone = 'info') => {
    noticeId.current += 1;
    setNotice({ id: noticeId.current, text, tone });
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), 2500);
  }, []);

  const playCue = useCallback((cue: SfxCue, arg?: number) => {
    if (!soundRef.current) return;
    switch (cue) {
      case 'deal':
        playDeal();
        break;
      case 'select':
        playSelect();
        break;
      case 'play':
        playCardSnap();
        break;
      case 'enter':
        playEnter();
        break;
      case 'step':
        playStep(arg ?? 0, false);
        break;
      case 'land':
        playLand();
        break;
      case 'capture':
        playCapture();
        break;
      case 'swap':
        playSwap();
        break;
      case 'special':
        playSpecial();
        break;
      case 'safe':
        playSafe();
        break;
      case 'home':
        playHome();
        break;
      case 'burn':
        playBurn();
        break;
      case 'invalid':
        playInvalid();
        break;
      case 'turn':
        playTurn();
        break;
      case 'victory':
        playVictory();
        break;
      case 'defeat':
        playDefeat();
        break;
      default:
        break;
    }
  }, []);

  const addBubble = useCallback(
    (team: Team, payload: { emoji?: string; text?: string; gift?: boolean }, ttl = 4200) => {
      bubbleId.current += 1;
      const id = bubbleId.current;
      setBubbles((prev) => [...prev.filter((b) => b.team !== team), { id, team, ...payload }]);
      const timer = setTimeout(() => {
        setBubbles((prev) => prev.filter((b) => b.id !== id));
        bubbleTimers.current.delete(id);
      }, ttl);
      bubbleTimers.current.set(id, timer);
    },
    [],
  );

  const [cine, setCine] = useState<(CinematicPayload & { id: number }) | null>(null);
  const cineId = useRef(0);
  const cineTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showCinematic = useCallback((payload: CinematicPayload) => {
    cineId.current += 1;
    setCine({ id: cineId.current, ...payload });
    if (cineTimer.current) clearTimeout(cineTimer.current);
    cineTimer.current = setTimeout(() => setCine(null), payload.kind === 'glory' ? GLORY_TOTAL_MS + 60 : GRIEF_TOTAL_MS + 60);
  }, []);
  const onDealLand = useCallback((i: number) => {
    if (soundRef.current) playDealTick(i);
  }, []);

  const game = useJackarooGame(
    { notice: pushNotice, sound: playCue, bubble: addBubble, cinematic: showCinematic },
    paused,
  );

  useEffect(() => {
    const timers = bubbleTimers.current;
    const replies = replyTimers.current;
    return () => {
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
      if (cineTimer.current) clearTimeout(cineTimer.current);
      timers.forEach(clearTimeout);
      timers.clear();
      replies.forEach(clearTimeout);
      replies.clear();
    };
  }, []);

  const onBoardStep = useCallback((index: number, back: boolean) => {
    if (soundRef.current) playStep(index, back);
  }, []);

  const resetLocalUi = () => {
    setBubbles([]);
    setMsg('');
    setEmojiOpen(false);
    setGiftOpen(false);
    setHelpOpen(false);
    setMenuOpen(false);
    setNotice(null);
    if (cineTimer.current) clearTimeout(cineTimer.current);
    setCine(null);
  };

  const startNewGame = () => {
    resetLocalUi();
    game.newGame();
  };

  const leaveTable = () => {
    setMenuOpen(false);
    if (app.canGoBack) app.goBack();
    else app.switchTab('home');
  };

  const sendChat = () => {
    const clean = msg.trim();
    if (!clean) return;
    addBubble('gold', { text: clean }, 4400);
    setMsg('');
    setEmojiOpen(false);
    if (soundRef.current) playCardSnap();
    const respondent = pick<Team>(['blue', 'red', 'green']);
    const reply = pick(['Nice move!', 'Good luck!', 'Well played', 'Let’s go!']);
    const timer = setTimeout(() => {
      replyTimers.current.delete(timer);
      addBubble(respondent, { text: reply }, 4400);
    }, 1100);
    replyTimers.current.add(timer);
  };

  const sendGift = (gift: { emoji: string; name: string; price: string; target: Team | 'all' }) => {
    setGiftOpen(false);
    const recipient: Team = gift.target === 'all' ? 'gold' : gift.target;
    const targetName = gift.target === 'all' ? 'everyone' : PLAYERS[gift.target].short;
    addBubble(recipient, { emoji: gift.emoji, gift: true }, 5400);
    if (soundRef.current) playGiftChime();
    pushNotice(`You sent ${gift.emoji} ${gift.name} to ${targetName} · ${gift.price} coins`, 'good');
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    soundRef.current = next;
    if (next) playGiftChime();
  };

  const bubbleFor = (team: Team) => bubbles.find((b) => b.team === team);
  const goldCompact =
    app.coins >= 1000000
      ? `${(app.coins / 1000000).toFixed(1)}M`
      : `${Math.round(app.coins / 1000)}K`;

  const bgH = (W * 1792) / 1024;
  const bgTop = bgH > H ? -(bgH - H) * 0.3 : 0;
  const hudU = L.hudU;
  const brandVisible = L.hud.showBrand;

  const topPlateW = L.mode === 'compact' ? Math.max(58, L.avTop * 1.4) : L.avTop * 1.46;
  const botPlateW =
    L.mode === 'compact' ? Math.max(68, L.avBot * 1.7) : Math.max(L.avBot * 1.26, 86 * u);

  const spacing = L.hand.spacing;
  const hand = game.hand;
  const count = hand.length;

  const chatTextDirection = lang === 'ar' ? 'right' : 'left';
  const turnPillStyle = { top: L.turnTop };

  const playedW = Math.max(46, Math.round(L.stage.size * 0.166));
  const playedH = playedW * 1.4286;
  const startForPlayed = (team: Team) => {
    if (team === 'gold') return { x: W / 2, y: L.hand.top + L.hand.cardH * 0.45 };
    const c = podCenter(team, W, L);
    return {
      x: c.x,
      y:
        L.bottomPodTop >= 0 && (PLAYERS[team].side === 'bl' || PLAYERS[team].side === 'br')
          ? L.bottomPodTop + c.av * 0.55
          : L.topPodTop + c.av * 0.55,
    };
  };

  const turnTeam = game.turn;
  const isUserTurn = turnTeam === 'gold';
  const userHelper = game.finished.gold;
  const turnHelper = game.finished[turnTeam] && turnTeam !== 'gold';
  const safeGold = game.safeByPlayer.gold + game.safeByPlayer.blue;
  const safeRed = game.safeByPlayer.red + game.safeByPlayer.green;
  const showHint = game.hint && !notice && game.uiPhase === 'idle';

  return (
    <View style={{ flex: 1, backgroundColor: '#060812', overflow: 'hidden' }}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Image
          source={JACKAROO_IMAGES.courtBg}
          resizeMode="stretch"
          style={{
            position: 'absolute',
            left: 0,
            top: bgTop,
            width: W,
            height: bgH,
          }}
        />
        <LinearGradient
          colors={['rgba(5,7,15,0.6)', 'rgba(5,7,15,0.12)', 'rgba(5,7,15,0.0)']}
          locations={[0, 0.35, 1]}
          style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '38%' }}
        />
        <LinearGradient
          colors={['rgba(5,7,15,0)', 'rgba(5,7,15,0.32)', 'rgba(5,7,15,0.93)']}
          locations={[0, 0.48, 1]}
          style={{ position: 'absolute', left: 0, right: 0, top: '54%', bottom: 0 }}
        />
        <LinearGradient
          colors={['rgba(5,7,15,0.32)', 'rgba(5,7,15,0)']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 0.2, y: 0.5 }}
          style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '20%' }}
        />
        <LinearGradient
          colors={['rgba(5,7,15,0)', 'rgba(5,7,15,0.32)']}
          start={{ x: 0.8, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: '20%' }}
        />
      </View>

      <View
        pointerEvents="box-none"
        style={{
          position: 'absolute',
          left: L.stage.left,
          top: L.stage.top,
          width: L.stage.size,
          height: L.stage.size,
          zIndex: 3,
        }}
      >
        <JackarooBoard
          size={L.stage.size}
          marbles={game.visuals}
          moves={game.moves}
          onMovesDone={game.handleMovesDone}
          onDeckPress={game.onDeckPress}
          shuffleNonce={game.deckShuffleNonce}
          highlights={game.highlights}
          dests={game.dests}
          routes={game.routes}
          fx={game.fx}
          onMarblePress={game.onMarblePress}
          onDestPress={game.onDestPress}
          onStep={onBoardStep}
        />
      </View>

      <View style={{ position: 'absolute', left: L.sidePad, top: L.topPodTop, zIndex: 6 }}>
        <PlayerPod
          team="blue"
          av={L.avTop}
          plateW={topPlateW}
          plateH={L.plateTop}
          active={turnTeam === 'blue'}
          bubble={bubbleFor('blue')}
          side="left"
          lift={0}
          u={u}
          safe={game.safeByPlayer.blue}
          helper={game.finished.blue}
          onPress={() => undefined}
        />
      </View>
      <View style={{ position: 'absolute', right: L.sidePad, top: L.topPodTop, zIndex: 6 }}>
        <PlayerPod
          team="green"
          av={L.avTop}
          plateW={topPlateW}
          plateH={L.plateTop}
          active={turnTeam === 'green'}
          bubble={bubbleFor('green')}
          side="right"
          lift={0}
          u={u}
          safe={game.safeByPlayer.green}
          helper={game.finished.green}
          onPress={() => undefined}
        />
      </View>
      <View style={{ position: 'absolute', left: L.sidePad, top: L.bottomPodTop, zIndex: 6 }}>
        <PlayerPod
          team="red"
          av={L.avBot}
          plateW={botPlateW}
          plateH={L.plateBot}
          active={turnTeam === 'red'}
          bubble={bubbleFor('red')}
          side="left"
          lift={-L.avBot * 0.28}
          u={u}
          safe={game.safeByPlayer.red}
          helper={game.finished.red}
          onPress={() => undefined}
        />
      </View>
      <View style={{ position: 'absolute', right: L.sidePad, top: L.bottomPodTop, zIndex: 6 }}>
        <PlayerPod
          team="gold"
          av={L.avBot}
          plateW={botPlateW}
          plateH={L.plateBot}
          active={turnTeam === 'gold'}
          bubble={bubbleFor('gold')}
          side="right"
          lift={-L.avBot * 0.28}
          u={u}
          safe={game.safeByPlayer.gold}
          helper={userHelper}
          onPress={() => setEmojiOpen((v) => !v)}
        />
      </View>

      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          ...turnPillStyle,
          alignItems: 'center',
          zIndex: 8,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            height: Math.max(26, 29 * u),
            paddingLeft: 10 * u,
            paddingRight: isUserTurn ? 4 * u : 11 * u,
            borderRadius: 16 * u,
            backgroundColor: 'rgba(10,12,22,0.93)',
            borderWidth: 1,
            borderColor: isUserTurn ? 'rgba(231,190,122,0.62)' : 'rgba(255,255,255,0.16)',
            shadowColor: '#000000',
            shadowOpacity: 0.45,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 3 },
          }}
        >
          {isUserTurn ? (
            <>
              <View style={{ width: 6.5 * u, height: 6.5 * u, borderRadius: 4 * u, backgroundColor: '#F6CE7B', marginRight: 7 * u }} />
              <Text
                allowFontScaling={false}
                style={{
                  fontFamily: FF.extrabold,
                  fontSize: Math.max(9.6, 11.2 * u),
                  color: '#F8E2AE',
                  letterSpacing: 0.6,
                }}
              >
                {userHelper ? `HELPING ${PLAYERS[game.controller].en}` : lang === 'ar' ? 'دورك' : 'YOUR TURN'}
              </Text>
              <View style={{ width: 7 * u }} />
              <TimerRing timeLeft={game.timeLeft} size={Math.max(21, 24 * u)} />
            </>
          ) : (
            <>
              <View style={{ width: 6.5 * u, height: 6.5 * u, borderRadius: 4 * u, backgroundColor: PLAYERS[turnTeam].accent, marginRight: 7 * u }} />
              <Text
                allowFontScaling={false}
                style={{
                  fontFamily: FF.extrabold,
                  fontSize: Math.max(9.6, 11.2 * u),
                  color: '#F2E8D2',
                  letterSpacing: 0.6,
                }}
              >
                {turnHelper ? `${PLAYERS[turnTeam].en}’S · HELPER` : `${PLAYERS[turnTeam].en}’S TURN`}
              </Text>
              <ThinkingDots color="rgba(255,255,255,0.68)" u={u} />
            </>
          )}
        </View>
      </View>

      <ActiveAvatarRing
        key={turnTeam}
        team={turnTeam}
        W={W}
        L={L}
        timeLeft={game.timeLeft}
        finished={game.finished[turnTeam]}
      />

      {game.uiPhase !== 'dealing'
        ? hand.map((card, i) => {
            const playable = game.myTurn && game.burnMode === 'none' && !!game.playableByCard[i];
            const burnable = game.myTurn && (game.burnMode === 'forced' || game.burnMode === 'stuck');
            const selected = game.myTurn && game.selection.card === i;
            const state: HandCardState = !game.myTurn
              ? 'idle'
              : burnable
                ? 'burnable'
                : selected
                  ? 'selected'
                  : playable
                    ? 'playable'
                    : 'disabled';
            const offset = i - (count - 1) / 2;
            const cardCenterX = W / 2 + offset * spacing;
            const cardCenterY = L.hand.top + L.hand.cardH * 0.55;
            const deckX = L.stage.left + L.stage.size / 2;
            const deckY = L.stage.top + L.stage.size / 2;
            return (
              <HandCard
                key={`${game.dealNonce}:${card}`}
                card={card}
                index={i}
                count={count}
                W={W}
                top={L.hand.top}
                cardW={L.hand.cardW}
                cardH={L.hand.cardH}
                spacing={spacing}
                u={u}
                shakeNonce={game.rejectShake && game.rejectShake.card === i ? game.rejectShake.nonce : 0}
                state={state}
                dimmed={game.myTurn && game.burnMode === 'none' && game.selection.card !== null && !selected}
                dealIndex={i}
                dealFromX={deckX - cardCenterX}
                dealFromY={deckY - cardCenterY}
                onDealLand={onDealLand}
                onPress={() => game.onCardPress(i)}
              />
            );
          })
        : null}

      {game.playedCard ? (
        <PlayedCard
          key={game.playedCard.id}
          card={game.playedCard.card}
          width={playedW}
          height={playedH}
          targetX={L.stage.left + L.stage.size / 2}
          targetY={L.stage.top + L.stage.size / 2}
          startX={startForPlayed(game.playedCard.team).x}
          startY={startForPlayed(game.playedCard.team).y}
          tilt={PLAYED_TILT[game.playedCard.team]}
          burned={game.playedCard.burned}
        />
      ) : null}

      {emojiOpen ? (
        <View
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: H - L.chat.top + 8 * u,
            alignItems: 'center',
            zIndex: 26,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: 8 * u,
              paddingVertical: 6 * u,
              borderRadius: 20 * u,
              backgroundColor: 'rgba(15,17,29,0.97)',
              borderWidth: 1,
              borderColor: 'rgba(231,190,122,0.4)',
              shadowColor: '#000000',
              shadowOpacity: 0.5,
              shadowRadius: 12,
              shadowOffset: { width: 0, height: 5 },
            }}
          >
            {QUICK_REACTIONS.map((emoji) => (
              <Pressable
                key={emoji}
                accessibilityRole="button"
                accessibilityLabel={`React ${emoji}`}
                onPress={() => {
                  addBubble('gold', { emoji }, 4600);
                  setEmojiOpen(false);
                  const fans = pick<Team[]>(
                    [
                      ['blue', 'green'],
                      ['red', 'blue'],
                      ['green', 'red'],
                    ],
                  );
                  fans.forEach((tm, idx) => {
                    const timer = setTimeout(() => {
                      replyTimers.current.delete(timer);
                      addBubble(tm, { emoji: pick(QUICK_REACTIONS) }, 4200);
                    }, 520 + idx * 380);
                    replyTimers.current.add(timer);
                  });
                }}
                style={({ pressed }) => ({
                  width: 40 * u,
                  height: 40 * u,
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: [{ scale: pressed ? 0.86 : 1 }],
                })}
              >
                <Text style={{ fontSize: 24 * u, lineHeight: 30 * u }}>{emoji}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      <View
        style={{
          position: 'absolute',
          left: L.chat.left,
          top: L.chat.top,
          width: L.chat.width,
          height: L.chat.height,
          borderRadius: Math.min(19 * u, L.chat.height * 0.45),
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: 'rgba(231,190,122,0.36)',
          zIndex: 12,
          shadowColor: '#000000',
          shadowOpacity: 0.55,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 5 },
        }}
      >
        <LinearGradient
          colors={['rgba(26,28,44,0.96)', 'rgba(10,11,20,0.97)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0.6, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 5 * u,
          }}
        >
          <PressableScale
            accessibilityLabel={muted ? 'Unmute microphone' : 'Mute microphone'}
            onPress={() => {
              const next = !muted;
              setMuted(next);
              pushNotice(next ? 'Microphone muted' : 'Microphone live · demo', 'info');
            }}
            style={{
              width: L.chat.height - 9 * u,
              height: L.chat.height - 9 * u,
              borderRadius: (L.chat.height - 9 * u) / 2,
              borderWidth: 1,
              borderColor: muted ? 'rgba(242,131,124,0.6)' : 'rgba(231,190,122,0.32)',
              backgroundColor: muted ? 'rgba(242,131,124,0.14)' : 'rgba(255,255,255,0.055)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {muted ? (
              <IconMicOff size={Math.max(14, 16 * u)} color="#F7B2AA" />
            ) : (
              <IconMic size={Math.max(14, 16 * u)} color="#F8EBD2" />
            )}
          </PressableScale>

          <View style={{ flex: 1, marginLeft: 5 * u, marginRight: 4 * u }}>
            <TextInput
              value={msg}
              onChangeText={setMsg}
              onSubmitEditing={sendChat}
              onFocus={() => setEmojiOpen(false)}
              placeholder={lang === 'ar' ? 'أرسل رسالة...' : 'Send a message…'}
              placeholderTextColor="#A9ABB8"
              selectionColor="#E7BE7A"
              returnKeyType="send"
              blurOnSubmit={false}
              allowFontScaling={false}
              maxLength={120}
              style={[
                {
                  height: Math.max(28, L.chat.height - 8 * u),
                  paddingHorizontal: 10 * u,
                  paddingVertical: 0,
                  fontFamily: lang === 'ar' ? FF.medium : FF.regular,
                  fontSize: Math.max(12, 13.2 * u),
                  color: '#F4F1E9',
                  textAlign: chatTextDirection,
                },
                Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null,
              ]}
            />
          </View>

          {msg.trim().length > 0 ? (
            <PressableScale
              accessibilityLabel="Send message"
              onPress={sendChat}
              style={{
                width: L.chat.height - 11 * u,
                height: L.chat.height - 11 * u,
                borderRadius: 16,
                backgroundColor: '#E9C27A',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: 4 * u,
              }}
            >
              <IconSendLine size={Math.max(13, 15 * u)} color="#2A1C07" />
            </PressableScale>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open reactions"
              onPress={() => setEmojiOpen((v) => !v)}
              hitSlop={8}
              style={({ pressed }) => ({
                width: Math.max(28, 31 * u),
                height: Math.max(28, 31 * u),
                borderRadius: 16,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: emojiOpen ? 'rgba(231,190,122,0.16)' : 'transparent',
                opacity: pressed ? 0.75 : 1,
                marginRight: 3 * u,
              })}
            >
              <IconSmileLine size={Math.max(17, 20 * u)} color="#D8D3C8" />
            </Pressable>
          )}

          <PressableScale
            accessibilityLabel="Open gifts"
            onPress={() => {
              setEmojiOpen(false);
              setGiftOpen(true);
            }}
            style={{
              width: L.chat.height - 6 * u,
              height: L.chat.height - 6 * u,
              borderRadius: 14 * u,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: 'rgba(231,190,122,0.34)',
              backgroundColor: 'rgba(231,190,122,0.09)',
            }}
          >
            <Image
              source={JACKAROO_IMAGES.gift}
              resizeMode="contain"
              style={{ width: Math.max(20, 25 * u), height: Math.max(20, 25 * u) }}
            />
          </PressableScale>
        </View>
      </View>

      <View
        style={{
          position: 'absolute',
          left: L.hud.left,
          top: L.hud.top,
          width: L.hud.width,
          height: L.hud.height,
          borderRadius: L.hud.height * 0.34,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: 'rgba(231,190,122,0.28)',
          zIndex: 14,
          shadowColor: '#000000',
          shadowOpacity: 0.45,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 5 },
        }}
      >
        <LinearGradient
          colors={['rgba(28,30,48,0.92)', 'rgba(10,12,22,0.93)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 0.8, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <LinearGradient
          colors={['rgba(255,255,255,0.09)', 'rgba(255,255,255,0)']}
          style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '52%' }}
        />
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 7 * hudU,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              padding: 2 * hudU,
              borderRadius: 12 * hudU,
              backgroundColor: 'rgba(255,255,255,0.065)',
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.09)',
            }}
          >
            {(['ar', 'en'] as const).map((code) => {
              const active = lang === code;
              return (
                <Pressable
                  key={code}
                  accessibilityRole="button"
                  accessibilityLabel={code === 'ar' ? 'Switch to Arabic' : 'Switch to English'}
                  onPress={() => setLang(code)}
                  style={{
                    height: Math.max(22, 25 * hudU),
                    minWidth: Math.max(24, 27 * hudU),
                    paddingHorizontal: 5 * hudU,
                    borderRadius: 10 * hudU,
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    backgroundColor: active ? '#E5BD72' : 'transparent',
                  }}
                >
                  <Text
                    allowFontScaling={false}
                    style={{
                      fontFamily: code === 'ar' ? FF.bold : FF.extrabold,
                      fontSize: Math.max(8.5, 9.4 * hudU),
                      color: active ? '#2A1C07' : '#B9BDCB',
                    }}
                  >
                    {code === 'ar' ? 'عربي' : 'EN'}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {brandVisible ? (
            <View style={{ marginLeft: 8 * hudU }}>
              {lang === 'ar' ? (
                <>
                  <Text
                    allowFontScaling={false}
                    numberOfLines={1}
                    style={{
                      fontFamily: FF.bold,
                      fontSize: Math.max(10, 10.6 * hudU),
                      lineHeight: Math.max(13, 13.2 * hudU),
                      color: '#F4EDDF',
                    }}
                  >
                    مجلس الملوك
                  </Text>
                  <Text
                    allowFontScaling={false}
                    numberOfLines={1}
                    style={{
                      fontFamily: FF.semibold,
                      fontSize: Math.max(6.2, 6.5 * hudU),
                      lineHeight: Math.max(8, 8.2 * hudU),
                      letterSpacing: 0.75,
                      color: '#D8BE8B',
                    }}
                  >
                    ROYAL MAJLIS
                  </Text>
                </>
              ) : (
                <>
                  <Text
                    allowFontScaling={false}
                    numberOfLines={1}
                    style={{
                      fontFamily: FF.extrabold,
                      fontSize: Math.max(8.4, 9.2 * hudU),
                      lineHeight: Math.max(11, 11.2 * hudU),
                      letterSpacing: 0.45,
                      color: '#F4EDDF',
                    }}
                  >
                    ROYAL MAJLIS
                  </Text>
                  <Text
                    allowFontScaling={false}
                    numberOfLines={1}
                    style={{
                      fontFamily: FF.bold,
                      fontSize: Math.max(7, 8 * hudU),
                      lineHeight: Math.max(9, 10 * hudU),
                      color: '#D8BE8B',
                    }}
                  >
                    مجلس الملوك
                  </Text>
                </>
              )}
            </View>
          ) : null}

          <View style={{ flex: 1 }} />

          <PressableScale
            accessibilityLabel="Coin balance"
            onPress={() => pushNotice(`Balance · ${app.coins.toLocaleString('en-US')} coins (demo)`, 'info')}
            style={{ height: Math.max(24, 28 * hudU) }}
          >
            <View
              style={{
                height: Math.max(24, 28 * hudU),
                flexDirection: 'row',
                alignItems: 'center',
                paddingLeft: 4 * hudU,
                paddingRight: 8 * hudU,
                borderRadius: 14 * hudU,
                backgroundColor: 'rgba(255,255,255,0.065)',
                borderWidth: 1,
                borderColor: 'rgba(231,190,122,0.3)',
              }}
            >
              <Image
                source={icons.coin.source}
                resizeMode="contain"
                style={{ width: Math.max(15, 18 * hudU), height: Math.max(15, 18 * hudU) }}
              />
              <Text
                allowFontScaling={false}
                style={{
                  marginLeft: 4 * hudU,
                  fontFamily: FF.bold,
                  fontSize: Math.max(9.5, 10.6 * hudU),
                  color: '#F5F2EA',
                }}
              >
                {goldCompact}
              </Text>
            </View>
          </PressableScale>

          <View style={{ marginLeft: 9 * hudU, alignItems: 'center' }}>
            <Text
              allowFontScaling={false}
              style={{
                fontFamily: FF.extrabold,
                fontSize: Math.max(13, 15.4 * hudU),
                lineHeight: Math.max(16, 18.2 * hudU),
                color: '#F4CB76',
                textShadowColor: 'rgba(244,203,118,0.35)',
                textShadowRadius: 6,
                textShadowOffset: { width: 0, height: 1 },
              }}
            >
              جاكارو
            </Text>
            <Text
              allowFontScaling={false}
              style={{
                fontFamily: FF.bold,
                fontSize: Math.max(5.8, 6.2 * hudU),
                lineHeight: Math.max(7.5, 8 * hudU),
                letterSpacing: 0.95,
                color: '#E7BE7A',
                marginTop: -1,
              }}
            >
              JACKAROO
            </Text>
          </View>

          <PressableScale
            accessibilityLabel="Open table menu"
            onPress={() => setMenuOpen(true)}
            hitSlop={8}
            style={{
              width: Math.max(25, 28 * hudU),
              height: Math.max(25, 28 * hudU),
              marginLeft: 6 * hudU,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <IconGear size={Math.max(15, 17.5 * hudU)} color="#EFD6A3" />
          </PressableScale>

          <PressableScale
            accessibilityLabel="Exit table"
            onPress={leaveTable}
            hitSlop={8}
            style={{
              width: Math.max(25, 28 * hudU),
              height: Math.max(25, 28 * hudU),
              marginLeft: 5 * hudU,
              borderRadius: 9,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: 'rgba(242,131,124,0.38)',
              backgroundColor: 'rgba(242,131,124,0.1)',
            }}
          >
            <IconExit size={Math.max(14, 16 * hudU)} color="#F6B5AE" />
          </PressableScale>
        </View>
      </View>

      {notice ? (
        <NoticePill key={notice.id} text={notice.text} top={L.stage.top + 8 * u} tone={notice.tone} />
      ) : null}

      {showHint && game.hint && game.uiPhase !== 'dealing' ? (
        <HintDock
          hint={game.hint}
          u={u}
          bottom={Math.max(8, H - (L.hand.top - (L.mode === 'compact' ? 14 : 27 * u)))}
          maxW={Math.min(W - 16, 470)}
          showCancel={game.selection.card !== null}
          onChip={game.onChipPress}
          onCancel={game.cancelSelection}
        />
      ) : null}

      {cine && cine.kind === 'glory' ? (
        <CapturedPanel key={cine.id} captor={cine.captor} victim={cine.victim} message={cine.message} />
      ) : null}
      {cine && cine.kind === 'grief' ? (
        <SentHomePanel key={cine.id} player={cine.player} message={cine.message} />
      ) : null}

      {game.uiPhase === 'dealing' ? <MatchIntro /> : null}

      {game.uiPhase === 'gameover' && game.winner ? (
        <GameOverOverlay
          win={game.winner === 'gold'}
          W={W}
          u={u}
          dealNumber={game.dealNumber}
          turnCount={game.turnCount}
          capturesGold={game.stats.capturesGold}
          safeGold={safeGold}
          safeRed={safeRed}
          onAgain={startNewGame}
          onLeave={leaveTable}
        />
      ) : null}

      <TableMenuSheet
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        session={session}
        sound={soundOn}
        onToggleSound={toggleSound}
        music={musicOn}
        onToggleMusic={() => setMusicOn((v) => !v)}
        haptics={hapticsOn}
        onToggleHaptics={() => setHapticsOn((v) => !v)}
        onRestart={startNewGame}
        onHelp={() => {
          setMenuOpen(false);
          setHelpOpen(true);
        }}
        onLeave={leaveTable}
      />
      <HelpSheet visible={helpOpen} onClose={() => setHelpOpen(false)} />
      {giftOpen ? (
        <GiftSheet visible onClose={() => setGiftOpen(false)} onSend={sendGift} />
      ) : null}
    </View>
  );
}
