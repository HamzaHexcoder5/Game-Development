import { useEffect, useState, type ReactNode } from 'react';
import {
  Animated,
  Easing,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useHomeTheme } from '../hooks/useHomeTheme';
import { FF } from '../theme/fonts';
import { IconBack, IconChevronRight } from './Icons';
import { PressableScale } from './PressableScale';

export const C = {
  bg: '#0B0C12',
  card: '#191B25',
  cardHi: '#222536',
  border: 'rgba(255,255,255,0.07)',
  borderSoft: 'rgba(255,255,255,0.05)',
  borderStrong: 'rgba(255,255,255,0.13)',
  text: '#F3F4F8',
  sub: '#9AA1B5',
  dim: '#6E7488',
  gold: '#E7BE7A',
  goldBright: '#FFE3A8',
  goldDeep: '#B98A45',
  green: '#49D69B',
  cyan: '#3FD5E3',
  pink: '#F0567A',
  purple: '#6C5CE7',
  red: '#E46A5E',
  cardA: '#191B25',
  cardB: '#141620',
};

export function SubHeader({
  title,
  subtitle,
  onBack,
  right,
  icon,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 14 }}>
      {onBack ? (
        <PressableScale
          accessibilityLabel="Back"
          onPress={onBack}
          hitSlop={8}
          style={{
            width: 38,
            height: 38,
            borderRadius: 19,
            borderWidth: 1,
            borderColor: C.border,
            backgroundColor: 'rgba(255,255,255,0.04)',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 11,
          }}
        >
          <IconBack size={20} />
        </PressableScale>
      ) : null}
      {icon ? (
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            backgroundColor: 'rgba(255,255,255,0.045)',
            borderWidth: 1,
            borderColor: C.border,
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 11,
          }}
        >
          {icon}
        </View>
      ) : null}
      <View style={{ flex: 1 }}>
        <Text
          allowFontScaling={false}
          numberOfLines={1}
          style={{
            fontFamily: FF.bold,
            fontSize: 23,
            lineHeight: 28,
            color: C.text,
            letterSpacing: 0.1,
          }}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            allowFontScaling={false}
            numberOfLines={2}
            style={{
              fontFamily: FF.medium,
              fontSize: 12,
              lineHeight: 16,
              color: C.sub,
              marginTop: 2,
            }}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}

export function SectionTitle({
  title,
  onSeeAll,
  seeAllLabel = 'See all',
  left,
  right,
  size = 16.5,
  style,
}: {
  title: string;
  onSeeAll?: () => void;
  seeAllLabel?: string;
  left?: ReactNode;
  right?: ReactNode;
  size?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 11,
        },
        style,
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', flexShrink: 1 }}>
        {left ? <View style={{ marginRight: 8 }}>{left}</View> : null}
        <Text
          allowFontScaling={false}
          numberOfLines={1}
          style={{
            fontFamily: FF.bold,
            fontSize: size,
            lineHeight: size * 1.3,
            color: C.text,
            letterSpacing: 0.1,
          }}
        >
          {title}
        </Text>
      </View>
      {onSeeAll ? (
        <PressableScale accessibilityLabel={`See all ${title}`} onPress={onSeeAll} hitSlop={10}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text
              allowFontScaling={false}
              style={{
                fontFamily: FF.semibold,
                fontSize: 12,
                color: C.gold,
                letterSpacing: 0.2,
              }}
            >
              {seeAllLabel}
            </Text>
            <View style={{ marginLeft: 1 }}>
              <IconChevronRight size={15} color={C.gold} />
            </View>
          </View>
        </PressableScale>
      ) : right ? (
        right
      ) : null}
    </View>
  );
}

export function Card({
  children,
  style,
  radius = 16,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  radius?: number;
  tone?: 'dark' | 'warm' | 'gold';
}) {
  return (
    <View
      style={[
        {
          borderRadius: radius,
          backgroundColor: 'rgba(25, 27, 37, 0.94)',
          borderWidth: 1,
          borderColor: C.border,
          shadowColor: '#000000',
          shadowOpacity: 0.35,
          shadowRadius: 10,
          shadowOffset: { width: 0, height: 5 },
          elevation: 4,
        },
        style,
      ]}
    >
      <View style={{ borderRadius: radius - 1, overflow: 'hidden' }}>{children}</View>
    </View>
  );
}

export const GoldCard = Card;

export function GoldPill({
  label,
  onPress,
  variant = 'solid',
  small = false,
  disabled = false,
  icon,
  style,
}: {
  label: string;
  onPress?: PressableProps['onPress'];
  variant?: 'solid' | 'outline' | 'muted' | 'purple';
  small?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const h = small ? 32 : 40;
  const fs = small ? 12 : 13.5;
  const solid = variant === 'solid';
  const purple = variant === 'purple';
  const muted = variant === 'muted';
  const padH = small ? 16 : 20;
  return (
    <PressableScale
      accessibilityLabel={label}
      onPress={disabled ? undefined : onPress}
      style={[
        {
          height: h,
          borderRadius: h / 2,
          opacity: disabled ? 0.55 : 1,
          shadowColor: solid ? '#D9A64A' : '#000',
          shadowOpacity: solid ? 0.35 : 0.2,
          shadowRadius: solid ? 9 : 4,
          shadowOffset: { width: 0, height: solid ? 4 : 2 },
          elevation: solid ? 6 : 3,
        },
        style,
      ]}
    >
      <View
        style={{
          height: h,
          borderRadius: h / 2,
          paddingHorizontal: padH,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          borderWidth: solid || purple ? 0 : 1,
          borderColor: muted ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.18)',
          backgroundColor: solid || purple ? undefined : 'rgba(255,255,255,0.045)',
        }}
      >
        {solid ? (
          <LinearGradient
            colors={['#F8E3A6', '#E6BE6E', '#C8964A']}
            start={{ x: 0.2, y: 0 }}
            end={{ x: 0.8, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        ) : purple ? (
          <LinearGradient
            colors={['#7263EA', '#5747BE']}
            start={{ x: 0.2, y: 0 }}
            end={{ x: 0.8, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        ) : null}
        {icon ? <View style={{ marginRight: 6, zIndex: 2 }}>{icon}</View> : null}
        <Text
          allowFontScaling={false}
          numberOfLines={1}
          style={{
            fontFamily: FF.bold,
            fontSize: fs,
            lineHeight: fs * 1.25,
            letterSpacing: 0.2,
            color: solid ? '#2A1C07' : muted ? C.dim : '#F2F3F8',
          }}
        >
          {label}
        </Text>
      </View>
    </PressableScale>
  );
}

export function Chip({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: 'gold' | 'green' | 'pink' | 'cyan' | 'neutral' | 'purple' | 'red';
}) {
  const map = {
    gold: { bg: 'rgba(231,190,122,0.14)', bd: 'rgba(231,190,122,0.4)', fg: '#F2D69E' },
    green: { bg: 'rgba(73,214,155,0.16)', bd: 'rgba(73,214,155,0.36)', fg: '#7BE5BC' },
    pink: { bg: 'rgba(240,86,122,0.18)', bd: 'rgba(240,86,122,0.4)', fg: '#FF9AB2' },
    cyan: { bg: 'rgba(63,213,227,0.16)', bd: 'rgba(63,213,227,0.36)', fg: '#7EE6EF' },
    purple: { bg: 'rgba(108,92,231,0.2)', bd: 'rgba(108,92,231,0.45)', fg: '#BDB2FF' },
    red: { bg: 'rgba(228,106,94,0.16)', bd: 'rgba(228,106,94,0.4)', fg: '#F3A198' },
    neutral: { bg: 'rgba(255,255,255,0.06)', bd: 'rgba(255,255,255,0.1)', fg: '#B4BACB' },
  }[tone];
  return (
    <View
      style={{
        paddingHorizontal: 8,
        height: 21,
        borderRadius: 7,
        justifyContent: 'center',
        backgroundColor: map.bg,
        borderWidth: 1,
        borderColor: map.bd,
      }}
    >
      <Text
        allowFontScaling={false}
        numberOfLines={1}
        style={{
          fontFamily: FF.bold,
          fontSize: 9.5,
          letterSpacing: 0.35,
          color: map.fg,
        }}
      >
        {label}
      </Text>
    </View>
  );
}

export function Avatar({
  name,
  size = 44,
  tone = '#8A6A32',
  ring = true,
  src,
}: {
  name: string;
  size?: number;
  tone?: string;
  ring?: boolean;
  src?: ImageSourcePropType;
}) {
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1.5,
        borderColor: ring ? 'rgba(231,190,122,0.55)' : 'rgba(255,255,255,0.12)',
        overflow: 'hidden',
        backgroundColor: '#20222f',
      }}
    >
      {src ? (
        <Image source={src} resizeMode="cover" style={{ width: '100%', height: '100%' }} />
      ) : (
        <>
          <LinearGradient
            colors={[tone, '#221A10']}
            start={{ x: 0.2, y: 0 }}
            end={{ x: 0.8, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <Text
            allowFontScaling={false}
            style={{
              fontFamily: FF.bold,
              fontSize: size * 0.36,
              color: '#FBEFD2',
              letterSpacing: 0.4,
            }}
          >
            {initials}
          </Text>
        </>
      )}
    </View>
  );
}

export function EmptyState({
  title,
  body,
  icon,
}: {
  title: string;
  body?: string;
  icon?: ReactNode;
}) {
  return (
    <Card style={{ padding: 22 }}>
      <View style={{ alignItems: 'center' }}>
        {icon ? <View style={{ marginBottom: 10, opacity: 0.9 }}>{icon}</View> : null}
        <Text
          allowFontScaling={false}
          style={{
            fontFamily: FF.bold,
            fontSize: 15,
            color: C.text,
            textAlign: 'center',
          }}
        >
          {title}
        </Text>
        {body ? (
          <Text
            allowFontScaling={false}
            style={{
              fontFamily: FF.regular,
              fontSize: 12.5,
              lineHeight: 18,
              color: C.sub,
              textAlign: 'center',
              marginTop: 5,
              maxWidth: 290,
            }}
          >
            {body}
          </Text>
        ) : null}
      </View>
    </Card>
  );
}

export function ScreenScroll({
  children,
  withNav = false,
}: {
  children: ReactNode;
  withNav?: boolean;
}) {
  const th = useHomeTheme();
  const t = th.t;
  const bottom = th.nav.Hn + th.bottomInset + 28 * t;
  return (
    <ScrollView
      style={StyleSheet.absoluteFill}
      contentContainerStyle={{
        paddingTop: 12 * t,
        paddingBottom: bottom,
        paddingHorizontal: th.pad,
      }}
      showsVerticalScrollIndicator={false}
      bounces={false}
      overScrollMode="never"
    >
      {children}
    </ScrollView>
  );
}


export function Reveal({
  children,
  delay = 0,
  style,
  instant = false,
}: {
  children: ReactNode;
  delay?: number;
  style?: StyleProp<ViewStyle>;
  instant?: boolean;
}) {
  const [v] = useState(() => new Animated.Value(instant ? 1 : 0));
  useEffect(() => {
    if (instant) return;
    Animated.timing(v, {
      toValue: 1,
      duration: 430,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [v, delay, instant]);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: v,
          transform: [
            { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) },
            { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.985, 1] }) },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
