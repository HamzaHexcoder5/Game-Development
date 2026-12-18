import { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Hero } from '../components/Hero';
import {
  FeaturedStore,
  FriendsOnline,
  HomeGames,
  HomeTournaments,
  NewsSection,
  RecentMatches,
  SliderDailyRow,
} from '../components/HomeSections';
import { QuickTiles } from '../components/QuickTiles';
import { RoomsSection } from '../components/RoomsSection';
import { TopBar } from '../components/TopBar';
import { Reveal } from '../components/ui';
import { useHomeTheme } from '../hooks/useHomeTheme';
import { useApp } from '../state/AppState';

let homeEnteredOnce = false;

export default function HomeScreen() {
  const [instant] = useState(() => homeEnteredOnce);
  useEffect(() => {
    homeEnteredOnce = true;
  }, []);

  const th = useHomeTheme();
  const t = th.t;
  const app = useApp();
  const [headerH, setHeaderH] = useState(0);
  const topPad = (headerH || th.topInset + 64 * t) + 6 * t;

  const onHeaderLayout = (e: LayoutChangeEvent) => {
    const h = e.nativeEvent.layout.height;
    if (h > 0 && Math.abs(h - headerH) > 0.5) setHeaderH(h);
  };

  const topbar = (
    <TopBar
      th={th}
      coins={app.coins}
      diamonds={app.diamonds}
      unread={app.unreadNotifications}
      onPressBell={() => app.navigate('notifications')}
      onPressGear={() => app.navigate('settings')}
      onPressProfile={() => app.switchTab('profile')}
      onPressPlus={() => app.switchTab('store')}
    />
  );

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        style={StyleSheet.absoluteFill}
        contentContainerStyle={{
          paddingTop: topPad,
          paddingBottom: th.nav.Hn + th.bottomInset + 26 * t,
          paddingHorizontal: th.pad,
        }}
        showsVerticalScrollIndicator={false}
        bounces={false}
        overScrollMode="never"
      >
        <View style={{ marginHorizontal: -th.pad, alignItems: 'center' }}>
          <Hero w={th.W} h={th.H} onPlay={() => app.navigate('jackaroo')} intro={!instant} />
        </View>

        <Reveal delay={30} instant={instant}>
          <View style={{ height: 18 * t }} />
          <QuickTiles
            th={th}
            onPress={(k) => {
              if (k === 'tournaments') app.navigate('tournaments');
              else if (k === 'rewards') app.navigate('rewards');
              else if (k === 'store') app.switchTab('store');
              else if (k === 'friends') app.navigate('friends');
              else app.navigate('leaderboards');
            }}
          />
        </Reveal>

        <Reveal delay={80} instant={instant}>
          <View style={{ height: 16 * t }} />
          <SliderDailyRow th={th} />
        </Reveal>

        <Reveal delay={130} instant={instant}>
          <View style={{ height: 24 * t }} />
          <HomeGames th={th} onSeeAll={() => app.switchTab('games')} />
        </Reveal>

        <Reveal delay={170} instant={instant}>
          <View style={{ height: 24 * t }} />
          <RoomsSection
            th={th}
            onSeeAll={() => app.navigate('jackaroo')}
            onPressRoom={() => app.navigate('jackaroo')}
          />
        </Reveal>

        <Reveal delay={210} instant={instant}>
          <View style={{ height: 24 * t }} />
          <HomeTournaments th={th} onOpen={() => app.navigate('tournaments')} />
        </Reveal>

        <Reveal delay={250} instant={instant}>
          <View style={{ height: 24 * t }} />
          <FriendsOnline th={th} onOpen={() => app.navigate('friends')} />
        </Reveal>

        <Reveal delay={290} instant={instant}>
          <View style={{ height: 24 * t }} />
          <NewsSection th={th} />
        </Reveal>

        <Reveal delay={330} instant={instant}>
          <View style={{ height: 24 * t }} />
          <RecentMatches th={th} />
        </Reveal>

        <Reveal delay={370} instant={instant}>
          <View style={{ height: 24 * t }} />
          <FeaturedStore th={th} onOpen={() => app.switchTab('store')} />
        </Reveal>
      </ScrollView>

      <View
        onLayout={onHeaderLayout}
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          paddingTop: th.topInset + 8 * t,
          paddingHorizontal: th.pad,
          paddingBottom: 9 * t,
          borderBottomWidth: 1,
          borderBottomColor: 'rgba(231,190,122,0.18)',
          shadowColor: '#000000',
          shadowOpacity: 0.4,
          shadowRadius: 10,
          shadowOffset: { width: 0, height: 4 },
        }}
      >
        <LinearGradient
          colors={['#1C2136', '#141726', '#0F111C']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <LinearGradient
          colors={['rgba(231,190,122,0.13)', 'rgba(231,190,122,0)']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '60%' }}
        />
        {topbar}
      </View>
    </View>
  );
}
