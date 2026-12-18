import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  IconCoin,
  IconCrown,
  IconTrophyLine,
  IconTrendDown,
  IconTrendUp,
} from '../components/Icons';
import { PressableScale } from '../components/PressableScale';
import { Avatar, C, Card, Chip, ScreenScroll, SectionTitle, SubHeader } from '../components/ui';
import {
  LEADERBOARD,
  LEADERBOARD_ALLTIME,
  LEADERBOARD_FRIENDS,
  type LeaderRow,
} from '../data/demo';
import { useHomeTheme } from '../hooks/useHomeTheme';
import { useApp } from '../state/AppState';
import { FF } from '../theme/fonts';

type Board = 'weekly' | 'alltime' | 'friends';

const BOARDS: { key: Board; label: string; rows: LeaderRow[] }[] = [
  { key: 'weekly', label: 'Weekly', rows: LEADERBOARD },
  { key: 'alltime', label: 'All time', rows: LEADERBOARD_ALLTIME },
  { key: 'friends', label: 'Friends', rows: LEADERBOARD_FRIENDS },
];

const TONES = ['#7E8698', '#C9A25B', '#A8744E', '#6F7796', '#8A6A32'];

function Move({ n, t }: { n?: number; t: number }) {
  if (!n) {
    return (
      <Text
        allowFontScaling={false}
        style={{ fontFamily: FF.bold, fontSize: 10.5 * t, color: C.dim }}
      >
        –
      </Text>
    );
  }
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {n > 0 ? <IconTrendUp size={12 * t} /> : <IconTrendDown size={12 * t} />}
      <Text
        allowFontScaling={false}
        style={{
          fontFamily: FF.bold,
          fontSize: 10.5 * t,
          color: n > 0 ? C.green : C.pink,
          marginLeft: 2 * t,
        }}
      >
        {Math.abs(n)}
      </Text>
    </View>
  );
}

export function LeaderboardsScreen() {
  const th = useHomeTheme();
  const t = th.t;
  const app = useApp();
  const [board, setBoard] = useState<Board>('weekly');
  const rows = BOARDS.find((b) => b.key === board)?.rows ?? LEADERBOARD;

  const [first, second, third] = rows;
  const rest = rows.filter((r) => r.rank > 3);
  const you = rows.find((r) => r.you);

  const podium = [
    { p: second, place: 2, tone: TONES[1] },
    { p: first, place: 1, tone: TONES[0] },
    { p: third, place: 3, tone: TONES[2] },
  ];

  return (
    <ScreenScroll>
      <SubHeader
        title="Leaderboards"
        subtitle="Compete for the top of the Majlis"
        onBack={app.canGoBack ? app.goBack : undefined}
        right={<Chip label="SEASON 4" tone="gold" />}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginHorizontal: -th.pad, marginBottom: 14 * t }}
        contentContainerStyle={{ paddingHorizontal: th.pad, gap: 8 * t }}
      >
        {BOARDS.map((b) => {
          const active = board === b.key;
          return (
            <PressableScale
              key={b.key}
              accessibilityLabel={`Board ${b.label}`}
              onPress={() => setBoard(b.key)}
            >
              <View
                style={{
                  height: 38 * t,
                  paddingHorizontal: 16 * t,
                  borderRadius: 12,
                  justifyContent: 'center',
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
                  {b.label}
                </Text>
              </View>
            </PressableScale>
          );
        })}
      </ScrollView>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-end',
          gap: 8 * t,
          marginBottom: 14 * t,
        }}
      >
        {podium.map(({ p, place, tone }) => (
          <View key={`${board}-${p.name}`} style={{ flex: 1 }}>
            <Card
              radius={18}
              style={place === 1 ? { borderColor: 'rgba(231,190,122,0.45)' } : undefined}
            >
              {place === 1 ? (
                <LinearGradient
                  colors={['rgba(231,190,122,0.28)', 'rgba(231,190,122,0.07)', 'rgba(25,27,37,0)']}
                  locations={[0, 0.55, 1]}
                  style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '100%' }}
                />
              ) : null}
              <View
                style={{
                  alignItems: 'center',
                  paddingTop: place === 1 ? 31 * t : 16 * t,
                  paddingBottom: 12 * t,
                  paddingHorizontal: 5 * t,
                }}
              >
                {place === 1 ? (
                  <View style={{ position: 'absolute', top: 6 * t }}>
                    <IconCrown size={22 * t} />
                  </View>
                ) : null}
                <Avatar
                  name={p.name}
                  src={p.avatar}
                  size={place === 1 ? 58 * t : 46 * t}
                  tone={tone}
                  ring={place === 1}
                />
                <Text
                  allowFontScaling={false}
                  numberOfLines={1}
                  style={{
                    fontFamily: FF.bold,
                    fontSize: 12.6 * t,
                    color: p.you ? '#F2D69E' : C.text,
                    marginTop: 7 * t,
                  }}
                >
                  {p.name}
                </Text>
                {p.you ? (
                  <Text
                    allowFontScaling={false}
                    style={{
                      fontFamily: FF.bold,
                      fontSize: 8.6 * t,
                      color: C.cyan,
                      letterSpacing: 0.5,
                      marginTop: 1 * t,
                    }}
                  >
                    YOU
                  </Text>
                ) : null}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginTop: 4 * t,
                  }}
                >
                  <IconTrophyLine size={place === 1 ? 14 * t : 12 * t} />
                  <Text
                    allowFontScaling={false}
                    style={{
                      fontFamily: FF.bold,
                      fontSize: (place === 1 ? 18 : 14.5) * t,
                      color: '#F2D69E',
                      marginLeft: 4 * t,
                    }}
                  >
                    {p.points.toLocaleString('en-US')}
                  </Text>
                </View>
                <Text
                  allowFontScaling={false}
                  style={{
                    fontFamily: FF.medium,
                    fontSize: 10 * t,
                    color: C.dim,
                    marginTop: 1,
                  }}
                >
                  {p.wins} wins
                </Text>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginTop: 6 * t,
                    gap: 6 * t,
                  }}
                >
                  <View
                    style={{
                      width: 22 * t,
                      height: 22 * t,
                      borderRadius: 11 * t,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor:
                        place === 1 ? 'rgba(231,190,122,0.22)' : 'rgba(255,255,255,0.06)',
                      borderWidth: 1,
                      borderColor:
                        place === 1 ? 'rgba(231,190,122,0.55)' : C.border,
                    }}
                  >
                    <Text
                      allowFontScaling={false}
                      style={{
                        fontFamily: FF.bold,
                        fontSize: 10.8 * t,
                        color: place === 1 ? '#F2D69E' : C.sub,
                      }}
                    >
                      {place}
                    </Text>
                  </View>
                  <Move n={p.move} t={t} />
                </View>
              </View>
            </Card>
          </View>
        ))}
      </View>

      {you ? (
        <Card radius={15} style={{ borderColor: 'rgba(231,190,122,0.32)', marginBottom: 16 * t }}>
          <LinearGradient
            colors={['rgba(231,190,122,0.12)', 'rgba(231,190,122,0)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
          />
          <View style={{ flexDirection: 'row', alignItems: 'center', padding: 12 * t }}>
            <View
              style={{
                width: 30 * t,
                height: 30 * t,
                borderRadius: 15 * t,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'rgba(231,190,122,0.18)',
                borderWidth: 1,
                borderColor: 'rgba(231,190,122,0.5)',
              }}
            >
              <Text
                allowFontScaling={false}
                style={{ fontFamily: FF.bold, fontSize: 12 * t, color: '#F2D69E' }}
              >
                {you.rank}
              </Text>
            </View>
            <View style={{ marginLeft: 9 * t }}>
              <Avatar name={you.name} src={you.avatar} size={38 * t} tone="#C9A25B" />
            </View>
            <View style={{ flex: 1, marginLeft: 10 * t }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text
                  allowFontScaling={false}
                  style={{ fontFamily: FF.bold, fontSize: 13.6 * t, color: C.text }}
                >
                  Hamza88
                </Text>
                <View style={{ marginLeft: 6 * t }}>
                  <Chip label="YOU" tone="cyan" />
                </View>
              </View>
              <Text
                allowFontScaling={false}
                style={{
                  fontFamily: FF.medium,
                  fontSize: 10.8 * t,
                  color: C.sub,
                  marginTop: 2 * t,
                }}
              >
                Your position · {you.wins} wins
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <IconCoin size={14 * t} />
                <Text
                  allowFontScaling={false}
                  style={{
                    fontFamily: FF.bold,
                    fontSize: 15 * t,
                    color: '#F2D69E',
                    marginLeft: 5 * t,
                  }}
                >
                  {you.points.toLocaleString('en-US')}
                </Text>
              </View>
              <View style={{ marginTop: 3 * t }}>
                <Move n={you.move} t={t} />
              </View>
            </View>
          </View>
        </Card>
      ) : null}

      <SectionTitle title="Rankings" size={15} />
      <Card radius={16}>
        <View style={{ paddingHorizontal: 12 * t }}>
          {rest.map((p, i) => (
            <View
              key={`${board}-${p.name}`}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 11.5 * t,
                borderTopWidth: i === 0 ? 0 : 1,
                borderTopColor: C.borderSoft,
              }}
            >
              <Text
                allowFontScaling={false}
                style={{
                  width: 22 * t,
                  fontFamily: FF.bold,
                  fontSize: 14 * t,
                  color: C.sub,
                }}
              >
                {p.rank}
              </Text>
              <View style={{ width: 28 * t }}>
                <Move n={p.move} t={t} />
              </View>
              <Avatar name={p.name} src={p.avatar} size={38 * t} tone={TONES[3]} ring={false} />
              <View style={{ flex: 1, marginLeft: 10 * t }}>
                <Text
                  allowFontScaling={false}
                  style={{
                    fontFamily: FF.semibold,
                    fontSize: 13.4 * t,
                    color: p.you ? '#F2D69E' : C.text,
                  }}
                >
                  {p.name}
                </Text>
                <Text
                  allowFontScaling={false}
                  style={{
                    fontFamily: FF.medium,
                    fontSize: 10.6 * t,
                    color: C.dim,
                    marginTop: 1,
                  }}
                >
                  {p.wins} wins
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text
                  allowFontScaling={false}
                  style={{ fontFamily: FF.bold, fontSize: 15.5 * t, color: '#F2D69E' }}
                >
                  {p.points.toLocaleString('en-US')}
                </Text>
                <Text
                  allowFontScaling={false}
                  style={{ fontFamily: FF.medium, fontSize: 9.6 * t, color: C.dim }}
                >
                  points
                </Text>
              </View>
            </View>
          ))}
        </View>
      </Card>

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
            Leaderboard entries are sample players for this demonstration build.
          </Text>
        </View>
      </Card>
    </ScreenScroll>
  );
}
