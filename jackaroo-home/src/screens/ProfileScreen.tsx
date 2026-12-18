import { Image, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { images } from '../assets/images';
import { VerifiedBadge } from '../components/Glyphs';
import {
  IconBell,
  IconCalendar,
  IconChevronRight,
  IconFriends,
  IconLeaderboard,
  IconMedal,
  IconMessage,
  IconRooms,
  IconSettings,
  IconStore,
  IconTrophy,
} from '../components/Icons';
import { PressableScale } from '../components/PressableScale';
import { C, Card, Chip, ScreenScroll } from '../components/ui';
import { FRIENDS, NEWS } from '../data/demo';
import { useHomeTheme } from '../hooks/useHomeTheme';
import { useApp, type Screen } from '../state/AppState';
import { FF } from '../theme/fonts';

function HubRow({
  label,
  icon,
  onPress,
  trailing,
  last,
  t,
}: {
  label: string;
  icon: React.ReactNode;
  onPress: () => void;
  trailing?: React.ReactNode;
  last?: boolean;
  t: number;
}) {
  return (
    <PressableScale accessibilityLabel={label} onPress={onPress}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: 11.5 * t,
          paddingHorizontal: 13 * t,
          borderTopWidth: last ? 0 : 1,
          borderTopColor: 'rgba(255,255,255,0.05)',
        }}
      >
        <View
          style={{
            width: 34 * t,
            height: 34 * t,
            borderRadius: 11 * t,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(255,255,255,0.045)',
            borderWidth: 1,
            borderColor: C.border,
          }}
        >
          {icon}
        </View>
        <Text
          allowFontScaling={false}
          style={{
            flex: 1,
            marginLeft: 11 * t,
            fontFamily: FF.semibold,
            fontSize: 13.6 * t,
            color: C.text,
          }}
        >
          {label}
        </Text>
        {trailing}
        <View style={{ marginLeft: 6 * t }}>
          <IconChevronRight size={16} color={C.dim} />
        </View>
      </View>
    </PressableScale>
  );
}

export function ProfileScreen() {
  const th = useHomeTheme();
  const t = th.t;
  const app = useApp();

  const go = (s: Screen) => app.navigate(s);

  const badge = (n: number) =>
    n > 0 ? (
      <View
        style={{
          minWidth: 22 * t,
          height: 20 * t,
          borderRadius: 10 * t,
          paddingHorizontal: 6 * t,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: C.pink,
        }}
      >
        <Text
          allowFontScaling={false}
          style={{ fontFamily: FF.bold, fontSize: 10.5 * t, color: '#FFFFFF' }}
        >
          {n}
        </Text>
      </View>
    ) : null;

  return (
    <ScreenScroll withNav>
      <Card radius={18}>
        <LinearGradient
          colors={['rgba(231,190,122,0.08)', 'rgba(231,190,122,0)']}
          style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '60%' }}
        />
        <View style={{ padding: 15 * t }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View
              style={{
                width: 74 * t,
                height: 80 * t,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Image
                source={images.avatar}
                resizeMode="contain"
                style={{ width: 74 * t, height: 80 * t }}
              />
            </View>
            <View style={{ flex: 1, marginLeft: 12 * t }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text
                  allowFontScaling={false}
                  style={{ fontFamily: FF.bold, fontSize: 19.5 * t, color: C.text }}
                >
                  Hamza88
                </Text>
                <View style={{ marginLeft: 6 * t }}>
                  <VerifiedBadge size={15 * t} />
                </View>
              </View>
              <Text
                allowFontScaling={false}
                style={{
                  fontFamily: FF.medium,
                  fontSize: 11.6 * t,
                  color: C.sub,
                  marginTop: 2 * t,
                }}
              >
                Level 28 · Founding member
              </Text>
              <View
                style={{
                  marginTop: 8 * t,
                  height: 5 * t,
                  borderRadius: 2.5 * t,
                  backgroundColor: 'rgba(255,255,255,0.08)',
                  overflow: 'hidden',
                }}
              >
                <LinearGradient
                  colors={['#F3D998', '#DDAD55', '#B37F31']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{ width: '62%', height: '100%', borderRadius: 2.5 * t }}
                />
              </View>
            </View>
          </View>

          <View style={{ flexDirection: 'row', gap: 8 * t, marginTop: 14 * t }}>
            {[
              { v: '128', l: 'Matches' },
              { v: '96', l: 'Wins' },
              { v: '75%', l: 'Win rate' },
            ].map((s) => (
              <View
                key={s.l}
                style={{
                  flex: 1,
                  borderRadius: 12,
                  paddingVertical: 9 * t,
                  alignItems: 'center',
                  backgroundColor: 'rgba(255,255,255,0.035)',
                  borderWidth: 1,
                  borderColor: C.border,
                }}
              >
                <Text
                  allowFontScaling={false}
                  style={{ fontFamily: FF.bold, fontSize: 16 * t, color: C.text }}
                >
                  {s.v}
                </Text>
                <Text
                  allowFontScaling={false}
                  style={{
                    fontFamily: FF.medium,
                    fontSize: 10 * t,
                    color: C.sub,
                    marginTop: 1,
                  }}
                >
                  {s.l}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </Card>

      <View style={{ height: 16 * t }} />
      <Card radius={16}>
        <HubRow
          t={t}
          label="Tournaments"
          icon={<IconTrophy size={18 * t} />}
          onPress={() => go('tournaments')}
        />
        <HubRow
          t={t}
          label="Leaderboards"
          icon={<IconLeaderboard size={18 * t} />}
          onPress={() => go('leaderboards')}
        />
        <HubRow
          t={t}
          label="Friends"
          icon={<IconFriends size={18 * t} />}
          onPress={() => go('friends')}
          trailing={<Chip label={`${FRIENDS.length} friends`} tone="gold" />}
        />
        <HubRow
          t={t}
          label="Messages"
          icon={<IconMessage size={18 * t} />}
          onPress={() => go('messages')}
          trailing={badge(app.unreadMessages)}
        />
        <HubRow
          t={t}
          label="Notifications"
          icon={<IconBell size={18 * t} />}
          onPress={() => go('notifications')}
          trailing={badge(app.unreadNotifications)}
        />
        <HubRow
          t={t}
          label="Store"
          icon={<IconStore size={18 * t} />}
          onPress={() => app.switchTab('store')}
        />
        <HubRow
          t={t}
          label="Rooms"
          icon={<IconRooms size={17 * t} />}
          onPress={() => go('rooms')}
        />
        <HubRow
          t={t}
          label="Rewards"
          icon={<IconCalendar size={18 * t} />}
          onPress={() => go('rewards')}
        />
        <HubRow
          t={t}
          label="Achievements"
          icon={<IconMedal size={18 * t} />}
          onPress={() => go('achievements')}
        />
        <HubRow
          t={t}
          label="Settings"
          icon={<IconSettings size={18 * t} />}
          onPress={() => go('settings')}
          last
        />
      </Card>

      <View style={{ height: 16 * t }} />
      <Card radius={15}>
        <View style={{ padding: 13 * t }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Chip label="PREVIEW BUILD" tone="gold" />
            <Text
              allowFontScaling={false}
              style={{
                marginLeft: 8,
                fontFamily: FF.medium,
                fontSize: 10.6 * t,
                color: C.dim,
              }}
            >
              v1.0 · demo
            </Text>
          </View>
          <Text
            allowFontScaling={false}
            style={{
              fontFamily: FF.regular,
              fontSize: 11.6 * t,
              lineHeight: 16.8 * t,
              color: C.sub,
              marginTop: 8 * t,
            }}
          >
            {NEWS[1].body}
          </Text>
        </View>
      </Card>
    </ScreenScroll>
  );
}
