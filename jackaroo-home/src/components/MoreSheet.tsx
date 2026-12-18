import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FF } from '../theme/fonts';
import {
  IconBell,
  IconCalendar,
  IconClose,
  IconCrown,
  IconMedal,
  IconMessage,
  IconProfile,
  IconRooms,
  IconSettings,
  IconTrophy,
} from './Icons';
import { PressableScale } from './PressableScale';

export type MoreKey =
  | 'rooms'
  | 'tournaments'
  | 'leaderboards'
  | 'rewards'
  | 'achievements'
  | 'messages'
  | 'profile'
  | 'notifications'
  | 'settings';

const ITEMS: { key: MoreKey; label: string; icon: (s: number) => ReactNode }[] = [
  { key: 'rooms', label: 'Rooms', icon: (s) => <IconRooms size={s} /> },
  { key: 'tournaments', label: 'Tournaments', icon: (s) => <IconTrophy size={s} /> },
  { key: 'leaderboards', label: 'Leaderboards', icon: (s) => <IconCrown size={s} /> },
  { key: 'rewards', label: 'Daily rewards', icon: (s) => <IconCalendar size={s} /> },
  { key: 'achievements', label: 'Achievements', icon: (s) => <IconMedal size={s} /> },
  { key: 'messages', label: 'Messages', icon: (s) => <IconMessage size={s} /> },
  { key: 'profile', label: 'Profile', icon: (s) => <IconProfile size={s} /> },
  { key: 'notifications', label: 'Notifications', icon: (s) => <IconBell size={s} /> },
  { key: 'settings', label: 'Settings', icon: (s) => <IconSettings size={s} /> },
];

export function MoreSheet({
  visible,
  W,
  H,
  onClose,
  onPick,
}: {
  visible: boolean;
  W: number;
  H: number;
  onClose: () => void;
  onPick: (key: MoreKey) => void;
}) {
  const insets = useSafeAreaInsets();
  const [anim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(anim, {
      toValue: visible ? 1 : 0,
      duration: visible ? 250 : 190,
      easing: visible ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [visible, anim]);

  const gridW = Math.min(W - 36, 520);
  const gap = 10;
  const itemW = (gridW - gap * 2) / 3;
  const itemH = Math.max(84, Math.min(itemW * 0.82, 108));
  const iconSize = Math.max(24, Math.min(30, itemW * 0.2));
  const labelSize = Math.max(11, Math.min(13, itemW * 0.084));

  return (
    <View
      pointerEvents={visible ? 'auto' : 'none'}
      style={[StyleSheet.absoluteFill, { zIndex: 80, elevation: 40 }]}
    >
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: anim }]}>
        <Pressable
          accessibilityLabel="Close more menu"
          onPress={onClose}
          style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(4,5,9,0.62)' }]}
        />
      </Animated.View>

      <Animated.View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: '#161824',
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          borderTopWidth: 1,
          borderColor: 'rgba(255,255,255,0.08)',
          paddingTop: 14,
          paddingBottom: insets.bottom + 18,
          paddingHorizontal: 18,
          transform: [
            {
              translateY: anim.interpolate({
                inputRange: [0, 1],
                outputRange: [Math.max(H * 0.62, 520), 0],
              }),
            },
          ],
          shadowColor: '#000000',
          shadowOpacity: 0.5,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: -6 },
        }}
      >
        <View
          style={{
            width: gridW,
            alignSelf: 'center',
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 14,
            }}
          >
            <Text
              allowFontScaling={false}
              style={{
                fontFamily: FF.bold,
                fontSize: 22,
                color: '#F3F4F8',
                letterSpacing: 0.1,
              }}
            >
              More
            </Text>
            <PressableScale
              accessibilityLabel="Close"
              onPress={onClose}
              hitSlop={8}
              style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                backgroundColor: 'rgba(255,255,255,0.055)',
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.08)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <IconClose size={17} />
            </PressableScale>
          </View>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
            {ITEMS.map((it) => (
              <PressableScale
                key={it.key}
                accessibilityLabel={`More ${it.label}`}
                onPress={() => onPick(it.key)}
                style={{ width: itemW, height: itemH }}
              >
                <View
                  style={{
                    flex: 1,
                    borderRadius: 16,
                    backgroundColor: '#1B1E2B',
                    borderWidth: 1,
                    borderColor: 'rgba(255,255,255,0.06)',
                    alignItems: 'center',
                    justifyContent: 'center',
                    paddingHorizontal: 4,
                  }}
                >
                  {it.icon(iconSize)}
                  <Text
                    allowFontScaling={false}
                    numberOfLines={2}
                    style={{
                      marginTop: 8,
                      fontFamily: FF.bold,
                      fontSize: labelSize,
                      lineHeight: labelSize * 1.25,
                      color: '#EFF1F6',
                      textAlign: 'center',
                    }}
                  >
                    {it.label}
                  </Text>
                </View>
              </PressableScale>
            ))}
          </View>
        </View>
      </Animated.View>
    </View>
  );
}
