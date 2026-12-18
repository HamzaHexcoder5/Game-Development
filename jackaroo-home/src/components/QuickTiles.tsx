import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { Theme } from '../hooks/useHomeTheme';
import { FF } from '../theme/fonts';
import {
  IconFriends,
  IconGift,
  IconLeaderboard,
  IconStore,
  IconTrophy,
} from './Icons';
import { PressableScale } from './PressableScale';

export type QuickKey =
  | 'tournaments'
  | 'rewards'
  | 'store'
  | 'friends'
  | 'leaderboard';

const TILES: { key: QuickKey; label: string }[] = [
  { key: 'tournaments', label: 'Tournaments' },
  { key: 'rewards', label: 'Rewards' },
  { key: 'store', label: 'Store' },
  { key: 'friends', label: 'Friends' },
  { key: 'leaderboard', label: 'Leaderboard' },
];

function TileIcon({ k, size }: { k: QuickKey; size: number }) {
  switch (k) {
    case 'tournaments':
      return <IconTrophy size={size} />;
    case 'rewards':
      return <IconGift size={size} />;
    case 'store':
      return <IconStore size={size} />;
    case 'friends':
      return <IconFriends size={size} />;
    case 'leaderboard':
      return <IconLeaderboard size={size} />;
  }
}

export function QuickTiles({
  th,
  onPress,
}: {
  th: Theme;
  onPress?: (key: QuickKey) => void;
}) {
  const q = th.quick;
  const t = th.t;
  const labelSize = Math.max(8.5 * t, Math.min(q.labelSize, (q.tileW - 6 * t) / 5.6));
  const iconSize = Math.min(q.iconH * 1.02, q.tileW * 0.5);
  return (
    <View style={{ flexDirection: 'row', gap: q.gap }}>
      {TILES.map(({ key, label }) => {
        return (
          <PressableScale
            key={key}
            fill
            accessibilityLabel={label}
            onPress={() => onPress?.(key)}
            style={{
              flex: 1,
              height: q.tileH,
              borderRadius: q.radius,
              shadowColor: '#000000',
              shadowOpacity: 0.32,
              shadowRadius: 7 * t,
              shadowOffset: { width: 0, height: 4 * t },
              elevation: 4,
            }}
          >
            <View
              style={{
                flex: 1,
                borderRadius: q.radius,
                overflow: 'hidden',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#1B1D28',
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.06)',
              }}
            >
              <LinearGradient
                colors={['rgba(255,255,255,0.055)', 'rgba(255,255,255,0)']}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <View style={{ alignItems: 'center', zIndex: 2 }}>
                <TileIcon k={key} size={iconSize} />
                <Text
                  allowFontScaling={false}
                  numberOfLines={1}
                  style={{
                    marginTop: q.labelGap * 0.9,
                    fontFamily: FF.semibold,
                    fontSize: labelSize,
                    lineHeight: labelSize * 1.3,
                    color: '#EDEFF5',
                    includeFontPadding: false,
                  }}
                >
                  {label}
                </Text>
              </View>
            </View>
          </PressableScale>
        );
      })}
    </View>
  );
}
