import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import Svg, {
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';
import { images } from '../assets/images';

const VB_X = -80;
const VB_W = 1336;
const VB_H = 352;
export const PLAY_ASPECT = VB_W / VB_H;

const PLATE_X = 0 - VB_X;
const PLATE_W = 1176;

const CURL =
  'M292 133C235 135 225 190 205 245C185 300 100 305 92 250C88 205 145 190 162 228C172 254 142 272 126 252M205 245C185 300 130 326 66 330';

function Flourish() {
  return (
    <G transform="translate(-72 12) scale(0.5)">
      <G>
        <Path
          d={CURL}
          fill="none"
          stroke="url(#hpbO)"
          strokeWidth={11}
          strokeLinecap="round"
        />
      </G>
      <G transform="translate(0 660) scale(1 -1)">
        <Path
          d={CURL}
          fill="none"
          stroke="url(#hpbO)"
          strokeWidth={11}
          strokeLinecap="round"
        />
      </G>
      <Path d="M10 330L42 306L74 330L42 354Z" fill="url(#hpbO)" />
    </G>
  );
}

export function HeroPlayButton({
  left,
  top,
  width,
  cqw,
  onPress,
  testID,
  intro = true,
}: {
  left: number;
  top: number;
  width: number;
  cqw: number;
  onPress?: () => void;
  testID?: string;
  intro?: boolean;
}) {
  const height = width / PLAY_ASPECT;
  const [enter] = useState(() => new Animated.Value(intro ? 0 : 1));
  const [glow] = useState(() => new Animated.Value(0));
  const [scale] = useState(() => new Animated.Value(1));
  const hovered = useRef(false);

  useEffect(() => {
    if (!intro) return;
    Animated.timing(enter, {
      toValue: 1,
      duration: 1000,
      delay: 800,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [enter, intro]);

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, {
          toValue: 1,
          duration: 1750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(glow, {
          toValue: 0,
          duration: 1750,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
      ]),
    );
    const id = setTimeout(() => anim.start(), 2000);
    return () => {
      clearTimeout(id);
      anim.stop();
    };
  }, [glow]);

  const animateScale = (to: number) => {
    Animated.timing(scale, {
      toValue: to,
      duration: 150,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();
  };

  const plateLeft = (width * PLATE_X) / VB_W;
  const plateW = (width * PLATE_W) / VB_W;
  const haloW = width * 1.36;
  const haloH = height * 1.7;

  const webFilter =
    Platform.OS === 'web'
      ? ({
          filter: `drop-shadow(0 0 ${2 * cqw}px rgba(255, 200, 77, 0.533))`,
        } as object)
      : null;

  return (
    <Animated.View
      testID={testID}
      style={[
        {
          position: 'absolute',
          left,
          top,
          width,
          height,
          opacity: enter,
          transform: [
            {
              translateY: enter.interpolate({
                inputRange: [0, 1],
                outputRange: [18, 0],
              }),
            },
            { scale },
          ],
        },
        webFilter,
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Play now"
        onPress={onPress}
        onPressIn={() => animateScale(0.97)}
        onPressOut={() => animateScale(hovered.current ? 1.03 : 1)}
        onHoverIn={() => {
          hovered.current = true;
          animateScale(1.03);
        }}
        onHoverOut={() => {
          hovered.current = false;
          animateScale(1);
        }}
        style={{
          width,
          height,
        }}
      >
        <View style={{ width, height }}>
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: (width - haloW) / 2,
              top: (height - haloH) / 2,
              width: haloW,
              height: haloH,
              opacity: glow.interpolate({
                inputRange: [0, 1],
                outputRange: [0.62, 1],
              }),
            }}
          >
            <Svg width={haloW} height={haloH} viewBox="0 0 200 120">
              <Defs>
                <RadialGradient id="hpbGlow" cx="0.5" cy="0.5" r="0.5">
                  <Stop offset="0" stopColor="#ffc84d" stopOpacity={0.42} />
                  <Stop offset="0.55" stopColor="#ffc84d" stopOpacity={0.16} />
                  <Stop offset="1" stopColor="#ffc84d" stopOpacity={0} />
                </RadialGradient>
              </Defs>
              <Ellipse cx={100} cy={60} rx={98} ry={56} fill="url(#hpbGlow)" />
            </Svg>
          </Animated.View>

          <Svg
            width={width}
            height={height}
            viewBox={`${VB_X} 0 ${VB_W} ${VB_H}`}
            style={StyleSheet.absoluteFill}
          >
            <Defs>
              <LinearGradient
                id="hpbO"
                gradientUnits="userSpaceOnUse"
                x1={0}
                y1={90}
                x2={0}
                y2={570}
              >
                <Stop offset="0" stopColor="#ffe9ad" />
                <Stop offset="0.5" stopColor="#d6a84e" />
                <Stop offset="1" stopColor="#a87a2e" />
              </LinearGradient>
            </Defs>
            <Flourish />
            <G transform={`translate(${PLATE_W} 0) scale(-1 1)`}>
              <Flourish />
            </G>
          </Svg>
          <Image
            source={images.playPlateMaster}
            resizeMode="stretch"
            style={{
              position: 'absolute',
              left: plateLeft,
              top: 0,
              width: plateW,
              height,
            }}
          />
        </View>
      </Pressable>
    </Animated.View>
  );
}
