import { Image, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { GameItem } from '../data/demo';
import { FF } from '../theme/fonts';
import { IconLock } from './Icons';
import { PressableScale } from './PressableScale';

export function GameCard({
  item,
  width,
  onPress,
}: {
  item: GameItem;
  width: number;
  onPress?: () => void;
}) {
  const imgH = Math.round(width * 0.94);
  const titleSize = Math.max(14, Math.min(17.5, width * 0.098));
  const catSize = Math.max(11, Math.min(13.5, width * 0.074));
  const badgeFs = Math.max(10, Math.min(12, width * 0.064));
  return (
    <PressableScale
      accessibilityLabel={item.name}
      onPress={onPress}
      style={{ width }}
    >
      <View
        style={{
          borderRadius: 16,
          overflow: 'hidden',
          backgroundColor: '#1B1D27',
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.06)',
          shadowColor: '#000000',
          shadowOpacity: 0.34,
          shadowRadius: 10,
          shadowOffset: { width: 0, height: 5 },
          elevation: 4,
        }}
      >
        <View style={{ width: '100%', height: imgH }}>
          <Image
            source={item.art}
            resizeMode="cover"
            style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }}
          />
          <LinearGradient
            colors={['rgba(12,13,20,0)', 'rgba(12,13,20,0.06)', 'rgba(27,29,39,0.92)']}
            locations={[0, 0.62, 1]}
            style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: imgH * 0.42 }}
          />
          <View style={{ position: 'absolute', left: 9, top: 9 }}>
            {item.live ? (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingHorizontal: 9,
                  height: 25,
                  borderRadius: 13,
                  backgroundColor: 'rgba(9, 46, 33, 0.86)',
                  borderWidth: 1,
                  borderColor: 'rgba(73,214,155,0.45)',
                }}
              >
                <View
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: '#49D69B',
                    marginRight: 5,
                  }}
                />
                <Text
                  allowFontScaling={false}
                  style={{ fontFamily: FF.bold, fontSize: badgeFs, color: '#8FEBC6' }}
                >
                  Live
                </Text>
              </View>
            ) : (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingHorizontal: 9,
                  height: 25,
                  borderRadius: 13,
                  backgroundColor: 'rgba(12, 13, 20, 0.74)',
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.14)',
                }}
              >
                <IconLock size={11} color="#D9DCE6" />
                <Text
                  allowFontScaling={false}
                  style={{
                    marginLeft: 5,
                    fontFamily: FF.semibold,
                    fontSize: badgeFs - 0.5,
                    color: '#E7E9F0',
                  }}
                >
                  Coming soon
                </Text>
              </View>
            )}
          </View>
        </View>
        <View
          style={{
            paddingHorizontal: 12,
            paddingTop: 10,
            paddingBottom: 12,
            backgroundColor: '#1B1D27',
          }}
        >
          <Text
            allowFontScaling={false}
            numberOfLines={1}
            style={{
              fontFamily: FF.bold,
              fontSize: titleSize,
              color: '#F3F4F8',
              letterSpacing: 0.1,
            }}
          >
            {item.name}
          </Text>
          <Text
            allowFontScaling={false}
            numberOfLines={1}
            style={{
              fontFamily: FF.medium,
              fontSize: catSize,
              color: '#8F96AA',
              marginTop: 2,
            }}
          >
            {item.category}
          </Text>
        </View>
      </View>
    </PressableScale>
  );
}
