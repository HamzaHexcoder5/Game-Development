import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { icons, images } from '../assets/images';
import type { Theme } from '../hooks/useHomeTheme';
import { useApp } from '../state/AppState';
import { colors } from '../theme/tokens';
import { FF } from '../theme/fonts';
import { playCoinReward, playDiamond } from '../utils/sfx';
import { setCoinTarget } from '../utils/coinTarget';
import { COIN_LAND_MS } from './CoinFly';
import { StarGlyph, VerifiedBadge } from './Glyphs';
import { PressableScale } from './PressableScale';

function Pill({
  th,
  kind,
  amount,
  label,
  onPress,
}: {
  th: Theme;
  kind: 'coins' | 'diamonds';
  amount: number;
  label: string;
  onPress?: () => void;
}) {
  const tb = th.topbar;
  const app = useApp();
  const pulse = app.reward && app.reward.kind === kind ? app.reward : null;

  const [shown, setShown] = useState(amount);
  const [countAv] = useState(() => new Animated.Value(amount));
  const prev = useRef(amount);
  const [fx] = useState(() => new Animated.Value(0));
  const seenNonce = useRef(pulse?.nonce ?? 0);
  const delayRef = useRef(0);
  const boxRef = useRef<ComponentRef<typeof View>>(null);

  useEffect(() => {
    if (!pulse || pulse.nonce === seenNonce.current) return;
    seenNonce.current = pulse.nonce;
    const wait = pulse.origin ? COIN_LAND_MS : 0;
    delayRef.current = wait;
    const run = () => {
      fx.setValue(0);
      if (kind === 'coins') playCoinReward();
      else playDiamond();
      Animated.sequence([
        Animated.spring(fx, {
          toValue: 1,
          useNativeDriver: false,
          friction: 6,
          tension: 140,
        }),
        Animated.delay(650),
        Animated.timing(fx, {
          toValue: 2,
          duration: 320,
          easing: Easing.in(Easing.quad),
          useNativeDriver: false,
        }),
      ]).start();
    };
    if (wait > 0) {
      const timer = setTimeout(run, wait);
      return () => clearTimeout(timer);
    }
    run();
  }, [pulse, fx, kind]);

  useEffect(() => {
    if (prev.current === amount) return;
    const from = prev.current;
    prev.current = amount;
    const wait = delayRef.current;
    delayRef.current = 0;
    let active = true;
    let listenerId: string | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const start = () => {
      countAv.setValue(from);
      listenerId = countAv.addListener(({ value }) => {
        if (active) setShown(Math.round(value));
      });
      Animated.timing(countAv, {
        toValue: amount,
        duration: 820,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start(() => {
        active = false;
        if (listenerId) countAv.removeListener(listenerId);
        setShown(amount);
      });
    };
    if (wait > 0) {
      timer = setTimeout(start, wait);
    } else {
      start();
    }
    return () => {
      active = false;
      if (timer) clearTimeout(timer);
      if (listenerId) countAv.removeListener(listenerId);
    };
  }, [amount, countAv]);

  const icon = kind === 'coins' ? icons.coin : icons.diamond;
  const iconH = kind === 'coins' ? tb.coinH : tb.diamondH;
  const borderColor =
    kind === 'coins' ? 'rgba(231,190,122,0.34)' : 'rgba(231,190,122,0.24)';

  return (
    <PressableScale accessibilityLabel={label} onPress={onPress} style={{ height: tb.pillH }}>
      <Animated.View
        style={{
          height: tb.pillH,
          transform: [
            {
              scale: fx.interpolate({
                inputRange: [0, 1, 2],
                outputRange: [1, 1.06, 1],
              }),
            },
          ],
        }}
      >
        <View
          ref={boxRef}
          onLayout={() => {
            if (kind !== 'coins') return;
            const node = boxRef.current as unknown as {
              measureInWindow?: (
                cb: (x: number, y: number, w: number, h: number) => void,
              ) => void;
              getBoundingClientRect?: () => {
                left: number;
                top: number;
                width: number;
                height: number;
              };
            } | null;
            if (!node) return;
            if (typeof node.measureInWindow === 'function') {
              node.measureInWindow((x, y, w, h) => {
                if (w > 0 && h > 0) setCoinTarget(x + w / 2, y + h / 2);
              });
            } else if (typeof node.getBoundingClientRect === 'function') {
              const r = node.getBoundingClientRect();
              if (r.width > 0) setCoinTarget(r.left + r.width / 2, r.top + r.height / 2);
            }
          }}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            height: tb.pillH,
            borderRadius: tb.pillRadius,
            borderWidth: 1,
            borderColor,
            paddingLeft: tb.pillPadH,
            paddingRight: tb.pillPadH * 0.7,
            overflow: 'hidden',
          }}
        >
          <LinearGradient
            colors={['rgba(46, 50, 74, 0.94)', 'rgba(21, 23, 35, 0.96)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <Image
            source={icon.source}
            resizeMode="contain"
            style={{ height: iconH, width: iconH * icon.aspect }}
          />
          <Text
            allowFontScaling={false}
            numberOfLines={1}
            style={{
              marginLeft: tb.pillInnerGap,
              marginRight: tb.pillInnerGap,
              fontFamily: FF.bold,
              fontSize: tb.amountSize,
              lineHeight: tb.amountSize * 1.25,
              letterSpacing: -0.2,
              color: colors.ivory,
              includeFontPadding: false,
            }}
          >
            {shown.toLocaleString('en-US')}
          </Text>
          <Image
            source={icons.plus.source}
            resizeMode="contain"
            style={{ height: tb.plusSize, width: tb.plusSize }}
          />
        </View>
      </Animated.View>
    </PressableScale>
  );
}

export function TopBar({
  th,
  coins = 245750,
  diamonds = 1250,
  unread = 0,
  onPressBell,
  onPressGear,
  onPressProfile,
  onPressPlus,
}: {
  th: Theme;
  coins?: number;
  diamonds?: number;
  unread?: number;
  onPressBell?: () => void;
  onPressGear?: () => void;
  onPressProfile?: () => void;
  onPressPlus?: () => void;
}) {
  const tb = th.topbar;
  const bellW = tb.bellH * icons.bell.aspect;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <PressableScale
        accessibilityLabel="Profile"
        onPress={onPressProfile}
        hitSlop={6}
        style={{ flexDirection: 'row', alignItems: 'center', flexShrink: 1 }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingLeft: 3,
            paddingRight: 10,
            paddingVertical: 2.5,
            borderRadius: 999,
            borderWidth: 1,
            borderColor: 'rgba(231,190,122,0.22)',
            overflow: 'hidden',
            flexShrink: 1,
          }}
        >
          <LinearGradient
            colors={['rgba(44, 48, 72, 0.92)', 'rgba(21, 23, 35, 0.94)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <Image
            source={images.avatar}
            resizeMode="contain"
            style={{ width: tb.avatarW, height: tb.avatarH }}
          />
          <View style={{ marginLeft: tb.avatarGap, flexShrink: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text
                allowFontScaling={false}
                numberOfLines={1}
                style={{
                  fontFamily: FF.bold,
                  fontSize: tb.nameSize,
                  lineHeight: tb.nameSize * 1.2,
                  color: colors.ivory,
                  includeFontPadding: false,
                }}
              >
                Hamza88
              </Text>
              <View style={{ marginLeft: tb.badgeGap }}>
                <VerifiedBadge size={tb.badgeSize} />
              </View>
            </View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: tb.rowGap,
              }}
            >
              <StarGlyph size={tb.levelStar} />
              <Text
                allowFontScaling={false}
                numberOfLines={1}
                style={{
                  marginLeft: tb.levelGap,
                  fontFamily: FF.medium,
                  fontSize: tb.levelSize,
                  lineHeight: tb.levelSize * 1.2,
                  color: colors.textSoft,
                  includeFontPadding: false,
                }}
              >
                Level 28
              </Text>
            </View>
            <View
              style={{
                marginTop: tb.rowGap + 0.5,
                width: tb.progressW,
                height: tb.progressH,
                borderRadius: tb.progressH / 2,
                backgroundColor: 'rgba(255,255,255,0.08)',
                overflow: 'hidden',
              }}
            >
              <LinearGradient
                colors={['#F9E5A9', '#DDAD55', '#B37F31']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{ width: '42%', height: '100%', borderRadius: tb.progressH / 2 }}
              />
            </View>
          </View>
        </View>
      </PressableScale>

      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Pill th={th} kind="coins" amount={coins} label="Coins" onPress={onPressPlus} />
        <View style={{ width: tb.pillGap }} />
        <Pill th={th} kind="diamonds" amount={diamonds} label="Diamonds" onPress={onPressPlus} />
        <View style={{ width: tb.bellGap }} />
        <PressableScale
          accessibilityLabel="Notifications"
          onPress={onPressBell}
          hitSlop={8}
          style={{ width: bellW, height: tb.bellH }}
        >
          <View style={{ width: bellW, height: tb.bellH }}>
            <Image
              source={icons.bell.source}
              resizeMode="contain"
              style={{ width: bellW, height: tb.bellH }}
            />
            {unread > 0 ? (
              <View
                style={{
                  position: 'absolute',
                  top: -tb.bellBadge * 0.34,
                  right: -tb.bellBadge * 0.42,
                  width: tb.bellBadge,
                  height: tb.bellBadge,
                  borderRadius: tb.bellBadge / 2,
                  overflow: 'hidden',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: Math.max(1, tb.bellBadge * 0.1),
                  borderColor: 'rgba(255,190,180,0.5)',
                }}
              >
                <LinearGradient
                  colors={['#F26A5E', '#C62B31']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />
                <Text
                  allowFontScaling={false}
                  style={{
                    fontFamily: FF.bold,
                    fontSize: tb.bellBadgeFont,
                    lineHeight: tb.bellBadgeFont * 1.2,
                    color: '#FFFFFF',
                    includeFontPadding: false,
                  }}
                >
                  {unread > 99 ? '99+' : unread}
                </Text>
              </View>
            ) : null}
          </View>
        </PressableScale>
        <View style={{ width: tb.gearGap }} />
        <PressableScale
          accessibilityLabel="Settings"
          onPress={onPressGear}
          hitSlop={8}
          style={{ width: tb.gearSize, height: tb.gearSize }}
        >
          <Image
            source={icons.settings.source}
            resizeMode="contain"
            style={{ width: tb.gearSize, height: tb.gearSize }}
          />
        </PressableScale>
      </View>
    </View>
  );
}
