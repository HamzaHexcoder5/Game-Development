import { Text, View } from 'react-native';
import {
  IconBell,
  IconFriends,
  IconGift,
  IconSparkle,
  IconStore,
  IconTrophy,
} from '../components/Icons';
import { PressableScale } from '../components/PressableScale';
import { C, Card, Chip, ScreenScroll, SubHeader } from '../components/ui';
import { useHomeTheme } from '../hooks/useHomeTheme';
import { useApp, type NotifKind, type NotifItem } from '../state/AppState';
import { FF } from '../theme/fonts';

function KindIcon({ kind, size }: { kind: NotifKind; size: number }) {
  switch (kind) {
    case 'tournament':
      return <IconTrophy size={size} />;
    case 'friend':
      return <IconFriends size={size} />;
    case 'reward':
      return <IconGift size={size + 2} />;
    case 'gift':
      return <IconGift size={size + 2} />;
    case 'store':
      return <IconStore size={size + 2} />;
    default:
      return <IconSparkle size={size} />;
  }
}

export function NotificationsScreen() {
  const th = useHomeTheme();
  const t = th.t;
  const app = useApp();
  const unread = app.unreadNotifications;

  const open = (n: NotifItem) => {
    app.markNotificationRead(n.id);
    if (n.kind === 'tournament') app.navigate('tournaments');
    else if (n.kind === 'friend') app.navigate('friends');
    else if (n.kind === 'reward') app.navigate('rewards');
    else if (n.kind === 'store') app.switchTab('store');
  };

  return (
    <ScreenScroll>
      <SubHeader
        title="Notifications"
        icon={<IconBell size={21} />}
        subtitle={unread > 0 ? `${unread} unread` : 'All caught up'}
        onBack={app.canGoBack ? app.goBack : undefined}
        right={
          unread > 0 ? (
            <PressableScale
              accessibilityLabel="Mark all read"
              onPress={app.markAllNotificationsRead}
              hitSlop={8}
            >
              <View
                style={{
                  height: 34,
                  paddingHorizontal: 12,
                  borderRadius: 11,
                  borderWidth: 1,
                  borderColor: C.borderStrong,
                  justifyContent: 'center',
                }}
              >
                <Text style={{ fontFamily: FF.semibold, fontSize: 11.5, color: C.text }}>
                  Mark all read
                </Text>
              </View>
            </PressableScale>
          ) : (
            <Chip label="ALL READ" tone="neutral" />
          )
        }
      />

      <View style={{ gap: 10 * t }}>
        {app.notifications.map((n) => (
          <PressableScale
            key={n.id}
            accessibilityLabel={n.title}
            onPress={() => open(n)}
          >
            <Card radius={15} style={n.unread ? { borderColor: 'rgba(255,255,255,0.13)' } : undefined}>
              <View style={{ flexDirection: 'row', padding: 12 * t, alignItems: 'flex-start' }}>
                <View
                  style={{
                    width: 40 * t,
                    height: 40 * t,
                    borderRadius: 20 * t,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'rgba(255,255,255,0.05)',
                    borderWidth: 1,
                    borderColor: C.border,
                  }}
                >
                  <KindIcon kind={n.kind} size={19 * t} />
                </View>
                <View style={{ flex: 1, marginLeft: 11 * t }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text
                      allowFontScaling={false}
                      numberOfLines={1}
                      style={{
                        flex: 1,
                        fontFamily: FF.bold,
                        fontSize: 13 * t,
                        color: C.text,
                      }}
                    >
                      {n.title}
                    </Text>
                    {n.unread ? (
                      <View
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: C.pink,
                          marginLeft: 6,
                        }}
                      />
                    ) : null}
                  </View>
                  <Text
                    allowFontScaling={false}
                    style={{
                      fontFamily: FF.regular,
                      fontSize: 11.6 * t,
                      lineHeight: 16.6 * t,
                      color: C.sub,
                      marginTop: 3 * t,
                    }}
                  >
                    {n.body}
                  </Text>
                  <Text
                    allowFontScaling={false}
                    style={{
                      fontFamily: FF.medium,
                      fontSize: 10 * t,
                      color: C.dim,
                      marginTop: 5 * t,
                    }}
                  >
                    {n.time}
                  </Text>
                </View>
              </View>
            </Card>
          </PressableScale>
        ))}
      </View>

      <View style={{ height: 14 * t }} />
      <Card radius={14}>
        <View style={{ padding: 12 * t, flexDirection: 'row', alignItems: 'center' }}>
          <Chip label="DEMO" tone="gold" />
          <Text
            allowFontScaling={false}
            style={{
              flex: 1,
              fontFamily: FF.regular,
              fontSize: 11.4 * t,
              lineHeight: 16 * t,
              color: C.sub,
              marginLeft: 9 * t,
            }}
          >
            Notifications in this preview are sample events.
          </Text>
        </View>
      </Card>
    </ScreenScroll>
  );
}
