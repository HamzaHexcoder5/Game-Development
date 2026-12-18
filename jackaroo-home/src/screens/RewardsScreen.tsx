import { Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { images } from '../assets/images';
import {
  IconCheck,
  IconChevronRight,
  IconCoin,
  IconGift,
  IconTrophy,
} from '../components/Icons';
import { PressableScale } from '../components/PressableScale';
import {
  C,
  Card,
  Chip,
  GoldPill,
  ScreenScroll,
  SectionTitle,
  SubHeader,
} from '../components/ui';
import { TOURNAMENTS } from '../data/demo';
import { useHomeTheme } from '../hooks/useHomeTheme';
import { useApp } from '../state/AppState';
import { FF } from '../theme/fonts';
import { eventOrigin } from '../utils/coinTarget';

const DAYS = [
  { day: 1, coins: 50 },
  { day: 2, coins: 75 },
  { day: 3, coins: 100 },
  { day: 4, coins: 250 },
  { day: 5, coins: 400 },
  { day: 6, coins: 600 },
  { day: 7, coins: 1000 },
];

const CLAIMS = [
  { day: 3, coins: 100, when: 'Yesterday' },
  { day: 2, coins: 75, when: '2 days ago' },
  { day: 1, coins: 50, when: '3 days ago' },
];

export function RewardsScreen() {
  const th = useHomeTheme();
  const t = th.t;
  const app = useApp();
  const today = app.dailyStreak;
  const done = today - (app.dailyClaimed ? 0 : 1);

  return (
    <ScreenScroll>
      <SubHeader
        title="Rewards"
        subtitle="Daily streak & table bonuses"
        onBack={app.canGoBack ? app.goBack : undefined}
        right={<Chip label={`DAY ${today} STREAK`} tone="gold" />}
      />

      <Card radius={20}>
        <LinearGradient
          colors={['rgba(231,190,122,0.18)', 'rgba(231,190,122,0.04)', 'rgba(231,190,122,0)']}
          locations={[0, 0.55, 1]}
          style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '100%' }}
        />
        <View style={{ padding: 15 * t }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Image
              source={images.gift}
              resizeMode="contain"
              style={{ width: 82 * t, height: 72 * t }}
            />
            <View style={{ flex: 1, marginLeft: 12 * t }}>
              <Text
                allowFontScaling={false}
                style={{ fontFamily: FF.bold, fontSize: 20 * t, color: C.text }}
              >
                Daily Reward
              </Text>
              <Text
                allowFontScaling={false}
                style={{
                  fontFamily: FF.medium,
                  fontSize: 11.8 * t,
                  lineHeight: 16 * t,
                  color: C.sub,
                  marginTop: 2 * t,
                }}
              >
                Keep your streak alive and unlock bigger chests.
              </Text>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginTop: 10 * t,
                }}
              >
                <View
                  style={{
                    flex: 1,
                    height: 6 * t,
                    borderRadius: 3 * t,
                    backgroundColor: 'rgba(255,255,255,0.08)',
                    overflow: 'hidden',
                  }}
                >
                  <LinearGradient
                    colors={['#F3D998', '#E2B366', '#C08E42']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={{
                      width: `${Math.round((done / 7) * 100)}%`,
                      height: '100%',
                      borderRadius: 3 * t,
                    }}
                  />
                </View>
                <Text
                  allowFontScaling={false}
                  style={{
                    fontFamily: FF.bold,
                    fontSize: 11 * t,
                    color: '#F2D69E',
                    marginLeft: 8 * t,
                  }}
                >
                  {done}/7
                </Text>
              </View>
            </View>
          </View>

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginTop: 14 * t,
              paddingTop: 12 * t,
              borderTopWidth: 1,
              borderTopColor: C.borderSoft,
            }}
          >
            <View style={{ flex: 1 }}>
              <Text
                allowFontScaling={false}
                style={{ fontFamily: FF.semibold, fontSize: 12.8 * t, color: C.text }}
              >
                {app.dailyClaimed ? 'Reward collected' : 'Today’s reward is ready'}
              </Text>
              <Text
                allowFontScaling={false}
                style={{
                  fontFamily: FF.medium,
                  fontSize: 11 * t,
                  color: C.sub,
                  marginTop: 1,
                }}
              >
                +250 coins added to your balance
              </Text>
            </View>
            <GoldPill
              label={app.dailyClaimed ? 'Claimed' : 'Claim 250'}
              variant={app.dailyClaimed ? 'muted' : 'solid'}
              icon={
                app.dailyClaimed ? (
                  <IconCheck size={13} color={C.dim} />
                ) : (
                  <IconCoin size={14} />
                )
              }
              onPress={app.dailyClaimed ? undefined : (e) => app.claimDaily(eventOrigin(e), true)}
            />
          </View>
        </View>
      </Card>

      <View style={{ height: 20 * t }} />
      <SectionTitle title="Weekly streak" left={<IconGift size={18} />} />
      <Card radius={18}>
        <View style={{ flexDirection: 'row', gap: 6 * t, padding: 11 * t }}>
          {DAYS.map((d) => {
            const past = d.day < today || (d.day === today && app.dailyClaimed);
            const isToday = d.day === today;
            return (
              <View
                key={d.day}
                style={{
                  flex: 1,
                  borderRadius: 12,
                  alignItems: 'center',
                  paddingVertical: 9 * t,
                  overflow: 'hidden',
                  borderWidth: 1,
                  borderColor: isToday
                    ? 'rgba(231,190,122,0.8)'
                    : past
                      ? 'rgba(231,190,122,0.3)'
                      : C.border,
                  backgroundColor: isToday
                    ? 'rgba(231,190,122,0.14)'
                    : 'rgba(255,255,255,0.03)',
                  opacity: d.day > today ? 0.55 : 1,
                }}
              >
                {isToday ? (
                  <LinearGradient
                    colors={['rgba(255,227,168,0.24)', 'rgba(255,227,168,0)']}
                    style={StyleSheet.absoluteFill}
                  />
                ) : null}
                <Text
                  allowFontScaling={false}
                  style={{
                    fontFamily: FF.bold,
                    fontSize: 8.8 * t,
                    color: isToday ? '#F2D69E' : C.dim,
                    letterSpacing: 0.4,
                  }}
                >
                  DAY {d.day}
                </Text>
                <View style={{ height: 24 * t, justifyContent: 'center' }}>
                  {past ? (
                    <IconCheck size={16 * t} color={C.gold} />
                  ) : (
                    <IconCoin size={18 * t} />
                  )}
                </View>
                <Text
                  allowFontScaling={false}
                  numberOfLines={1}
                  style={{
                    fontFamily: FF.bold,
                    fontSize: 9.6 * t,
                    color: isToday ? '#F2D69E' : C.sub,
                  }}
                >
                  {d.coins}
                </Text>
              </View>
            );
          })}
        </View>
      </Card>

      <View style={{ height: 20 * t }} />
      <SectionTitle title="Bonus rewards" left={<IconTrophy size={18} />} />
      <View style={{ gap: 10 * t }}>
        {TOURNAMENTS.filter((x) => x.status !== 'In progress').map((tr) => (
          <PressableScale
            key={tr.id}
            accessibilityLabel={tr.name}
            onPress={() => app.navigate('tournaments')}
          >
            <Card radius={15}>
              <View style={{ flexDirection: 'row', alignItems: 'center', padding: 10 * t }}>
                <Image
                  source={tr.art}
                  resizeMode="cover"
                  style={{ width: 54 * t, height: 54 * t, borderRadius: 12 }}
                />
                <View style={{ flex: 1, marginLeft: 11 * t }}>
                  <Text
                    allowFontScaling={false}
                    style={{ fontFamily: FF.bold, fontSize: 13.6 * t, color: C.text }}
                  >
                    {tr.name}
                  </Text>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      marginTop: 3 * t,
                    }}
                  >
                    <IconCoin size={14 * t} />
                    <Text
                      allowFontScaling={false}
                      style={{
                        fontFamily: FF.bold,
                        fontSize: 12.6 * t,
                        color: '#F2D69E',
                        marginLeft: 5 * t,
                      }}
                    >
                      {tr.prize.toLocaleString('en-US')}
                    </Text>
                    <Text
                      allowFontScaling={false}
                      style={{
                        fontFamily: FF.medium,
                        fontSize: 10.8 * t,
                        color: C.dim,
                        marginLeft: 6 * t,
                      }}
                    >
                      prize pool
                    </Text>
                  </View>
                </View>
                <IconChevronRight size={17} color={C.dim} />
              </View>
            </Card>
          </PressableScale>
        ))}
      </View>

      <View style={{ height: 20 * t }} />
      <SectionTitle title="Recent claims" />
      <Card radius={18}>
        <View style={{ paddingHorizontal: 12 * t }}>
          {CLAIMS.map((c, i) => (
            <View
              key={c.day}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 11 * t,
                borderTopWidth: i === 0 ? 0 : 1,
                borderTopColor: C.borderSoft,
              }}
            >
              <View
                style={{
                  width: 32 * t,
                  height: 32 * t,
                  borderRadius: 16 * t,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: 'rgba(73,214,155,0.12)',
                  borderWidth: 1,
                  borderColor: 'rgba(73,214,155,0.3)',
                }}
              >
                <IconCheck size={14 * t} color="#7BE5BC" />
              </View>
              <View style={{ flex: 1, marginLeft: 10 * t }}>
                <Text
                  allowFontScaling={false}
                  style={{ fontFamily: FF.semibold, fontSize: 12.8 * t, color: C.text }}
                >
                  Day {c.day} reward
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
                  {c.when}
                </Text>
              </View>
              <Text
                allowFontScaling={false}
                style={{ fontFamily: FF.bold, fontSize: 12.8 * t, color: '#F2D69E' }}
              >
                +{c.coins}
              </Text>
            </View>
          ))}
        </View>
      </Card>
    </ScreenScroll>
  );
}
