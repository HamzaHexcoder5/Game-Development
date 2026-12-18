import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { FF } from '../theme/fonts';
import { PressableScale } from './PressableScale';
import { C, Chip } from './ui';

export type PromoSlide = {
  tag: string;
  tone: 'green' | 'gold' | 'purple' | 'pink';
  title: string;
  sub: string;
  desc?: string;
  art: ImageSourcePropType;
  onPress: () => void;
};

export function PromoSlider({
  slides,
  width,
  height,
}: {
  slides: PromoSlide[];
  width: number;
  height: number;
}) {
  const [index, setIndex] = useState(0);
  const ref = useRef<ComponentRef<typeof ScrollView>>(null);
  const indexRef = useRef(0);

  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  useEffect(() => {
    const id = setTimeout(() => {
      const next = (indexRef.current + 1) % slides.length;
      ref.current?.scrollTo({ x: next * width, animated: true });
      setIndex(next);
    }, 4600);
    return () => clearTimeout(id);
  }, [index, width, slides.length]);

  const imgSide = Math.round(height - 20);
  const titleSize = Math.max(15, Math.min(19, height * 0.105));
  const subSize = Math.max(10.5, Math.min(12.6, height * 0.068));
  const descSize = Math.max(9.6, Math.min(11.2, height * 0.06));

  return (
    <View
      style={{
        width,
        height,
        borderRadius: 20,
        overflow: 'hidden',
        backgroundColor: '#161A2A',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.07)',
        shadowColor: '#000000',
        shadowOpacity: 0.3,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 5 },
      }}
    >
      <ScrollView
        ref={ref}
        horizontal
        pagingEnabled
        snapToInterval={width}
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        onScroll={(e) => {
          const i = Math.round(e.nativeEvent.contentOffset.x / width);
          if (i >= 0 && i < slides.length && i !== indexRef.current) {
            setIndex(i);
          }
        }}
        scrollEventThrottle={32}
        style={{ width, height }}
      >
        {slides.map((s, i) => (
          <PressableScale
            key={i}
            accessibilityLabel={s.title}
            onPress={s.onPress}
            style={{ width, height }}
          >
            <View style={{ width, height }}>
              <LinearGradient
                colors={['#1D2238', '#151929', '#11141F']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingLeft: 15,
                  paddingRight: 10,
                  height,
                }}
              >
                <View style={{ flex: 1, paddingRight: 10, paddingBottom: 22 }}>
                  <View style={{ alignSelf: 'flex-start' }}>
                    <Chip label={s.tag} tone={s.tone} />
                  </View>
                  <Text
                    allowFontScaling={false}
                    numberOfLines={2}
                    style={{
                      marginTop: 7,
                      fontFamily: FF.bold,
                      fontSize: titleSize,
                      lineHeight: titleSize * 1.16,
                      color: '#FFFFFF',
                      letterSpacing: 0.1,
                    }}
                  >
                    {s.title}
                  </Text>
                  <Text
                    allowFontScaling={false}
                    numberOfLines={2}
                    style={{
                      marginTop: 3,
                      fontFamily: FF.medium,
                      fontSize: subSize,
                      lineHeight: subSize * 1.3,
                      color: '#AEB6CB',
                    }}
                  >
                    {s.sub}
                  </Text>
                  {s.desc ? (
                    <Text
                      allowFontScaling={false}
                      numberOfLines={1}
                      style={{
                        marginTop: 3,
                        fontFamily: FF.regular,
                        fontSize: descSize,
                        lineHeight: descSize * 1.34,
                        color: '#8790A6',
                      }}
                    >
                      {s.desc}
                    </Text>
                  ) : null}
                </View>
                <View
                  style={{
                    width: imgSide,
                    height: imgSide,
                    borderRadius: 15,
                    overflow: 'hidden',
                    borderWidth: 1,
                    borderColor: 'rgba(255,255,255,0.09)',
                    backgroundColor: '#0E111B',
                  }}
                >
                  <Image
                    source={s.art}
                    resizeMode="cover"
                    style={{ width: '100%', height: '100%' }}
                  />
                  <LinearGradient
                    colors={['rgba(10,11,18,0)', 'rgba(10,11,18,0.22)']}
                    style={StyleSheet.absoluteFill}
                  />
                </View>
              </View>
            </View>
          </PressableScale>
        ))}
      </ScrollView>

      <View
        pointerEvents="box-none"
        style={{
          position: 'absolute',
          left: 15,
          bottom: 10,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 4,
        }}
      >
        {slides.map((_, i) => (
          <PressableScale
            key={i}
            accessibilityLabel={`Slide ${i + 1}`}
            hitSlop={6}
            onPress={() => {
              ref.current?.scrollTo({ x: i * width, animated: true });
              setIndex(i);
            }}
          >
            <View
              style={{
                width: i === index ? 16 : 5,
                height: 5,
                borderRadius: 3,
                backgroundColor: i === index ? C.gold : 'rgba(255,255,255,0.25)',
              }}
            />
          </PressableScale>
        ))}
      </View>
    </View>
  );
}
