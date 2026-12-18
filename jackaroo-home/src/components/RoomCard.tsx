import {
  Image,
  Text,
  View,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { Theme } from '../hooks/useHomeTheme';
import { FF } from '../theme/fonts';
import { PeopleGlyph } from './Glyphs';
import { PressableScale } from './PressableScale';

export type RoomData = {
  title: string;
  stake: string;
  image: ImageSourcePropType;
  popular?: boolean;
};

export function RoomCard({
  th,
  data,
  style,
  onPress,
}: {
  th: Theme;
  data: RoomData;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}) {
  const r = th.rooms;
  const t = th.t;
  return (
    <PressableScale
      fill
      accessibilityLabel={data.title}
      onPress={onPress}
      style={[
        {
          flex: 1,
          borderRadius: r.cardRadius,
          shadowColor: '#000000',
          shadowOpacity: 0.35,
          shadowRadius: 8 * t,
          shadowOffset: { width: 0, height: 4 * t },
          elevation: 4,
        },
        style,
      ]}
    >
      <View
        style={{
          flex: 1,
          borderRadius: r.cardRadius,
          borderWidth: 1,
          borderColor: data.popular ? 'rgba(231,190,122,0.45)' : 'rgba(255,255,255,0.07)',
          backgroundColor: '#1A1C27',
          overflow: 'hidden',
        }}
      >
        <View style={{ height: r.imgH, width: '100%', overflow: 'hidden' }}>
          <Image
            source={data.image}
            resizeMode="cover"
            style={{ position: 'absolute', left: 0, top: 0, width: r.colW, height: r.imgH }}
          />
          <LinearGradient
            colors={['rgba(26, 28, 39, 0)', 'rgba(26, 28, 39, 0.55)', 'rgba(26, 28, 39, 0.98)']}
            locations={[0, 0.55, 1]}
            style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: r.imgH * 0.7 }}
          />
          {data.popular ? (
            <View
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                paddingHorizontal: 8 * t,
                height: 20 * t,
                justifyContent: 'center',
                borderBottomRightRadius: 10 * t,
                backgroundColor: '#E7BE7A',
              }}
            >
              <Text
                allowFontScaling={false}
                style={{
                  fontFamily: FF.bold,
                  fontSize: 9.4 * t,
                  color: '#2A1C07',
                  letterSpacing: 0.2,
                }}
              >
                Popular
              </Text>
            </View>
          ) : null}
        </View>
        <View
          style={{
            paddingHorizontal: r.bodyPad,
            paddingTop: r.cardTitleTop,
            paddingBottom: r.bodyBottom,
          }}
        >
          <Text
            allowFontScaling={false}
            numberOfLines={1}
            style={{
              fontFamily: FF.bold,
              fontSize: r.cardTitleSize,
              lineHeight: r.cardTitleLh,
              color: '#F3F4F8',
              includeFontPadding: false,
            }}
          >
            {data.title}
          </Text>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: r.subGap,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', flexShrink: 1 }}>
              <PeopleGlyph w={r.peopleW} h={r.peopleH} color="#A9AFC2" />
              <Text
                allowFontScaling={false}
                numberOfLines={1}
                style={{
                  marginLeft: 2.6 * t,
                  fontFamily: FF.semibold,
                  fontSize: r.subSize,
                  lineHeight: r.subLh,
                  color: '#E4E6EE',
                  includeFontPadding: false,
                }}
              >
                {data.stake}
              </Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 2.2 * t }}>
              <View
                style={{
                  width: r.dotSize,
                  height: r.dotSize,
                  borderRadius: r.dotSize / 2,
                  backgroundColor: '#49D69B',
                }}
              />
              <Text
                allowFontScaling={false}
                numberOfLines={1}
                style={{
                  marginLeft: 2.6 * t,
                  fontFamily: FF.medium,
                  fontSize: r.onlineSize,
                  lineHeight: r.subLh,
                  color: '#5ADBA8',
                  includeFontPadding: false,
                }}
              >
                Online
              </Text>
            </View>
          </View>
        </View>
      </View>
    </PressableScale>
  );
}
