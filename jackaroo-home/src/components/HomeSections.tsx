import { useEffect, useState } from 'react';
import { Animated, Easing, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { images } from '../assets/images';
import {
  COMING_SOON_GAMES,
  FRIENDS,
  LIVE_GAME,
  NEWS,
  RECENT_MATCHES,
  STORE_ITEMS,
  TOURNAMENTS,
  type GameItem,
} from '../data/demo';
import type { Theme } from '../hooks/useHomeTheme';
import { useApp } from '../state/AppState';
import { FF } from '../theme/fonts';
import { GameCard } from './GameCard';
import {
  IconCheck,
  IconChevronRight,
  IconClock,
  IconCoin,
  IconDiamond,
  IconNews,
  IconTrophyLine,
} from './Icons';
import { PromoSlider, type PromoSlide } from './PromoSlider';
import { PressableScale } from './PressableScale';
import { SheetFrame } from '../jackaroo/SheetFrame';
import { SHORT_CALLS, TABLE_RULES } from '../jackaroo/data';
import { Avatar, C, Card, Chip, SectionTitle } from './ui';

const nf = (n: number) => n.toLocaleString('en-US');

export function DailyRewardsWide({
  th,
  height,
}: {
  th: Theme;
  height: number;
}) {
  const app = useApp();
  const [float] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(float, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(float, {
          toValue: 0,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [float]);

  const claimed = app.dailyClaimed;
  const giftH = Math.round(height * 0.88);
  return (
    <Card
      radius={18}
      style={{
        height,
        backgroundColor: '#D9A84E',
        borderColor: 'rgba(255, 236, 190, 0.6)',
        shadowColor: '#000000',
        shadowOpacity: 0.42,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
      }}
    >
      <LinearGradient
        colors={['#F9E4A8', '#E9BC66', '#BE8A36']}
        start={{ x: 0.05, y: 0 }}
        end={{ x: 0.95, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={['rgba(255,255,255,0.32)', 'rgba(255,255,255,0)']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.62 }}
        style={StyleSheet.absoluteFill}
      />
      <View
        style={{
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          paddingLeft: 16,
          paddingRight: 6,
        }}
      >
        <View style={{ flex: 1, alignItems: 'flex-start' }}>
          <Text
            allowFontScaling={false}
            numberOfLines={1}
            style={{ fontFamily: FF.bold, fontSize: 16.5, color: '#2B1D08' }}
          >
            Daily Rewards
          </Text>
          <Text
            allowFontScaling={false}
            numberOfLines={2}
            style={{
              fontFamily: FF.semibold,
              fontSize: 10.8,
              lineHeight: 14.5,
              color: '#4C3612',
              marginTop: 3,
            }}
          >
            {claimed ? 'Reward collected · +250 coins' : 'Log in daily · claim +250 coins'}
          </Text>
          <PressableScale
            accessibilityLabel={claimed ? 'Claimed' : 'Claim Now'}
            onPress={claimed ? undefined : () => app.navigate('rewards')}
            style={{
              alignSelf: 'flex-start',
              marginTop: 8,
              height: 28,
              borderRadius: 14,
              shadowColor: '#3A2708',
              shadowOpacity: claimed ? 0 : 0.45,
              shadowRadius: 6,
              shadowOffset: { width: 0, height: 3 },
              elevation: claimed ? 0 : 4,
            }}
          >
            <View
              style={{
                height: 28,
                borderRadius: 14,
                paddingHorizontal: 12,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                borderWidth: 1,
                borderColor: claimed ? 'rgba(255,232,176,0.26)' : 'rgba(255,228,166,0.62)',
                backgroundColor: claimed ? 'rgba(26,18,6,0.8)' : undefined,
              }}
            >
              {claimed ? null : (
                <LinearGradient
                  colors={['#33270F', '#1C1408']}
                  start={{ x: 0.2, y: 0 }}
                  end={{ x: 0.8, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />
              )}
              <View style={{ marginRight: 5, zIndex: 2 }}>
                {claimed ? (
                  <IconCheck size={10} color="rgba(255,238,200,0.55)" />
                ) : (
                  <IconCoin size={11} />
                )}
              </View>
              <Text
                allowFontScaling={false}
                style={{
                  fontFamily: FF.bold,
                  fontSize: 11.5,
                  color: claimed ? 'rgba(255,238,200,0.55)' : '#FBE3A4',
                  letterSpacing: 0.2,
                  zIndex: 2,
                }}
              >
                {claimed ? 'Claimed' : 'Claim Now'}
              </Text>
            </View>
          </PressableScale>
        </View>
        <Animated.View
          style={{
            marginLeft: 4,
            transform: [
              {
                translateY: float.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, -5],
                }),
              },
            ],
          }}
        >
          <Image
            source={images.gift}
            resizeMode="contain"
            style={{ width: giftH, height: giftH }}
          />
        </Animated.View>
      </View>
    </Card>
  );
}

export function SliderDailyRow({ th }: { th: Theme }) {
  const t = th.t;
  const app = useApp();
  const sliderH = Math.round(
    Math.max(148 * t, Math.min(th.contentW * 0.46, 186 * t)),
  );
  const dailyH = Math.round(122 * t);

  const slides: PromoSlide[] = [
    {
      tag: 'LIVE NOW',
      tone: 'green',
      title: 'Royal Majlis Championship',
      sub: '8/8 seats · 15,000 prize',
      desc: 'Knockout brackets, big prizes.',
      art: images.tourRoyal,
      onPress: () => app.navigate('tournaments'),
    },
    {
      tag: 'FEATURED',
      tone: 'gold',
      title: 'Desert Gold Frame',
      sub: '8,000 coins · legendary',
      desc: 'Limited gold avatar frame.',
      art: images.storeFrame,
      onPress: () => app.switchTab('store'),
    },
    {
      tag: 'NEW SKIN',
      tone: 'purple',
      title: 'Falcon Knight',
      sub: 'Legendary 3D skin',
      desc: 'Stand out at every table.',
      art: images.storeFalcon,
      onPress: () => app.switchTab('store'),
    },
  ];

  return (
    <View>
      <PromoSlider slides={slides} width={th.contentW} height={sliderH} />
      <View style={{ height: 12 * t }} />
      <DailyRewardsWide th={th} height={dailyH} />
    </View>
  );
}

export function HomeGames({
  th,
  onSeeAll,
}: {
  th: Theme;
  onSeeAll: () => void;
}) {
  const t = th.t;
  const app = useApp();
  const cols = th.contentW >= 620 ? 3 : 2;
  const gap = 10 * t;
  const cardW = (th.contentW - gap * (cols - 1)) / cols;
  const items: GameItem[] = [LIVE_GAME, ...COMING_SOON_GAMES.slice(0, 5)];

  return (
    <View>
      <SectionTitle title="Games" onSeeAll={onSeeAll} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
        {items.map((g) => (
          <GameCard
            key={g.name}
            item={g}
            width={cardW}
            onPress={() =>
              g.live
                ? app.navigate('jackaroo')
                : app.showToast(`${g.name} (${g.category}) is coming soon (demo)`)
            }
          />
        ))}
      </View>
    </View>
  );
}

export function HomeTournaments({
  th,
  onOpen,
}: {
  th: Theme;
  onOpen: (id?: string) => void;
}) {
  const t = th.t;
  const cardW = Math.round(
    (th.kind === 'phone' ? 272 : 336) * (th.kind === 'phone' ? t : Math.min(t, 1.1)),
  );
  const imgH = Math.round(cardW * 0.56);

  return (
    <View>
      <SectionTitle
        title="Tournaments"
        left={<IconTrophyLine size={19} />}
        onSeeAll={() => onOpen()}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginHorizontal: -th.pad }}
        contentContainerStyle={{ paddingHorizontal: th.pad, gap: 11 * t }}
      >
        {TOURNAMENTS.map((tr) => {
          const tone =
            tr.status === 'In progress'
              ? 'green'
              : tr.status === 'Registration open'
                ? 'gold'
                : 'neutral';
          const short =
            tr.status === 'In progress'
              ? 'LIVE'
              : tr.status === 'Registration open'
                ? 'OPEN'
                : 'UPCOMING';
          return (
            <PressableScale
              key={tr.id}
              accessibilityLabel={tr.name}
              onPress={() => onOpen(tr.id)}
              style={{ width: cardW }}
            >
              <Card radius={18}>
                <View style={{ height: imgH }}>
                  <Image
                    source={tr.art}
                    resizeMode="cover"
                    style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }}
                  />
                  <LinearGradient
                    colors={['rgba(10,11,18,0.12)', 'rgba(10,11,18,0.18)', 'rgba(22,24,34,0.96)']}
                    locations={[0, 0.5, 1]}
                    style={StyleSheet.absoluteFill}
                  />
                  <View style={{ position: 'absolute', left: 10, top: 10, flexDirection: 'row', gap: 6 }}>
                    <Chip label={short} tone={tone} />
                  </View>
                  <View style={{ position: 'absolute', right: 10, top: 10 }}>
                    <Chip label="DEMO" tone="cyan" />
                  </View>
                  <View style={{ position: 'absolute', left: 13, right: 13, bottom: 9 }}>
                    <Text
                      allowFontScaling={false}
                      numberOfLines={1}
                      style={{ fontFamily: FF.bold, fontSize: 17.5 * t, color: '#FFFFFF' }}
                    >
                      {tr.name}
                    </Text>
                  </View>
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingHorizontal: 12 * t,
                    paddingVertical: 11 * t,
                    backgroundColor: '#191B25',
                  }}
                >
                  <IconCoin size={16 * t} />
                  <Text
                    allowFontScaling={false}
                    style={{
                      fontFamily: FF.bold,
                      fontSize: 15 * t,
                      color: '#F2D69E',
                      marginLeft: 6,
                    }}
                  >
                    {nf(tr.prize)}
                  </Text>
                  <Text
                    allowFontScaling={false}
                    style={{
                      fontFamily: FF.medium,
                      fontSize: 11 * t,
                      color: C.sub,
                      marginLeft: 9,
                    }}
                  >
                    {tr.filled}/{tr.total}
                  </Text>
                  <View style={{ flex: 1 }} />
                  <Chip
                    label={tr.status === 'In progress' ? 'Spectate' : 'Register'}
                    tone={tr.status === 'In progress' ? 'neutral' : 'gold'}
                  />
                </View>
              </Card>
            </PressableScale>
          );
        })}
      </ScrollView>
    </View>
  );
}

export function FriendsOnline({
  th,
  onOpen,
}: {
  th: Theme;
  onOpen: () => void;
}) {
  const t = th.t;
  return (
    <View>
      <SectionTitle
        title="Friends online"
        right={
          <PressableScale accessibilityLabel="See all friends" onPress={onOpen} hitSlop={10}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={{ fontFamily: FF.semibold, fontSize: 12, color: C.gold }}>
                {FRIENDS.length} friends
              </Text>
              <IconChevronRight size={15} color={C.gold} />
            </View>
          </PressableScale>
        }
      />
      <View style={{ flexDirection: 'row', gap: 8 * t }}>
        {FRIENDS.map((f) => (
          <PressableScale
            key={f.id}
            accessibilityLabel={f.latin}
            onPress={onOpen}
            style={{ flex: 1 }}
          >
            <Card radius={14}>
              <View
                style={{
                  alignItems: 'center',
                  paddingVertical: 11 * t,
                  paddingHorizontal: 4 * t,
                }}
              >
                <View>
                  <Avatar name={f.latin} src={f.avatar} size={44 * t} ring={false} />
                  <View
                    style={{
                      position: 'absolute',
                      right: -1,
                      bottom: -1,
                      width: 12 * t,
                      height: 12 * t,
                      borderRadius: 6 * t,
                      backgroundColor: C.green,
                      borderWidth: 2,
                      borderColor: '#191B25',
                    }}
                  />
                </View>
                <Text
                  allowFontScaling={false}
                  numberOfLines={1}
                  style={{
                    fontFamily: FF.semibold,
                    fontSize: 11.5 * t,
                    color: C.text,
                    marginTop: 6 * t,
                  }}
                >
                  {f.name}
                </Text>
                <Text
                  allowFontScaling={false}
                  numberOfLines={1}
                  style={{
                    fontFamily: FF.medium,
                    fontSize: 9.4 * t,
                    color: C.dim,
                    marginTop: 1,
                  }}
                >
                  Lv {f.level}
                </Text>
              </View>
            </Card>
          </PressableScale>
        ))}
      </View>
    </View>
  );
}

export function NewsSection({ th }: { th: Theme }) {
  const t = th.t;
  const first = NEWS[0];
  const second = NEWS[1];
  const [openNews, setOpenNews] = useState<number | null>(null);
  const activeNews = openNews !== null ? NEWS[openNews] : null;
  return (
    <View>
      <SectionTitle title="News" left={<IconNews size={19} />} />
      <PressableScale accessibilityLabel={`Open ${first.title}`} onPress={() => setOpenNews(0)}>
      <Card radius={18}>
        <View>
          <View
            style={{
              height: Math.min(Math.round((th.contentW * 9) / 16), Math.round(520 * Math.min(t, 1.2))),
              backgroundColor: '#0F111B',
            }}
          >
            <Image
              source={first.art}
              resizeMode="cover"
              style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }}
            />
            <LinearGradient
              colors={['rgba(10,11,18,0.0)', 'rgba(10,11,18,0.02)', 'rgba(10,11,18,0.88)']}
              locations={[0, 0.64, 1]}
              style={StyleSheet.absoluteFill}
            />
            <View style={{ position: 'absolute', left: 11, top: 11 }}>
              <Chip label={first.tag.toUpperCase()} tone="gold" />
            </View>
            <View style={{ position: 'absolute', left: 14, right: 14, bottom: 11 }}>
              <Text
                allowFontScaling={false}
                numberOfLines={1}
                style={{
                  fontFamily: FF.bold,
                  fontSize: 19.5 * Math.min(t, 1.1),
                  color: '#FFFFFF',
                  textShadowColor: 'rgba(0,0,0,0.55)',
                  textShadowRadius: 8,
                  textShadowOffset: { width: 0, height: 2 },
                }}
              >
                {first.title}
              </Text>
            </View>
          </View>
          <View
            style={{
              paddingHorizontal: 13 * t,
              paddingVertical: 10 * t,
              backgroundColor: '#191B25',
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <Text
              allowFontScaling={false}
              numberOfLines={1}
              style={{
                flex: 1,
                fontFamily: FF.regular,
                fontSize: 12 * t,
                color: '#AEB4C6',
              }}
            >
              {first.body}
            </Text>
            <IconChevronRight size={16} color={C.gold} />
          </View>
        </View>
      </Card>
      </PressableScale>

      <View style={{ height: 10 * t }} />
      <PressableScale accessibilityLabel={`Open ${second.title}`} onPress={() => setOpenNews(1)}>
      <Card radius={16}>
        <View style={{ flexDirection: 'row', alignItems: 'center', padding: 10 * t }}>
          <Image
            source={second.art}
            resizeMode="cover"
            style={{ width: 72 * t, height: 72 * t, borderRadius: 12 }}
          />
          <View style={{ flex: 1, marginLeft: 11 * t }}>
            <View style={{ alignSelf: 'flex-start' }}>
              <Chip label={second.tag.toUpperCase()} tone="cyan" />
            </View>
            <Text
              allowFontScaling={false}
              numberOfLines={1}
              style={{
                fontFamily: FF.bold,
                fontSize: 14 * t,
                color: C.text,
                marginTop: 5 * t,
              }}
            >
              {second.title}
            </Text>
            <Text
              allowFontScaling={false}
              numberOfLines={1}
              style={{
                fontFamily: FF.regular,
                fontSize: 11.4 * t,
                color: C.sub,
                marginTop: 2 * t,
              }}
            >
              {second.body}
            </Text>
          </View>
          <IconChevronRight size={16} color={C.gold} />
        </View>
      </Card>
      </PressableScale>

      <SheetFrame
        visible={openNews !== null}
        onClose={() => setOpenNews(null)}
        title={activeNews?.title ?? ''}
        subtitle={activeNews ? `${activeNews.tag} · ${activeNews.meta}` : undefined}
        icon={<IconNews size={19} color="#E7BE7A" />}
      >
        {activeNews ? (
          <View>
            <View
              style={{
                borderRadius: 16,
                overflow: 'hidden',
                borderWidth: 1,
                borderColor: 'rgba(231,190,122,0.28)',
                backgroundColor: '#0E111B',
              }}
            >
              <Image
                source={activeNews.art}
                resizeMode="cover"
                style={{ width: '100%', aspectRatio: 16 / 9 }}
              />
            </View>

            {openNews === 0 ? (
              <View>
                <Text
                  allowFontScaling={false}
                  style={{
                    fontFamily: FF.medium,
                    fontSize: 12,
                    color: '#9CA3B8',
                    marginTop: 11,
                    marginBottom: 9,
                  }}
                >
                  Every card call in one glance.
                </Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  {SHORT_CALLS.map((item) => {
                    const cellW = '31.5%';
                    return (
                      <View
                        key={item.rank}
                        style={{
                          width: cellW,
                          flexGrow: 1,
                          minHeight: 58,
                          paddingVertical: 7,
                          paddingHorizontal: 6,
                          borderRadius: 11,
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: 'rgba(255,255,255,0.03)',
                          borderWidth: 1,
                          borderColor: 'rgba(255,255,255,0.06)',
                        }}
                      >
                        <View
                          style={{
                            minWidth: 26,
                            height: 22,
                            paddingHorizontal: 5,
                            borderRadius: 7,
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: 'rgba(231,190,122,0.11)',
                            borderWidth: 1,
                            borderColor: 'rgba(231,190,122,0.34)',
                          }}
                        >
                          <Text
                            allowFontScaling={false}
                            style={{
                              fontFamily: FF.cinzel,
                              fontSize: item.rank.length >= 3 ? 9 : 11,
                              color: '#F3DCA9',
                            }}
                          >
                            {item.rank}
                          </Text>
                        </View>
                        <Text
                          allowFontScaling={false}
                          numberOfLines={2}
                          style={{
                            marginTop: 4,
                            textAlign: 'center',
                            fontFamily: FF.medium,
                            fontSize: 9.6,
                            lineHeight: 12.6,
                            color: '#C9CEDC',
                          }}
                        >
                          {item.text}
                        </Text>
                      </View>
                    );
                  })}
                </View>

                <View
                  style={{
                    marginTop: 11,
                    borderRadius: 13,
                    borderWidth: 1,
                    borderColor: 'rgba(231,190,122,0.16)',
                    backgroundColor: 'rgba(231,190,122,0.045)',
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                  }}
                >
                  {[TABLE_RULES[0], TABLE_RULES[1], TABLE_RULES[6], TABLE_RULES[4]].map((rule, i, arr) => (
                    <View
                      key={rule.text}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        paddingVertical: 6,
                        borderBottomWidth: i === arr.length - 1 ? 0 : 1,
                        borderBottomColor: 'rgba(255,255,255,0.05)',
                      }}
                    >
                      <Text
                        style={{
                          width: 16,
                          fontFamily: FF.bold,
                          fontSize: 11.5,
                          color: rule.ok ? '#57D9A4' : '#F2837C',
                        }}
                      >
                        {rule.ok ? '✓' : '✕'}
                      </Text>
                      <Text
                        allowFontScaling={false}
                        style={{
                          flex: 1,
                          fontFamily: FF.regular,
                          fontSize: 11.2,
                          lineHeight: 15,
                          color: '#D2D6E2',
                        }}
                      >
                        {rule.text}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            ) : (
              <View style={{ marginTop: 12 }}>
                <Text
                  allowFontScaling={false}
                  style={{
                    fontFamily: FF.medium,
                    fontSize: 12.4,
                    lineHeight: 18,
                    color: '#C6CBD9',
                  }}
                >
                  A private first look at NOIRVALE — built with complete focus over two days.
                </Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 11 }}>
                  {['48-Hour Focused Build', 'Sample Players', 'No Cash Value'].map((label) => (
                    <View
                      key={label}
                      style={{
                        height: 28,
                        paddingHorizontal: 10,
                        borderRadius: 10,
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: 'rgba(231,190,122,0.09)',
                        borderWidth: 1,
                        borderColor: 'rgba(231,190,122,0.26)',
                      }}
                    >
                      <Text style={{ fontFamily: FF.bold, fontSize: 10, letterSpacing: 0.35, color: '#F0DDB4' }}>
                        {label}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>
        ) : null}
      </SheetFrame>
    </View>
  );
}

export function RecentMatches({ th }: { th: Theme }) {
  const t = th.t;
  return (
    <View>
      <SectionTitle title="Recent matches" />
      <Card radius={16}>
        <View style={{ paddingHorizontal: 12 * t }}>
          {RECENT_MATCHES.map((m, i) => (
            <View
              key={i}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 11 * t,
                borderTopWidth: i === 0 ? 0 : 1,
                borderTopColor: 'rgba(255,255,255,0.05)',
              }}
            >
              <View
                style={{
                  width: 34 * t,
                  height: 34 * t,
                  borderRadius: 10 * t,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#33203E',
                  borderWidth: 1,
                  borderColor: 'rgba(240,86,122,0.22)',
                }}
              >
                <Text
                  allowFontScaling={false}
                  style={{ fontFamily: FF.bold, fontSize: 13.5 * t, color: '#F07A96' }}
                >
                  L
                </Text>
              </View>
              <View style={{ flex: 1, marginLeft: 11 * t }}>
                <Text
                  allowFontScaling={false}
                  numberOfLines={1}
                  style={{ fontFamily: FF.bold, fontSize: 13.5 * t, color: C.text }}
                >
                  {m.players}
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 3 * t }}>
                  <IconClock size={11 * t} color={C.dim} />
                  <Text
                    allowFontScaling={false}
                    style={{
                      fontFamily: FF.medium,
                      fontSize: 10.8 * t,
                      color: C.dim,
                      marginLeft: 4 * t,
                    }}
                  >
                    {m.time}
                  </Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <IconCoin size={16 * t} />
                <Text
                  allowFontScaling={false}
                  style={{
                    fontFamily: FF.bold,
                    fontSize: 13.5 * t,
                    color: '#F2D69E',
                    marginLeft: 5 * t,
                  }}
                >
                  {m.stake}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </Card>
    </View>
  );
}

export function FeaturedStore({
  th,
  onOpen,
}: {
  th: Theme;
  onOpen: () => void;
}) {
  const t = th.t;
  const cardW = Math.round(
    (th.kind === 'phone' ? 172 : 198) * (th.kind === 'phone' ? t : Math.min(t, 1.08)),
  );
  return (
    <View>
      <SectionTitle
        title="Featured"
        right={
          <PressableScale accessibilityLabel="Open store" onPress={onOpen} hitSlop={10}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={{ fontFamily: FF.semibold, fontSize: 12, color: C.gold }}>
                Store
              </Text>
              <IconChevronRight size={15} color={C.gold} />
            </View>
          </PressableScale>
        }
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginHorizontal: -th.pad }}
        contentContainerStyle={{ paddingHorizontal: th.pad, gap: 11 * t }}
      >
        {STORE_ITEMS.slice(0, 4).map((item) => (
          <PressableScale
            key={item.id}
            accessibilityLabel={item.name}
            onPress={onOpen}
            style={{ width: cardW }}
          >
            <Card radius={16}>
              <View style={{ padding: 9 * t }}>
                <View
                  style={{
                    width: '100%',
                    height: cardW - 18 * t,
                    borderRadius: 12,
                    overflow: 'hidden',
                    backgroundColor: '#101219',
                  }}
                >
                  {item.art ? (
                    <Image
                      source={item.art}
                      resizeMode="cover"
                      style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }}
                    />
                  ) : null}
                </View>
                <Text
                  allowFontScaling={false}
                  numberOfLines={1}
                  style={{
                    marginTop: 9 * t,
                    fontFamily: FF.bold,
                    fontSize: 13.6 * t,
                    color: C.text,
                  }}
                >
                  {item.name}
                </Text>
                <View
                  style={{
                    height: 24 * t,
                    justifyContent: 'center',
                    marginTop: 2 * t,
                  }}
                >
                  {item.currency === 'iap' ? (
                    <Text
                      allowFontScaling={false}
                      numberOfLines={1}
                      style={{
                        fontFamily: FF.medium,
                        fontSize: 11 * t,
                        color: C.sub,
                      }}
                    >
                      {item.sub}
                    </Text>
                  ) : (
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      {item.currency === 'coins' ? (
                        <IconCoin size={15 * t} />
                      ) : (
                        <IconDiamond size={15 * t} />
                      )}
                      <Text
                        allowFontScaling={false}
                        style={{
                          fontFamily: FF.bold,
                          fontSize: 13 * t,
                          color: '#F2D69E',
                          marginLeft: 5 * t,
                        }}
                      >
                        {nf(item.price ?? 0)}
                      </Text>
                      {item.oldPrice ? (
                        <Text
                          allowFontScaling={false}
                          style={{
                            fontFamily: FF.medium,
                            fontSize: 10.5 * t,
                            color: C.dim,
                            marginLeft: 5 * t,
                            textDecorationLine: 'line-through',
                          }}
                        >
                          {nf(item.oldPrice)}
                        </Text>
                      ) : null}
                    </View>
                  )}
                </View>
              </View>
            </Card>
          </PressableScale>
        ))}
      </ScrollView>
    </View>
  );
}
