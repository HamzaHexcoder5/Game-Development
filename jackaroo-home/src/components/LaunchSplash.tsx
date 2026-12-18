import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';
import { images } from '../assets/images';
import { FF } from '../theme/fonts';

export function LaunchSplash({
  progress,
  ready,
  onDone,
}: {
  progress: number;
  ready: boolean;
  onDone: () => void;
}) {
  const { width: W } = useWindowDimensions();
  const [enter] = useState(() => new Animated.Value(0));
  const [bar] = useState(() => new Animated.Value(0));
  const [exit] = useState(() => new Animated.Value(1));
  const [float] = useState(() => new Animated.Value(0));
  const doneRef = useRef(false);

  const emblemS = Math.min(W * 0.3, 150);
  const nameSize = Math.max(20, Math.min(30, emblemS * 0.2));
  const barW = Math.min(W * 0.62, 300);
  const pct = Math.round(Math.min(1, Math.max(0, progress)) * 100);

  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 850,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [enter]);

  useEffect(() => {
    Animated.timing(bar, {
      toValue: Math.min(1, progress),
      duration: 380,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [progress, bar]);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, {
          toValue: 1,
          duration: 2100,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(float, {
          toValue: 0,
          duration: 2100,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [float]);

  useEffect(() => {
    if (!ready || doneRef.current) return;
    doneRef.current = true;
    Animated.sequence([
      Animated.timing(bar, {
        toValue: 1,
        duration: 240,
        easing: Easing.out(Easing.quad),
        useNativeDriver: false,
      }),
      Animated.delay(240),
      Animated.timing(exit, {
        toValue: 0,
        duration: 460,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: false,
      }),
    ]).start(({ finished }) => {
      if (finished) onDone();
    });
  }, [ready, bar, exit, onDone]);

  return (
    <Animated.View
      testID="launch-splash"
      style={[
        StyleSheet.absoluteFill,
        {
          zIndex: 120,
          elevation: 60,
          opacity: exit,
          transform: [
            {
              scale: exit.interpolate({
                inputRange: [0, 1],
                outputRange: [1.02, 1],
              }),
            },
          ],
        },
      ]}
    >
      <Image
        source={images.splashBg}
        resizeMode="cover"
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={[
          'rgba(11,12,18,0.46)',
          'rgba(12,14,22,0.28)',
          'rgba(8,9,14,0.84)',
        ]}
        locations={[0, 0.42, 1]}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={['rgba(255,255,255,0.06)', 'rgba(255,255,255,0)']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '42%' }}
      />
      <LinearGradient
        colors={['rgba(231,190,122,0.07)', 'rgba(231,190,122,0)']}
        style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '30%' }}
      />

      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View
          style={{
            alignItems: 'center',
            opacity: enter,
            transform: [
              {
                translateY: enter.interpolate({
                  inputRange: [0, 1],
                  outputRange: [14, 0],
                }),
              },
              {
                scale: enter.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.94, 1],
                }),
              },
            ],
          }}
        >
          <View style={{ width: emblemS, height: emblemS }}>
            <Svg
              pointerEvents="none"
              width={emblemS * 2.2}
              height={emblemS * 1.6}
              viewBox="0 0 100 70"
              style={{
                position: 'absolute',
                left: -emblemS * 0.6,
                top: -emblemS * 0.3,
              }}
            >
              <Defs>
                <RadialGradient id="spHalo" cx="0.5" cy="0.5" r="0.5">
                  <Stop offset="0" stopColor="#FFE6B4" stopOpacity="0.26" />
                  <Stop offset="0.45" stopColor="#F0CB86" stopOpacity="0.12" />
                  <Stop offset="1" stopColor="#E9BE74" stopOpacity="0" />
                </RadialGradient>
              </Defs>
              <Ellipse cx={50} cy={35} rx={50} ry={35} fill="url(#spHalo)" />
            </Svg>
            <Animated.View
              style={{
                width: '100%',
                height: '100%',
                transform: [
                  {
                    translateY: float.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, -5],
                    }),
                  },
                ],
              }}
            >
              <Image
                source={images.emblem}
                resizeMode="contain"
                style={{ width: '100%', height: '100%' }}
              />
            </Animated.View>
          </View>

          <Text
            allowFontScaling={false}
            style={{
              marginTop: 14,
              fontFamily: FF.cinzel,
              fontSize: nameSize,
              letterSpacing: nameSize * 0.26,
              color: '#F1D593',
              textShadowColor: 'rgba(0,0,0,0.6)',
              textShadowRadius: 9,
              textShadowOffset: { width: 0, height: 2 },
            }}
          >
            NOIRVALE
          </Text>
        </Animated.View>

        <Animated.View
          style={{
            marginTop: 26,
            width: barW,
            opacity: enter,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Text
              allowFontScaling={false}
              style={{
                fontFamily: FF.semibold,
                fontSize: 9,
                letterSpacing: 1.8,
                color: '#C0AE86',
              }}
            >
              LOADING
            </Text>
            <Text
              allowFontScaling={false}
              style={{
                fontFamily: FF.bold,
                fontSize: 10.5,
                letterSpacing: 0.5,
                color: '#E7C27F',
              }}
            >
              {pct}%
            </Text>
          </View>
          <View
            style={{
              marginTop: 8,
              height: 4,
              borderRadius: 2,
              backgroundColor: 'rgba(255,255,255,0.12)',
              overflow: 'hidden',
            }}
          >
            <Animated.View
              style={{
                height: '100%',
                borderRadius: 2,
                overflow: 'hidden',
                width: bar.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, barW],
                }),
              }}
            >
              <LinearGradient
                colors={['#F9E5A9', '#E3B96F', '#B37F31']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={StyleSheet.absoluteFill}
              />
            </Animated.View>
          </View>
        </Animated.View>
      </View>
    </Animated.View>
  );
}
