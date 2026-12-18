import { memo } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Svg, {
  Defs,
  LinearGradient,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

const WEB_BG = {
  backgroundColor: '#0B0C12',
  backgroundImage:
    'radial-gradient(ellipse at 50% -10%, #1D2236 0%, #12141E 46%, #0B0C12 100%)',
} as object;

export const PageBackdrop = memo(function PageBackdrop({
  w,
  h,
}: {
  w: number;
  h: number;
  cell?: number;
}) {
  if (Platform.OS === 'web') {
    return <View pointerEvents="none" style={[StyleSheet.absoluteFill, WEB_BG]} />;
  }
  return (
    <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={StyleSheet.absoluteFill}>
      <Defs>
        <RadialGradient id="pgNavy" cx="0.5" cy="-0.08" r="0.95">
          <Stop offset="0" stopColor="#1D2236" />
          <Stop offset="0.46" stopColor="#12141E" />
          <Stop offset="1" stopColor="#0B0C12" />
        </RadialGradient>
        <LinearGradient id="pgNavyFallback" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#141724" />
          <Stop offset="1" stopColor="#0B0C12" />
        </LinearGradient>
      </Defs>
      <Rect width={w} height={h} fill="url(#pgNavyFallback)" />
      <Rect width={w} height={h} fill="url(#pgNavy)" />
    </Svg>
  );
});
