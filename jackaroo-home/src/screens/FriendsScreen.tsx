import { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import {
  IconCheck,
  IconFriends,
  IconMessage,
  IconProfile,
  IconSearch,
} from '../components/Icons';
import { PressableScale } from '../components/PressableScale';
import {
  Avatar,
  C,
  Card,
  Chip,
  EmptyState,
  GoldPill,
  ScreenScroll,
  SubHeader,
} from '../components/ui';
import { FRIEND_REQUEST, FRIENDS, SUGGESTED_PLAYERS } from '../data/demo';
import { useHomeTheme } from '../hooks/useHomeTheme';
import { useApp } from '../state/AppState';
import { FF } from '../theme/fonts';

type Tab = 'friends' | 'requests' | 'find';

function SegTab({
  label,
  active,
  onPress,
  badge,
  t,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  badge?: number;
  t: number;
}) {
  return (
    <PressableScale accessibilityLabel={label} onPress={onPress}>
      <View
        style={{
          height: 38 * t,
          paddingHorizontal: 14 * t,
          borderRadius: 12,
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: active ? '#232637' : 'rgba(255,255,255,0.03)',
          borderWidth: 1,
          borderColor: active ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.05)',
        }}
      >
        <Text
          allowFontScaling={false}
          style={{
            fontFamily: active ? FF.bold : FF.semibold,
            fontSize: 12.8 * t,
            color: active ? '#F3F4F8' : '#9AA1B5',
          }}
        >
          {label}
        </Text>
        {badge ? (
          <View
            style={{
              marginLeft: 6 * t,
              minWidth: 18 * t,
              height: 18 * t,
              borderRadius: 9 * t,
              paddingHorizontal: 5 * t,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: C.pink,
            }}
          >
            <Text
              allowFontScaling={false}
              style={{ fontFamily: FF.bold, fontSize: 10 * t, color: '#FFFFFF' }}
            >
              {badge}
            </Text>
          </View>
        ) : null}
      </View>
    </PressableScale>
  );
}

export function FriendsScreen() {
  const th = useHomeTheme();
  const t = th.t;
  const app = useApp();
  const [tab, setTab] = useState<Tab>('friends');
  const [query, setQuery] = useState('');
  const pendingReq = app.requestState === 'pending' ? 1 : 0;

  const list = SUGGESTED_PLAYERS.filter(
    (p) =>
      !query.trim() ||
      p.latin.toLowerCase().includes(query.trim().toLowerCase()) ||
      p.handle.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <ScreenScroll>
      <SubHeader
        title="Friends"
        subtitle={`${FRIENDS.length} friends`}
        icon={<IconFriends size={22} />}
        onBack={app.canGoBack ? app.goBack : undefined}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginHorizontal: -th.pad, marginBottom: 14 * t }}
        contentContainerStyle={{ paddingHorizontal: th.pad, gap: 8 * t }}
      >
        <SegTab
          label="Friends"
          active={tab === 'friends'}
          onPress={() => setTab('friends')}
          t={t}
        />
        <SegTab
          label="Requests"
          active={tab === 'requests'}
          onPress={() => setTab('requests')}
          badge={pendingReq}
          t={t}
        />
        <PressableScale accessibilityLabel="Find players" onPress={() => setTab('find')}>
          <View
            style={{
              height: 38 * t,
              paddingHorizontal: 14 * t,
              borderRadius: 12,
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: tab === 'find' ? '#232637' : 'rgba(255,255,255,0.03)',
              borderWidth: 1,
              borderColor:
                tab === 'find' ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.05)',
            }}
          >
            <IconSearch size={15 * t} color={tab === 'find' ? '#F3F4F8' : '#9AA1B5'} />
            <Text
              allowFontScaling={false}
              style={{
                marginLeft: 6 * t,
                fontFamily: tab === 'find' ? FF.bold : FF.semibold,
                fontSize: 12.8 * t,
                color: tab === 'find' ? '#F3F4F8' : '#9AA1B5',
              }}
            >
              Find players
            </Text>
          </View>
        </PressableScale>
      </ScrollView>

      {tab === 'friends' ? (
        <Card radius={18}>
          <View style={{ paddingHorizontal: 12 * t }}>
            {FRIENDS.map((f, i) => (
              <View
                key={f.id}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingVertical: 12 * t,
                  borderTopWidth: i === 0 ? 0 : 1,
                  borderTopColor: C.borderSoft,
                }}
              >
                <View>
                  <Avatar name={f.latin} src={f.avatar} size={48 * t} ring={false} />
                  <View
                    style={{
                      position: 'absolute',
                      right: -1,
                      bottom: -1,
                      width: 12 * t,
                      height: 12 * t,
                      borderRadius: 6 * t,
                      backgroundColor: f.online ? C.green : C.dim,
                      borderWidth: 2,
                      borderColor: '#191B25',
                    }}
                  />
                </View>
                <View style={{ flex: 1, marginLeft: 11 * t }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text
                      allowFontScaling={false}
                      numberOfLines={1}
                      style={{
                        fontFamily: FF.bold,
                        fontSize: 14.5 * t,
                        color: C.text,
                      }}
                    >
                      {f.name}
                    </Text>
                    <View style={{ marginLeft: 6 * t }}>
                      <Chip label="Demo" tone="cyan" />
                    </View>
                    {f.mutual > 0 ? (
                      <View
                        style={{
                          marginLeft: 5 * t,
                          minWidth: 18 * t,
                          height: 18 * t,
                          borderRadius: 9 * t,
                          paddingHorizontal: 5 * t,
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: C.pink,
                        }}
                      >
                        <Text
                          allowFontScaling={false}
                          style={{ fontFamily: FF.bold, fontSize: 9.6 * t, color: '#fff' }}
                        >
                          {f.mutual}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  <Text
                    allowFontScaling={false}
                    numberOfLines={1}
                    style={{
                      fontFamily: FF.medium,
                      fontSize: 11.4 * t,
                      color: C.sub,
                      marginTop: 3 * t,
                    }}
                  >
                    {f.handle} · Lv. {f.level} · {f.region}
                  </Text>
                </View>
                <PressableScale
                  accessibilityLabel={`Chat with ${f.latin}`}
                  onPress={() => {
                    app.markThreadRead(f.id);
                    app.openChat(f.id);
                  }}
                  style={{ marginLeft: 8 * t }}
                >
                  <View
                    style={{
                      width: 42 * t,
                      height: 38 * t,
                      borderRadius: 12,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: '#5B4B9E',
                      borderWidth: 1,
                      borderColor: 'rgba(255,255,255,0.14)',
                    }}
                  >
                    <IconMessage size={19 * t} color="#F1EEFF" />
                  </View>
                </PressableScale>
                <PressableScale
                  accessibilityLabel={`View ${f.latin} profile`}
                  onPress={() =>
                    app.showToast(`${f.name} · Lv. ${f.level} · ${f.region} (demo profile)`)
                  }
                  style={{ marginLeft: 7 * t }}
                >
                  <View
                    style={{
                      width: 42 * t,
                      height: 38 * t,
                      borderRadius: 12,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: 'rgba(255,255,255,0.045)',
                      borderWidth: 1,
                      borderColor: 'rgba(255,255,255,0.13)',
                    }}
                  >
                    <IconProfile size={19 * t} color="#D5D8E3" />
                  </View>
                </PressableScale>
              </View>
            ))}
          </View>
        </Card>
      ) : null}

      {tab === 'requests' ? (
        pendingReq ? (
          <Card radius={18}>
            <View style={{ padding: 13 * t, flexDirection: 'row', alignItems: 'center' }}>
              <Avatar
                name={FRIEND_REQUEST.latin}
                src={FRIEND_REQUEST.avatar}
                size={48 * t}
                ring={false}
              />
              <View style={{ flex: 1, marginLeft: 11 * t }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text
                    allowFontScaling={false}
                    style={{ fontFamily: FF.bold, fontSize: 14.5 * t, color: C.text }}
                  >
                    {FRIEND_REQUEST.name}
                  </Text>
                  <View style={{ marginLeft: 6 * t }}>
                    <Chip label="Demo" tone="cyan" />
                  </View>
                </View>
                <Text
                  allowFontScaling={false}
                  style={{
                    fontFamily: FF.medium,
                    fontSize: 11.4 * t,
                    color: C.sub,
                    marginTop: 3 * t,
                  }}
                >
                  {FRIEND_REQUEST.handle} · Lv. {FRIEND_REQUEST.level} · {FRIEND_REQUEST.region}
                </Text>
                <View style={{ flexDirection: 'row', gap: 8 * t, marginTop: 9 * t }}>
                  <GoldPill
                    small
                    label="Accept"
                    icon={<IconCheck size={11} color="#2A1C07" />}
                    onPress={() => app.respondRequest(true)}
                  />
                  <GoldPill
                    small
                    label="Decline"
                    variant="outline"
                    onPress={() => app.respondRequest(false)}
                  />
                </View>
              </View>
            </View>
          </Card>
        ) : (
          <EmptyState
            title={
              app.requestState === 'accepted'
                ? 'Request accepted'
                : 'No pending requests'
            }
            body={
              app.requestState === 'accepted'
                ? 'خالد is now on your friends list (demo).'
                : 'New friend requests will appear here.'
            }
            icon={<IconFriends size={42} />}
          />
        )
      ) : null}

      {tab === 'find' ? (
        <View>
          <View
            style={{
              height: 44 * t,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: C.border,
              backgroundColor: 'rgba(255,255,255,0.04)',
              paddingHorizontal: 12 * t,
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: 12 * t,
            }}
          >
            <IconSearch size={17 * t} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search by name or @handle"
              placeholderTextColor={C.dim}
              style={{
                flex: 1,
                marginLeft: 8 * t,
                fontFamily: FF.medium,
                fontSize: 13 * t,
                color: C.text,
                padding: 0,
              }}
            />
          </View>
          <View style={{ gap: 10 * t }}>
            {list.map((p) => (
              <Card key={p.id} radius={15}>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    padding: 11 * t,
                  }}
                >
                  <Avatar name={p.latin} src={p.avatar} size={42 * t} ring={false} />
                  <View style={{ flex: 1, marginLeft: 10 * t }}>
                    <Text
                      allowFontScaling={false}
                      style={{ fontFamily: FF.bold, fontSize: 13.8 * t, color: C.text }}
                    >
                      {p.name} <Text style={{ color: C.sub }}>· {p.latin}</Text>
                    </Text>
                    <Text
                      allowFontScaling={false}
                      style={{
                        fontFamily: FF.medium,
                        fontSize: 11 * t,
                        color: C.sub,
                        marginTop: 2 * t,
                      }}
                    >
                      {p.handle} · Lv. {p.level} · {p.region}
                    </Text>
                  </View>
                  <GoldPill
                    small
                    variant="outline"
                    label="Add"
                    onPress={() => app.showToast(`Friend request sent to ${p.latin} (demo)`)}
                  />
                </View>
              </Card>
            ))}
            {list.length === 0 ? (
              <EmptyState
                title="No players found"
                body="Try a different name or handle."
                icon={<IconSearch size={38} />}
              />
            ) : null}
          </View>
        </View>
      ) : null}
    </ScreenScroll>
  );
}
