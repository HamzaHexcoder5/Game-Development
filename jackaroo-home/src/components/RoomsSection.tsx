import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { images } from '../assets/images';
import type { Theme } from '../hooks/useHomeTheme';
import { FF } from '../theme/fonts';
import { IconCrown, IconChevronRight } from './Icons';
import { PressableScale } from './PressableScale';
import { RoomCard, type RoomData } from './RoomCard';

const ROOMS: RoomData[] = [
  { title: 'Beginner Room', stake: '1K - 5K', image: images.roomBeginner },
  { title: 'Classic Room', stake: '5K - 50K', image: images.roomClassic, popular: true },
  { title: 'Pro Room', stake: '50K - 500K', image: images.roomPro },
];

export function RoomsHeader({
  th,
  reserveRight = 0,
  onSeeAll,
}: {
  th: Theme;
  reserveRight?: number;
  onSeeAll?: () => void;
}) {
  const r = th.rooms;
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingRight: reserveRight,
        marginBottom: 10,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <IconCrown size={r.crownW} color="#E7BE7A" />
        <Text
          allowFontScaling={false}
          numberOfLines={1}
          style={{
            marginLeft: 7,
            fontFamily: FF.bold,
            fontSize: r.titleSize,
            lineHeight: r.titleSize * 1.28,
            color: '#F3F4F8',
            includeFontPadding: false,
          }}
        >
          Game Rooms
        </Text>
      </View>
      <PressableScale accessibilityLabel="See all rooms" hitSlop={10} onPress={onSeeAll}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text
            allowFontScaling={false}
            numberOfLines={1}
            style={{
              fontFamily: FF.semibold,
              fontSize: r.seeAllSize,
              lineHeight: r.seeAllSize * 1.3,
              color: '#E9C789',
              includeFontPadding: false,
            }}
          >
            See All
          </Text>
          <IconChevronRight size={r.seeAllSize + 2} color="#E9C789" />
        </View>
      </PressableScale>
    </View>
  );
}

export function RoomsRow({
  th,
  trailing,
  onPressRoom,
}: {
  th: Theme;
  trailing?: ReactNode;
  onPressRoom?: (room: RoomData) => void;
}) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'stretch', gap: th.rooms.colGap }}>
      {ROOMS.map((data) => (
        <RoomCard
          key={data.title}
          th={th}
          data={data}
          onPress={() => onPressRoom?.(data)}
          style={{ flex: th.roomsRow.roomFlex }}
        />
      ))}
      {trailing}
    </View>
  );
}

export function RoomsSection({
  th,
  onSeeAll,
  onPressRoom,
}: {
  th: Theme;
  onSeeAll?: () => void;
  onPressRoom?: (room: RoomData) => void;
}) {
  return (
    <View>
      <RoomsHeader th={th} onSeeAll={onSeeAll} />
      <View style={{ height: th.rooms.headerToCards }} />
      <RoomsRow th={th} onPressRoom={onPressRoom} />
    </View>
  );
}
