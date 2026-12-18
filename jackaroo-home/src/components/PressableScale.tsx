import { useState, type ReactNode } from 'react';
import {
  Animated,
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

type Props = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  fill?: boolean;
  onPress?: PressableProps['onPress'];
  accessibilityLabel?: string;
  hitSlop?: PressableProps['hitSlop'];
};

export function PressableScale({
  children,
  style,
  fill = false,
  onPress,
  accessibilityLabel,
  hitSlop,
}: Props) {
  const [scale] = useState(() => new Animated.Value(1));

  const animate = (toValue: number) => {
    Animated.spring(scale, {
      toValue,
      useNativeDriver: true,
      friction: 7,
      tension: 180,
    }).start();
  };

  return (
    <Pressable
      style={style}
      onPress={onPress}
      onPressIn={() => animate(0.965)}
      onPressOut={() => animate(1)}
      hitSlop={hitSlop}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <Animated.View style={[{ transform: [{ scale }] }, fill ? { flex: 1 } : null]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}
