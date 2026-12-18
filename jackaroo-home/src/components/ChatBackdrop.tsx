import { Image, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, G, Path, Pattern, Rect } from 'react-native-svg';
import { images } from '../assets/images';

export function ChatBackdrop({ w, h }: { w: number; h: number }) {
  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { backgroundColor: '#0B0D14' }]}
    >
      <Image
        source={images.newsWelcome}
        resizeMode="cover"
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: '100%',
          height: '100%',
          opacity: 0.62,
        }}
      />
      <LinearGradient
        colors={['rgba(8,10,17,0.74)', 'rgba(8,10,17,0.8)', 'rgba(6,8,14,0.9)']}
        locations={[0, 0.5, 1]}
        style={StyleSheet.absoluteFill}
      />
      <Svg
        width={w}
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <Pattern id="chatDoodleP" width={96} height={96} patternUnits="userSpaceOnUse">
            <G
              stroke="#E3B96F"
              strokeOpacity={0.06}
              strokeWidth={1.1}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <Rect x={10} y={8} width={15} height={21} rx={3} />
              <Path d="M17.5 14 L20 18 L17.5 22 L15 18 Z" />
              <Path d="M66 8 C63 12 58 14 58 17.5 C58 20 61 21 63 19.6 C63.4 21 62.6 22.4 61 23.4 H71 C69.4 22.4 68.6 21 69 19.6 C71 21 74 20 74 17.5 C74 14 69 12 66 8 Z" />
              <Circle cx={24} cy={52} r={7} />
              <Path d="M24 48.4 L25.2 51 L28 51.4 L26 53.3 L26.5 56 L24 54.6 L21.5 56 L22 53.3 L20 51.4 L22.8 51 Z" />
              <Path d="M70 44 L77 52 L70 60 L63 52 Z" />
              <Path d="M40 62 L38.6 53 L44.2 56.6 L48 50 L51.8 56.6 L57.4 53 L56 62 Z" />
              <Path d="M40 64.5 H56" />
              <Path d="M84 28 L85.6 32 L90 32.5 L86.6 35.4 L87.6 39.6 L84 37.4 L80.4 39.6 L81.4 35.4 L78 32.5 L82.4 32 Z" />
              <Circle cx={44} cy={24} r={2.2} />
              <Circle cx={88} cy={66} r={2.2} />
              <Circle cx={8} cy={78} r={2.2} />
              <Rect x={44} y={78} width={11} height={15} rx={2.4} transform="rotate(-14 49 85)" />
              <Rect x={72} y={74} width={11} height={15} rx={2.4} transform="rotate(12 77 81)" />
            </G>
          </Pattern>
        </Defs>
        <Rect width={w} height={h} fill="url(#chatDoodleP)" />
      </Svg>
    </View>
  );
}
