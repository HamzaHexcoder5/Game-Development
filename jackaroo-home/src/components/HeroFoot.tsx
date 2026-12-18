import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, {
  Defs,
  LinearGradient as SvgLinearGradient,
  Path,
  Stop,
} from 'react-native-svg';
import { FF } from '../theme/fonts';

export function HeroFoot({
  left,
  top,
  width,
  height,
  pillFont,
}: {
  left: number;
  top: number;
  width: number;
  height: number;
  pillFont: number;
}) {
  const pillH = 2.6 * pillFont + 2;
  const padV = 0.8 * pillFont;
  const padH = 1.5 * pillFont;
  const star = 0.8 * pillFont;
  const gap = 0.9 * pillFont;

  const textBase = {
    fontFamily: FF.cinzel,
    lineHeight: pillFont,
    letterSpacing: 0.12 * pillFont,
    includeFontPadding: false,
  } as const;

  return (
    <View
      pointerEvents="none"
      style={{ position: 'absolute', left, top, width, height }}
    >
      <Svg
        width={width}
        height={height}
        viewBox="0 0 1000 100"
        preserveAspectRatio="none"
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <SvgLinearGradient
            id="hfootG"
            x1={0}
            y1={0}
            x2={1000}
            y2={0}
            gradientUnits="userSpaceOnUse"
          >
            <Stop offset="0" stopColor="#c99b48" />
            <Stop offset="0.18" stopColor="#ffe7a6" />
            <Stop offset="0.34" stopColor="#b4863a" />
            <Stop offset="0.5" stopColor="#fff0c0" />
            <Stop offset="0.66" stopColor="#b4863a" />
            <Stop offset="0.82" stopColor="#ffe7a6" />
            <Stop offset="1" stopColor="#c99b48" />
          </SvgLinearGradient>
        </Defs>
        <Path fill="url(#hfootG)" d="M0 0Q500 141 1000 0V26Q500 119 0 26Z" />
        <Path
          fill="none"
          stroke="#fff6d5"
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
          d="M0 1Q500 141 1000 1"
        />
        <Path
          fill="none"
          stroke="url(#hfootG)"
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
          d="M0 40Q500 130 1000 40"
        />
      </Svg>

      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: height * 0.6 - pillH / 2,
          height: pillH,
          alignItems: 'center',
        }}
      >
        <LinearGradient
          colors={['#8a6426', '#ffe9ad', '#8a6426']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={{ borderRadius: 99, padding: 1 }}
        >
          <LinearGradient
            colors={['#1a130a', '#100c07']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={{
              borderRadius: 98,
              paddingVertical: padV,
              paddingHorizontal: padH,
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <Text
              allowFontScaling={false}
              style={[
                textBase,
                { fontSize: star, color: '#d6a84e', marginRight: gap },
              ]}
            >
              ✦
            </Text>
            <Text
              allowFontScaling={false}
              numberOfLines={1}
              style={[textBase, { fontSize: pillFont, color: '#f6dfa0' }]}
            >
              YOUR TABLE AWAITS
            </Text>
            <Text
              allowFontScaling={false}
              style={[
                textBase,
                { fontSize: star, color: '#d6a84e', marginLeft: gap },
              ]}
            >
              ✦
            </Text>
          </LinearGradient>
        </LinearGradient>
      </View>
    </View>
  );
}
