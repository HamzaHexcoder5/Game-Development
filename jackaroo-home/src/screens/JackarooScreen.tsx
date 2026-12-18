import { useState, type ReactNode } from 'react';
import {
  Animated,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CARD_IMAGES, JACKAROO_IMAGES } from '../assets/jackaroo';
import { IconBack, IconChevronRight, IconClock } from '../components/Icons';
import { PressableScale } from '../components/PressableScale';
import { Reveal } from '../components/ui';
import { useHomeTheme } from '../hooks/useHomeTheme';
import { TABLE_RULES, type JackarooSession } from '../jackaroo/data';
import {
  IconBolt,
  IconBook,
  IconCheckCircle,
  IconGrid,
  IconPlayCircle,
  IconPlus,
  IconXCircle,
} from '../jackaroo/GameIcons';
import { HelpSheet } from '../jackaroo/GameSheets';
import {
  BrowseRoomsSheet,
  CreateRoomSheet,
  QuickMatchSheet,
} from '../jackaroo/LobbySheets';
import { useApp } from '../state/AppState';
import { FF } from '../theme/fonts';

type SheetKind = 'quick' | 'create' | 'browse' | 'help' | null;

const DEMO_SESSION: JackarooSession = {
  room: 'Demo Match',
  stake: 'Practice · No stakes',
  code: 'DEMO',
  mode: 'demo',
};

const HOW_CARDS = [
  {
    rank: 'A',
    card: 'AH',
    name: 'Ace',
    title: 'Bring a marble out',
    line: 'Or move 1 / 11 spaces',
    tags: ['OUT', '+1', '+11'],
  },
  {
    rank: 'K',
    card: 'KH',
    name: 'King',
    title: 'Bring a marble out',
    line: 'Or move 13 spaces',
    tags: ['OUT', '+13'],
  },
  {
    rank: 'Q',
    card: 'QH',
    name: 'Queen',
    title: 'Move 12 spaces',
    line: 'Fly around the royal track',
    tags: ['+12'],
  },
  {
    rank: 'J',
    card: 'JH',
    name: 'Jack',
    title: 'Swap marbles',
    line: "Swap one of yours with an opponent's",
    tags: ['SWAP'],
  },
  {
    rank: '10',
    card: '10H',
    name: 'Ten',
    title: 'Move 10 spaces',
    line: 'Or force the next player to discard (when enabled)',
    tags: ['+10', 'DISCARD'],
  },
  {
    rank: '7',
    card: '7H',
    name: 'Seven',
    title: 'Move 7 spaces',
    line: 'Or split the 7 between two marbles',
    tags: ['+7', 'SPLIT'],
  },
  {
    rank: '5',
    card: '5H',
    name: 'Five',
    title: 'Move any marble 5',
    line: "Even an opponent's — any marble on the track",
    tags: ['ANY', '+5'],
  },
  {
    rank: '4',
    card: '4H',
    name: 'Four',
    title: 'Move 4 spaces back',
    line: 'The only card that moves backwards',
    tags: ['-4'],
  },
  {
    rank: '2–9',
    card: '9H',
    name: '2 – 9',
    title: 'Move that many spaces',
    line: '2, 3, 6, 8 and 9 move their number',
    tags: ['+N'],
  },
];

const TABLE_HIGHLIGHTS = [TABLE_RULES[0], TABLE_RULES[1], TABLE_RULES[6], TABLE_RULES[7], TABLE_RULES[4]];

type ActionTone = 'gold' | 'cyan' | 'navy';

const ACTION_STYLES: Record<
  ActionTone,
  { bg: readonly [string, string, ...string[]]; border: string; text: string; iconBg: string; iconBorder: string }
> = {
  gold: {
    bg: ['#F2D492', '#DDAE5F', '#B5823A'],
    border: 'rgba(255,241,206,0.5)',
    text: '#241706',
    iconBg: 'rgba(36,23,5,0.15)',
    iconBorder: 'rgba(36,23,5,0.24)',
  },
  cyan: {
    bg: ['#17505D', '#0D303B'],
    border: 'rgba(118,221,233,0.38)',
    text: '#EFFBFC',
    iconBg: 'rgba(118,221,233,0.14)',
    iconBorder: 'rgba(118,221,233,0.3)',
  },
  navy: {
    bg: ['#212846', '#101426'],
    border: 'rgba(231,190,122,0.24)',
    text: '#F0F1F6',
    iconBg: 'rgba(231,190,122,0.11)',
    iconBorder: 'rgba(231,190,122,0.26)',
  },
};

function ActionButton({
  width,
  height,
  label,
  icon,
  tone,
  onPress,
  trailing,
  compact,
}: {
  width: number;
  height: number;
  label: string;
  icon: ReactNode;
  tone: ActionTone;
  onPress: () => void;
  trailing?: boolean;
  compact: boolean;
}) {
  const c = ACTION_STYLES[tone];
  const gold = tone === 'gold';
  const box = compact ? 28 : 34;
  return (
    <PressableScale
      fill
      accessibilityLabel={label}
      onPress={onPress}
      style={{
        width,
        height,
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: gold ? '#D9A64A' : '#000000',
        shadowOpacity: gold ? 0.32 : 0.26,
        shadowRadius: gold ? 10 : 7,
        shadowOffset: { width: 0, height: gold ? 5 : 4 },
        elevation: gold ? 6 : 3,
      }}
    >
      <View
        style={{
          flex: 1,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: c.border,
          overflow: 'hidden',
        }}
      >
        <LinearGradient
          colors={c.bg}
          start={{ x: 0.05, y: 0 }}
          end={{ x: 0.95, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <LinearGradient
          colors={
            gold
              ? ['rgba(255,255,255,0.42)', 'rgba(255,255,255,0)']
              : ['rgba(255,255,255,0.13)', 'rgba(255,255,255,0)']
          }
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 0.75 }}
          style={StyleSheet.absoluteFill}
        />
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: compact ? 6 : 10,
          }}
        >
          <View
            style={{
              width: box,
              height: box,
              borderRadius: box * 0.34,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: c.iconBg,
              borderWidth: 1,
              borderColor: c.iconBorder,
            }}
          >
            {icon}
          </View>
          <Text
            allowFontScaling={false}
            numberOfLines={1}
            style={{
              flex: 1,
              marginLeft: compact ? 6 : 9,
              fontFamily: FF.bold,
              fontSize: compact ? 11.9 : 13.8,
              color: c.text,
              letterSpacing: 0.1,
            }}
          >
            {label}
          </Text>
          {trailing && !compact ? (
            <View
              style={{
                width: 20,
                height: 20,
                borderRadius: 10,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'rgba(43,28,7,0.13)',
              }}
            >
              <IconChevronRight size={12} color="#2A1C07" />
            </View>
          ) : null}
        </View>
      </View>
    </PressableScale>
  );
}

function HowToPlaySection({
  contentW,
  wide,
  compact,
  onOpenRules,
}: {
  contentW: number;
  wide: boolean;
  compact: boolean;
  onOpenRules: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [anim] = useState(() => new Animated.Value(1));
  const item = HOW_CARDS[idx];

  const select = (next: number) => {
    anim.stopAnimation();
    anim.setValue(0);
    setIdx(next);
    Animated.spring(anim, {
      toValue: 1,
      friction: 8,
      tension: 120,
      useNativeDriver: false,
    }).start();
  };

  const pad = wide ? 16 : 10;
  const innerW = contentW - pad * 2;
  const chipGap = wide ? 8 : 4;
  const chipW = (innerW - chipGap * (HOW_CARDS.length - 1)) / HOW_CARDS.length;
  const chipH = wide ? 38 : compact ? 32 : 34;
  const cardW = wide ? 104 : compact ? 62 : 72;
  const cardH = Math.round(cardW * 1.4286);
  const bodyOpacity = anim.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 0.55, 1] });
  const bodyX = anim.interpolate({ inputRange: [0, 1], outputRange: [12, 0] });
  const bodyY = anim.interpolate({ inputRange: [0, 1], outputRange: [7, 0] });

  return (
    <View
      style={{
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(231,190,122,0.24)',
        backgroundColor: '#0D1120',
        overflow: 'hidden',
        padding: pad,
        shadowColor: '#000000',
        shadowOpacity: 0.34,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
      }}
    >
      <LinearGradient
        colors={['rgba(231,190,122,0.08)', 'rgba(231,190,122,0)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.7, y: 0.75 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={['rgba(34,41,72,0.5)', 'rgba(11,14,26,0)']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.8 }}
        style={StyleSheet.absoluteFill}
      />

      {wide ? (
        <Text
          allowFontScaling={false}
          pointerEvents="none"
          style={{
            position: 'absolute',
            right: 26,
            top: 46,
            fontFamily: FF.cinzel,
            fontSize: 150,
            lineHeight: 170,
            color: 'rgba(231,190,122,0.05)',
            letterSpacing: -2,
          }}
        >
          {item.rank}
        </Text>
      ) : null}

      <View style={{ flexDirection: 'row', gap: chipGap, zIndex: 2 }}>
        {HOW_CARDS.map((call, i) => {
          const active = i === idx;
          const radius = wide ? 11 : 9;
          return (
            <PressableScale
              fill
              key={call.rank}
              accessibilityLabel={`Show ${call.name} rule`}
              onPress={() => select(i)}
              style={{ width: chipW, height: chipH, borderRadius: radius }}
            >
              <View
                style={{
                  flex: 1,
                  borderRadius: radius,
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  borderWidth: 1,
                  borderColor: active ? 'rgba(255,238,198,0.8)' : 'rgba(255,255,255,0.065)',
                  backgroundColor: active ? undefined : 'rgba(255,255,255,0.032)',
                  shadowColor: active ? '#E7BE7A' : '#000000',
                  shadowOpacity: active ? 0.4 : 0,
                  shadowRadius: 7,
                  shadowOffset: { width: 0, height: 3 },
                }}
              >
                {active ? (
                  <LinearGradient
                    colors={['#F4D696', '#DCA95A', '#B27E38']}
                    start={{ x: 0.1, y: 0 }}
                    end={{ x: 0.9, y: 1 }}
                    style={StyleSheet.absoluteFill}
                  />
                ) : null}
                <Text
                  allowFontScaling={false}
                  style={{
                    fontFamily: FF.cinzel,
                    fontSize:
                      call.rank.length >= 3
                        ? wide
                          ? 12.5
                          : compact
                            ? 9.2
                            : 10.2
                        : call.rank.length === 2
                          ? wide
                            ? 14
                            : compact
                              ? 10.4
                              : 11.6
                          : wide
                            ? 16.5
                            : compact
                              ? 12
                              : 13.4,
                    color: active ? '#231605' : '#BFC6D7',
                  }}
                >
                  {call.rank}
                </Text>
              </View>
            </PressableScale>
          );
        })}
      </View>

      <Animated.View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          marginTop: wide ? 16 : 12,
          marginBottom: wide ? 14 : 11,
          opacity: bodyOpacity,
          transform: [{ translateX: bodyX }, { translateY: bodyY }],
          zIndex: 2,
        }}
      >
        <PressableScale
          accessibilityLabel="Next card call"
          onPress={() => select((idx + 1) % HOW_CARDS.length)}
          style={{
            width: cardW,
            height: cardH,
            transform: [{ rotate: '-5deg' }],
            shadowColor: '#000000',
            shadowOpacity: 0.5,
            shadowRadius: 10,
            shadowOffset: { width: 0, height: 6 },
          }}
        >
          <Image
            source={CARD_IMAGES[item.card]}
            resizeMode="contain"
            style={[
              { width: cardW, height: cardH },
              Platform.OS === 'web'
                ? ({ filter: 'drop-shadow(0px 6px 6px rgba(0,0,0,0.45))' } as object)
                : null,
            ]}
          />
        </PressableScale>

        <View style={{ flex: 1, marginLeft: wide ? 20 : compact ? 9 : 12 }}>
          <Text
            allowFontScaling={false}
            style={{
              fontFamily: FF.bold,
              fontSize: wide ? 10 : 8.8,
              letterSpacing: 1.25,
              color: '#D9B577',
            }}
          >
            {item.name.toUpperCase()} · CARD CALL
          </Text>
          <Text
            allowFontScaling={false}
            style={{
              fontFamily: FF.extrabold,
              fontSize: wide ? 21 : compact ? 15.5 : 17,
              lineHeight: wide ? 27 : compact ? 20 : 22,
              color: '#FFF7E7',
              letterSpacing: 0.1,
              marginTop: 3,
            }}
          >
            {item.title}
          </Text>
          <Text
            allowFontScaling={false}
            style={{
              fontFamily: FF.regular,
              fontSize: wide ? 13.2 : compact ? 11 : 11.8,
              lineHeight: wide ? 19 : compact ? 15.4 : 16.6,
              color: '#B9C0D2',
              marginTop: 3,
            }}
          >
            {item.line}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: wide ? 10 : 8 }}>
            {item.tags.map((tag) => (
              <View
                key={tag}
                style={{
                  height: 22,
                  paddingHorizontal: 8,
                  borderRadius: 8,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: 'rgba(231,190,122,0.085)',
                  borderWidth: 1,
                  borderColor: 'rgba(231,190,122,0.24)',
                }}
              >
                <Text
                  allowFontScaling={false}
                  style={{
                    fontFamily: FF.bold,
                    fontSize: compact ? 9 : 9.6,
                    letterSpacing: 0.55,
                    color: '#F3D9A4',
                  }}
                >
                  {tag}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </Animated.View>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          borderTopWidth: 1,
          borderTopColor: 'rgba(255,255,255,0.07)',
          paddingTop: 10,
          zIndex: 2,
        }}
      >
        <Text
          allowFontScaling={false}
          style={{
            flex: 1,
            marginRight: 8,
            fontFamily: FF.medium,
            fontSize: wide ? 11 : compact ? 9.6 : 10.4,
            color: '#858CA1',
          }}
        >
          Tap a rank or the card to preview
        </Text>
        <PressableScale
          fill
          accessibilityLabel="Open full rules"
          onPress={onOpenRules}
          style={{
            height: 32,
            paddingLeft: 10,
            paddingRight: 6,
            borderRadius: 11,
            borderWidth: 1,
            borderColor: 'rgba(231,190,122,0.24)',
            backgroundColor: 'rgba(231,190,122,0.075)',
          }}
        >
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
            <IconBook size={14} color="#E7BE7A" />
            <Text
              allowFontScaling={false}
              style={{
                marginLeft: 6,
                marginRight: 2,
                fontFamily: FF.semibold,
                fontSize: 11.4,
                color: '#F0DDB4',
              }}
            >
              Full rules
            </Text>
            <IconChevronRight size={13} color="#E7BE7A" />
          </View>
        </PressableScale>
      </View>
    </View>
  );
}

export function JackarooScreen() {
  const th = useHomeTheme();
  const t = th.t;
  const app = useApp();
  const [sheet, setSheet] = useState<SheetKind>(null);

  const contentW = Math.min(th.contentW, 940);
  const contentPad = th.pad + (th.contentW - contentW) / 2;
  const compact = contentW < 330;
  const wide = contentW >= 720;
  const isTablet = !wide && contentW >= 560;
  const ts = Math.min(t, 1.14);

  const joinTable = (session: JackarooSession) => {
    setSheet(null);
    app.startJackaroo(session);
  };

  const heroH = wide ? 238 : isTablet ? 236 : compact ? 186 : 204;
  const boardSize = wide
    ? 244
    : Math.round(Math.min(heroH * 0.95, contentW * (isTablet ? 0.42 : 0.48)));
  const leftW = wide ? 520 : contentW - boardSize - 24;
  const titleSize = wide ? 44 : isTablet ? 38 : Math.max(23, Math.min(33, leftW * 0.185));
  const taglineSize = wide ? 13.5 : isTablet ? 13 : compact ? 10.6 : 11.6;

  const actionGap = wide ? 9 : 8;
  const actionCols = wide ? 4 : 2;
  const actionW = (contentW - actionGap * (actionCols - 1)) / actionCols;
  const actionH = wide ? 62 : compact ? 58 : 64;

  const actions: {
    key: string;
    label: string;
    tone: ActionTone;
    icon: ReactNode;
    onPress: () => void;
    trailing?: boolean;
  }[] = [
    {
      key: 'quick',
      label: 'Quick Match',
      tone: 'gold',
      icon: <IconBolt size={compact ? 16 : 18} color="#2A1C07" />,
      onPress: () => setSheet('quick'),
      trailing: true,
    },
    {
      key: 'create',
      label: 'Create Room',
      tone: 'navy',
      icon: <IconPlus size={compact ? 16 : 18} color="#F3D79F" />,
      onPress: () => setSheet('create'),
    },
    {
      key: 'browse',
      label: 'Browse Rooms',
      tone: 'navy',
      icon: <IconGrid size={compact ? 15 : 17} color="#F3D79F" />,
      onPress: () => setSheet('browse'),
    },
    {
      key: 'demo',
      label: 'Demo Match',
      tone: 'cyan',
      icon: <IconPlayCircle size={compact ? 16 : 18} color="#8FEAF2" />,
      onPress: () => joinTable(DEMO_SESSION),
    },
  ];

  const webDrop =
    Platform.OS === 'web'
      ? ({ filter: 'drop-shadow(0px 14px 12px rgba(0,0,0,0.5))' } as object)
      : null;
  const webBlur = Platform.OS === 'web' ? ({ filter: 'blur(11px)' } as object) : null;

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        style={StyleSheet.absoluteFill}
        contentContainerStyle={{
          paddingTop: 10 * t,
          paddingBottom: th.nav.Hn + th.bottomInset + 22 * t,
          paddingHorizontal: contentPad,
        }}
        showsVerticalScrollIndicator={false}
        bounces={false}
        overScrollMode="never"
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 9 * t,
          }}
        >
          <PressableScale
            accessibilityLabel="Back"
            onPress={app.canGoBack ? app.goBack : () => app.switchTab('home')}
            hitSlop={8}
            style={{
              width: 38,
              height: 38,
              borderRadius: 19,
              borderWidth: 1,
              borderColor: 'rgba(231,190,122,0.22)',
              backgroundColor: 'rgba(255,255,255,0.04)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <IconBack size={19} />
          </PressableScale>
          <Text
            allowFontScaling={false}
            style={{
              flex: 1,
              marginLeft: 10,
              fontFamily: FF.bold,
              fontSize: 22,
              color: '#F3F4F8',
              letterSpacing: 0.1,
            }}
          >
            Games
          </Text>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              height: 28,
              paddingHorizontal: 11,
              borderRadius: 14,
              backgroundColor: 'rgba(9,46,33,0.82)',
              borderWidth: 1,
              borderColor: 'rgba(73,214,155,0.4)',
            }}
          >
            <View
              style={{
                width: 6.5,
                height: 6.5,
                borderRadius: 4,
                backgroundColor: '#49D69B',
                marginRight: 6,
              }}
            />
            <Text style={{ fontFamily: FF.bold, fontSize: 11.5, color: '#8FEBC6' }}>Live</Text>
          </View>
        </View>

        <Reveal delay={10}>
          <View
            style={{
              height: heroH,
              borderRadius: 22,
              overflow: 'hidden',
              borderWidth: 1,
              borderColor: 'rgba(231,190,122,0.3)',
              backgroundColor: '#0C1020',
              shadowColor: '#000000',
              shadowOpacity: 0.42,
              shadowRadius: 14,
              shadowOffset: { width: 0, height: 7 },
              elevation: 6,
            }}
          >
            <Image
              source={JACKAROO_IMAGES.courtBg}
              resizeMode="cover"
              style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }}
            />
            <LinearGradient
              colors={['rgba(7,9,17,0.87)', 'rgba(7,9,17,0.55)', 'rgba(7,9,17,0.02)']}
              locations={[0, 0.45, 1]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 0.7, y: 0.5 }}
              style={StyleSheet.absoluteFill}
            />
            <LinearGradient
              colors={['rgba(7,9,17,0)', 'rgba(7,9,17,0.58)']}
              locations={[0.42, 1]}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <LinearGradient
              colors={['rgba(255,236,196,0.14)', 'rgba(255,236,196,0)']}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
              style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 44 }}
            />

            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                right: wide || isTablet ? 8 : compact ? -10 : -12,
                bottom: wide || isTablet ? -10 : -14,
                width: boardSize,
                height: boardSize,
                zIndex: 2,
                transform: [{ rotate: '-9deg' }],
              }}
            >
              <View
                style={[
                  {
                    position: 'absolute',
                    left: boardSize * 0.08,
                    right: boardSize * 0.05,
                    bottom: -boardSize * 0.03,
                    height: boardSize * 0.16,
                    borderRadius: boardSize,
                    backgroundColor: 'rgba(0,0,0,0.58)',
                  },
                  webBlur,
                ]}
              />
              <Image
                source={JACKAROO_IMAGES.board}
                resizeMode="contain"
                style={[{ width: boardSize, height: boardSize }, webDrop]}
              />
            </View>

            <View
              style={{
                position: 'absolute',
                left: 15,
                bottom: wide ? 18 : 13,
                maxWidth: wide ? 520 : leftW + 6,
                zIndex: 4,
              }}
            >
              <View
                style={{
                  width: 24,
                  height: 2,
                  borderRadius: 1,
                  backgroundColor: '#E7BE7A',
                  marginBottom: 7,
                }}
              />
              <Text
                allowFontScaling={false}
                style={{
                  fontFamily: FF.bold,
                  fontSize: wide ? 9.6 : isTablet ? 9.4 : 8.6,
                  letterSpacing: 1.4,
                  color: '#E7BE7A',
                }}
              >
                ROYAL TABLE
              </Text>
              <Text
                allowFontScaling={false}
                numberOfLines={1}
                style={{
                  fontFamily: FF.cinzel,
                  fontSize: titleSize,
                  lineHeight: Math.round(titleSize * 1.2),
                  color: '#FFF8E9',
                  letterSpacing: 0.3,
                  marginTop: 1,
                  textShadowColor: 'rgba(0,0,0,0.55)',
                  textShadowRadius: 8,
                  textShadowOffset: { width: 0, height: 2 },
                }}
              >
                Jackaroo
              </Text>
              <Text
                allowFontScaling={false}
                style={{
                  fontFamily: FF.medium,
                  fontSize: taglineSize,
                  lineHeight: Math.round(taglineSize * 1.38),
                  color: '#E6E2D8',
                  marginTop: 3,
                }}
              >
                The royal team marble race.
              </Text>
              {compact ? (
                <View style={{ marginTop: 7 }}>
                  <Text
                    allowFontScaling={false}
                    style={{
                      fontFamily: FF.semibold,
                      fontSize: 9.2,
                      color: '#DCCFB6',
                      letterSpacing: 0.2,
                    }}
                  >
                    4 Players · Teams
                  </Text>
                  <Text
                    allowFontScaling={false}
                    style={{
                      fontFamily: FF.semibold,
                      fontSize: 9.2,
                      color: '#DCCFB6',
                      letterSpacing: 0.2,
                      marginTop: 1,
                    }}
                  >
                    AGK Classic
                  </Text>
                </View>
              ) : (
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginTop: wide ? 9 : 7,
                  }}
                >
                  {['4 Players', 'Teams', 'AGK Classic'].map((label, i) => (
                    <View key={label} style={{ flexDirection: 'row', alignItems: 'center' }}>
                      {i > 0 ? (
                        <View
                          style={{
                            width: 3,
                            height: 3,
                            borderRadius: 2,
                            backgroundColor: '#C9A260',
                            marginHorizontal: 6,
                          }}
                        />
                      ) : null}
                      <Text
                        allowFontScaling={false}
                        style={{
                          fontFamily: FF.semibold,
                          fontSize: wide ? 10.8 : isTablet ? 10.6 : 9.8,
                          color: '#DCCFB6',
                          letterSpacing: 0.2,
                        }}
                      >
                        {label}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </View>
        </Reveal>

        <Reveal delay={55}>
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap: actionGap,
              marginTop: 10 * t,
            }}
          >
            {actions.map((a) => (
              <ActionButton
                key={a.key}
                width={actionW}
                height={actionH}
                label={a.label}
                icon={a.icon}
                tone={a.tone}
                onPress={a.onPress}
                trailing={a.trailing}
                compact={compact}
              />
            ))}
          </View>
        </Reveal>

        <Reveal delay={105}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: 17 * t,
              marginBottom: 8,
            }}
          >
            <Text
              allowFontScaling={false}
              style={{
                fontFamily: FF.bold,
                fontSize: 17 * ts,
                color: '#F3F4F8',
                letterSpacing: 0.1,
              }}
            >
              How to play
            </Text>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                height: 26,
                paddingHorizontal: 9,
                borderRadius: 9,
                borderWidth: 1,
                borderColor: 'rgba(231,190,122,0.18)',
                backgroundColor: 'rgba(231,190,122,0.055)',
              }}
            >
              <IconClock size={12} color="#E7BE7A" />
              <Text
                allowFontScaling={false}
                style={{
                  marginLeft: 5,
                  fontFamily: FF.bold,
                  fontSize: 9.8,
                  color: '#E9CB93',
                  letterSpacing: 0.2,
                }}
              >
                30s / turn
              </Text>
            </View>
          </View>

          <HowToPlaySection
            contentW={contentW}
            wide={wide}
            compact={compact}
            onOpenRules={() => setSheet('help')}
          />
        </Reveal>

        <Reveal delay={150}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: 17 * t,
              marginBottom: 8,
            }}
          >
            <Text
              allowFontScaling={false}
              style={{
                fontFamily: FF.bold,
                fontSize: 17 * ts,
                color: '#F3F4F8',
                letterSpacing: 0.1,
              }}
            >
              Table rules
            </Text>
            <Text
              allowFontScaling={false}
              style={{
                fontFamily: FF.semibold,
                fontSize: 10.2,
                letterSpacing: 0.5,
                color: '#9D9078',
              }}
            >
              AGK Classic
            </Text>
          </View>

          <View
            style={{
              borderRadius: 18,
              borderWidth: 1,
              borderColor: 'rgba(231,190,122,0.2)',
              backgroundColor: '#151929',
              overflow: 'hidden',
              paddingHorizontal: wide ? 16 : 12,
              paddingVertical: 4,
            }}
          >
            <LinearGradient
              colors={['rgba(231,190,122,0.08)', 'rgba(231,190,122,0)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 0.7, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            {TABLE_HIGHLIGHTS.map((rule, i) => (
              <View
                key={rule.text}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  minHeight: wide ? 40 : 38,
                  paddingVertical: 7,
                  borderBottomWidth: i === TABLE_HIGHLIGHTS.length - 1 ? 0 : 1,
                  borderBottomColor: 'rgba(255,255,255,0.06)',
                }}
              >
                {rule.ok ? (
                  <IconCheckCircle size={15.5} color="#57D9A4" />
                ) : (
                  <IconXCircle size={15.5} color="#F2837C" />
                )}
                <Text
                  allowFontScaling={false}
                  style={{
                    flex: 1,
                    marginLeft: 9,
                    fontFamily: FF.medium,
                    fontSize: wide ? 12.6 : compact ? 11.2 : 11.8,
                    lineHeight: wide ? 17 : compact ? 15.4 : 16.2,
                    color: '#D9DDE8',
                  }}
                >
                  {rule.text}
                </Text>
              </View>
            ))}
          </View>
        </Reveal>
      </ScrollView>

      {sheet === 'quick' ? (
        <QuickMatchSheet visible onClose={() => setSheet(null)} onJoin={joinTable} />
      ) : null}
      {sheet === 'create' ? (
        <CreateRoomSheet visible onClose={() => setSheet(null)} onJoin={joinTable} />
      ) : null}
      {sheet === 'browse' ? (
        <BrowseRoomsSheet
          visible
          onClose={() => setSheet(null)}
          onJoin={joinTable}
          onCreate={() => setSheet('create')}
        />
      ) : null}
      {sheet === 'help' ? <HelpSheet visible onClose={() => setSheet(null)} /> : null}
    </View>
  );
}
