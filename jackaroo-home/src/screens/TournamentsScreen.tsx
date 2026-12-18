import { Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  IconCheck,
  IconCoin,
  IconSwords,
  IconUsersLine,
} from '../components/Icons';
import { C, Card, Chip, GoldPill, ScreenScroll, SubHeader } from '../components/ui';
import { TOURNAMENTS } from '../data/demo';
import { useHomeTheme } from '../hooks/useHomeTheme';
import { useApp } from '../state/AppState';
import { FF } from '../theme/fonts';

const nf = (n: number) => n.toLocaleString('en-US');

const GROUPS: ('In progress' | 'Registration open' | 'Upcoming')[] = [
  'In progress',
  'Registration open',
  'Upcoming',
];

export function TournamentsScreen() {
  const th = useHomeTheme();
  const t = th.t;
  const app = useApp();
  const imgH = Math.round(Math.min(th.contentW * 0.46, 214 * t));

  return (
    <ScreenScroll>
      <SubHeader
        title="Tournaments"
        subtitle="Knockouts, cups and weekend blitzes"
        onBack={app.canGoBack ? app.goBack : undefined}
        right={<Chip label={`${TOURNAMENTS.length} EVENTS`} tone="gold" />}
      />

      {GROUPS.map((group) => {
        const list = TOURNAMENTS.filter((x) => x.status === group);
        if (!list.length) return null;
        return (
          <View key={group} style={{ marginBottom: 20 * t }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: 10 * t,
              }}
            >
              <View
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: 4,
                  marginRight: 7,
                  backgroundColor:
                    group === 'In progress'
                      ? C.green
                      : group === 'Registration open'
                        ? C.gold
                        : C.dim,
                }}
              />
              <Text
                allowFontScaling={false}
                style={{ fontFamily: FF.bold, fontSize: 14.5 * t, color: C.text }}
              >
                {group}
              </Text>
            </View>

            {list.map((tr) => {
              const isLive = tr.status === 'In progress';
              const isReg = !!app.registered[tr.id];
              const pct = Math.max(4, Math.round((tr.filled / tr.total) * 100));
              return (
                <Card key={tr.id} radius={18}>
                  <View style={{ height: imgH }}>
                    <Image
                      source={tr.art}
                      resizeMode="cover"
                      style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }}
                    />
                    <LinearGradient
                      colors={['rgba(10,11,18,0.25)', 'rgba(10,11,18,0.35)', 'rgba(22,24,34,0.97)']}
                      locations={[0, 0.45, 1]}
                      style={StyleSheet.absoluteFill}
                    />
                    <View style={{ position: 'absolute', left: 11, top: 11, flexDirection: 'row', gap: 6 }}>
                      <Chip
                        label={tr.status.toUpperCase()}
                        tone={isLive ? 'green' : 'gold'}
                      />
                    </View>
                    <View style={{ position: 'absolute', right: 11, top: 11 }}>
                      <Chip label="DEMO" tone="cyan" />
                    </View>
                    <View style={{ position: 'absolute', left: 13, right: 13, bottom: 10 }}>
                      <Text
                        allowFontScaling={false}
                        numberOfLines={1}
                        style={{ fontFamily: FF.bold, fontSize: 20 * t, color: '#FFFFFF' }}
                      >
                        {tr.name}
                      </Text>
                    </View>
                  </View>

                  <View style={{ padding: 13 * t, backgroundColor: '#191B25' }}>
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <IconSwords size={14 * t} />
                        <Text
                          allowFontScaling={false}
                          style={{
                            fontFamily: FF.semibold,
                            fontSize: 11.8 * t,
                            color: C.sub,
                            marginLeft: 6 * t,
                          }}
                        >
                          {tr.format} · {tr.filled}/{tr.total} seats
                        </Text>
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <IconUsersLine size={14 * t} />
                        <Text
                          allowFontScaling={false}
                          style={{
                            fontFamily: FF.bold,
                            fontSize: 11.8 * t,
                            color: isLive ? '#7BE5BC' : '#F2D69E',
                            marginLeft: 5 * t,
                          }}
                        >
                          {pct}%
                        </Text>
                      </View>
                    </View>

                    <View
                      style={{
                        height: 6 * t,
                        borderRadius: 3 * t,
                        backgroundColor: 'rgba(255,255,255,0.08)',
                        marginTop: 9 * t,
                        overflow: 'hidden',
                      }}
                    >
                      <View
                        style={{
                          width: `${pct}%`,
                          height: '100%',
                          borderRadius: 3 * t,
                          backgroundColor: isLive ? C.green : C.gold,
                        }}
                      />
                    </View>

                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        marginTop: 13 * t,
                      }}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <IconCoin size={16 * t} />
                        <View style={{ marginLeft: 5 * t }}>
                          <Text
                            allowFontScaling={false}
                            style={{ fontFamily: FF.bold, fontSize: 14.5 * t, color: '#F2D69E' }}
                          >
                            {nf(tr.prize)}
                          </Text>
                          <Text
                            allowFontScaling={false}
                            style={{ fontFamily: FF.medium, fontSize: 9.6 * t, color: C.dim }}
                          >
                            Prize pool
                          </Text>
                        </View>
                      </View>
                      <View
                        style={{
                          width: 1,
                          height: 26 * t,
                          backgroundColor: C.borderSoft,
                          marginHorizontal: 14 * t,
                        }}
                      />
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <IconCoin size={16 * t} />
                        <View style={{ marginLeft: 5 * t }}>
                          <Text
                            allowFontScaling={false}
                            style={{ fontFamily: FF.bold, fontSize: 14.5 * t, color: C.text }}
                          >
                            {tr.entry}
                          </Text>
                          <Text
                            allowFontScaling={false}
                            style={{ fontFamily: FF.medium, fontSize: 9.6 * t, color: C.dim }}
                          >
                            Entry
                          </Text>
                        </View>
                      </View>
                      <View style={{ flex: 1 }} />
                      <GoldPill
                        small
                        label={isLive ? 'Spectate' : isReg ? 'Registered' : 'Register'}
                        variant={isLive ? 'outline' : isReg ? 'muted' : 'solid'}
                        icon={isReg ? <IconCheck size={11} color={C.dim} /> : undefined}
                        onPress={() =>
                          isLive
                            ? app.showToast(
                                `${tr.name} is live — joining the spectator gallery (demo)`,
                              )
                            : app.toggleRegister(tr.id)
                        }
                      />
                    </View>
                  </View>
                </Card>
              );
            })}
          </View>
        );
      })}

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
            Registrations are simulated in this preview. Entry fees are virtual coins only.
          </Text>
        </View>
      </Card>
    </ScreenScroll>
  );
}
