import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, Image, Platform, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { useFonts } from 'expo-font';
import { Asset } from 'expo-asset';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
} from '@expo-google-fonts/inter';
import { Cinzel_700Bold } from '@expo-google-fonts/cinzel';

import { CoinBurst } from './src/components/CoinFly';
import { IconSparkle } from './src/components/Icons';
import { LaunchSplash } from './src/components/LaunchSplash';
import { MoreSheet, type MoreKey } from './src/components/MoreSheet';
import { NavBar } from './src/components/NavBar';
import { PageBackdrop } from './src/components/PageBackdrop';
import { TopBar } from './src/components/TopBar';
import { PRELOAD_IMAGES } from './src/assets/preload';
import { useHomeTheme } from './src/hooks/useHomeTheme';
import { AchievementsScreen } from './src/screens/AchievementsScreen';
import { FriendsScreen } from './src/screens/FriendsScreen';
import { GamesScreen } from './src/screens/GamesScreen';
import { JackarooScreen } from './src/screens/JackarooScreen';
import { JackarooTableScreen } from './src/screens/JackarooTableScreen';
import HomeScreen from './src/screens/HomeScreen';
import { LeaderboardsScreen } from './src/screens/LeaderboardsScreen';
import { ChatScreen, MessagesScreen } from './src/screens/MessagesScreen';
import { NotificationsScreen } from './src/screens/NotificationsScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { RewardsScreen } from './src/screens/RewardsScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { StoreScreen } from './src/screens/StoreScreen';
import { TournamentsScreen } from './src/screens/TournamentsScreen';
import { AppStateProvider, useApp } from './src/state/AppState';
import { FF } from './src/theme/fonts';
import { getCoinTarget } from './src/utils/coinTarget';

function ToastHost() {
  const { toast } = useApp();
  const insets = useSafeAreaInsets();
  const [anim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (toast) {
      anim.setValue(0);
      Animated.timing(anim, {
        toValue: 1,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    }
  }, [toast, anim]);

  if (!toast) return null;
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.toastWrap,
        {
          top: insets.top + 8,
          opacity: anim,
          transform: [
            {
              translateY: anim.interpolate({
                inputRange: [0, 1],
                outputRange: [-12, 0],
              }),
            },
          ],
        },
      ]}
    >
      <View style={styles.toast}>
        <View style={{ marginRight: 8 }}>
          <IconSparkle size={14} />
        </View>
        <Text numberOfLines={2} style={styles.toastText}>
          {toast.text}
        </Text>
      </View>
    </Animated.View>
  );
}

function AppShell() {
  const th = useHomeTheme();
  const app = useApp();
  const [anim] = useState(() => new Animated.Value(1));
  const [moreOpen, setMoreOpen] = useState(false);
  const prevKey = useRef('');

  const screenKey = app.screen === 'chat' ? `chat:${app.chatId ?? ''}` : app.screen;

  useEffect(() => {
    if (prevKey.current !== screenKey) {
      prevKey.current = screenKey;
      anim.setValue(0);
      Animated.timing(anim, {
        toValue: 1,
        duration: 240,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    }
  }, [screenKey, anim]);

  let content: ReactNode = null;
  switch (app.screen) {
    case 'home':
      content = <HomeScreen />;
      break;
    case 'games':
      content = <GamesScreen />;
      break;
    case 'rooms':
    case 'jackaroo':
      content = <JackarooScreen />;
      break;
    case 'jackarooTable':
      content = <JackarooTableScreen />;
      break;
    case 'tournaments':
      content = <TournamentsScreen />;
      break;
    case 'leaderboards':
      content = <LeaderboardsScreen />;
      break;
    case 'friends':
      content = <FriendsScreen />;
      break;
    case 'messages':
      content = <MessagesScreen />;
      break;
    case 'chat':
      content = <ChatScreen />;
      break;
    case 'notifications':
      content = <NotificationsScreen />;
      break;
    case 'store':
      content = <StoreScreen />;
      break;
    case 'profile':
      content = <ProfileScreen />;
      break;
    case 'rewards':
      content = <RewardsScreen />;
      break;
    case 'achievements':
      content = <AchievementsScreen />;
      break;
    case 'settings':
      content = <SettingsScreen />;
      break;
  }

  const immersive = app.screen === 'jackarooTable';
  const showGlobalHeader = !immersive && app.screen !== 'home';

  const navActive =
    app.screen === 'store'
      ? 'shop'
      : app.screen === 'games' || app.screen === 'rooms' || app.screen === 'jackaroo'
        ? 'games'
        : app.screen === 'profile' ||
            app.screen === 'friends' ||
            app.screen === 'messages' ||
            app.screen === 'chat' ||
            app.screen === 'notifications' ||
            app.screen === 'settings'
          ? 'profile'
          : 'home';

  const target = getCoinTarget();
  const flyReward =
    app.reward && app.reward.origin && target.ready && app.screen === 'home'
      ? app.reward
      : null;

  return (
    <View style={styles.shell}>
      {immersive ? null : <PageBackdrop w={th.W} h={th.H} cell={26 * Math.max(1, th.t)} />}

      {showGlobalHeader ? (
        <View
          style={{
            paddingTop: th.topInset + 8 * th.t,
            paddingHorizontal: th.pad,
            paddingBottom: 9 * th.t,
            borderBottomWidth: 1,
            borderBottomColor: 'rgba(231,190,122,0.18)',
            overflow: 'hidden',
            zIndex: 30,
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
        </View>
      ) : null}

      <Animated.View
        key={screenKey}
        style={[
          styles.screenWrap,
          {
            opacity: anim,
            transform: [
              {
                translateY: anim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [10, 0],
                }),
              },
            ],
          },
        ]}
      >
        {content}
      </Animated.View>

      {immersive ? null : (
        <>
          <NavBar
            th={th}
            activeKey={navActive}
            onNavigate={(key) => {
              if (key === 'home') app.switchTab('home');
              else if (key === 'games') app.switchTab('games');
              else if (key === 'shop') app.switchTab('store');
              else if (key === 'profile') app.switchTab('profile');
            }}
            onPlay={() => setMoreOpen(true)}
          />

          <MoreSheet
            visible={moreOpen}
            W={th.W}
            H={th.H}
            onClose={() => setMoreOpen(false)}
            onPick={(key: MoreKey) => {
              setMoreOpen(false);
              if (key === 'profile') app.switchTab('profile');
              else app.navigate(key);
            }}
          />

          <ToastHost />
        </>
      )}

      {flyReward?.origin ? (
        <CoinBurst
          key={flyReward.nonce}
          origin={flyReward.origin}
          target={target}
          onDone={() => app.consumeReward(flyReward.nonce)}
        />
      ) : null}
    </View>
  );
}

type PreloadImg = {
  onload: (() => void) | null;
  onerror: (() => void) | null;
  src: string;
};

function preloadOne(src: (typeof PRELOAD_IMAGES)[number]): Promise<void> {
  return new Promise((resolve) => {
    let done = false;
    let failsafe: ReturnType<typeof setTimeout> | null = null;
    const finish = () => {
      if (done) return;
      done = true;
      if (failsafe) clearTimeout(failsafe);
      resolve();
    };
    failsafe = setTimeout(finish, 3000);
    try {
      const mod = src as unknown as number | string;
      const asset = Asset.fromModule(mod);
      const uri =
        asset.uri || asset.localUri || Image.resolveAssetSource(src as never)?.uri || '';
      if (!uri) {
        finish();
        return;
      }
      if (Platform.OS === 'web') {
        const ImgCtor = (globalThis as unknown as { Image?: new () => PreloadImg }).Image;
        if (!ImgCtor) {
          finish();
          return;
        }
        const img = new ImgCtor();
        img.onload = finish;
        img.onerror = finish;
        img.src = uri;
      } else {
        Image.prefetch(uri)
          .then(finish)
          .catch(finish);
      }
    } catch {
      finish();
    }
  });
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
    Cinzel_700Bold,
  });
  const [imgLoaded, setImgLoaded] = useState(0);
  const [minPassed, setMinPassed] = useState(false);
  const [bootTimedOut, setBootTimedOut] = useState(false);
  const [splashGone, setSplashGone] = useState(false);

  useEffect(() => {
    let alive = true;
    PRELOAD_IMAGES.forEach((src) => {
      preloadOne(src).then(() => {
        if (alive) setImgLoaded((c) => c + 1);
      });
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const id = setTimeout(() => setMinPassed(true), 900);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    const id = setTimeout(() => setBootTimedOut(true), 3800);
    return () => clearTimeout(id);
  }, []);

  const total = PRELOAD_IMAGES.length;
  const imgPct = total ? Math.min(1, imgLoaded / total) : 1;
  const fontsOk = fontsLoaded || !!fontError || bootTimedOut;
  const ready = (fontsOk && imgPct >= 1 && minPassed) || bootTimedOut;
  const progress = ready
    ? 1
    : Math.min(
        0.96,
        0.06 +
          imgPct * 0.64 +
          (fontsLoaded || fontError ? 0.2 : 0.04) +
          (minPassed ? 0.04 : 0),
      );
  const finishSplash = useCallback(() => setSplashGone(true), []);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <View style={styles.root}>
        {ready ? (
          <AppStateProvider>
            <AppShell />
          </AppStateProvider>
        ) : null}
        {splashGone ? null : (
          <LaunchSplash progress={progress} ready={ready} onDone={finishSplash} />
        )}
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0b0907' },
  shell: { flex: 1, backgroundColor: '#0b0907' },
  screenWrap: { flex: 1 },
  toastWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 60,
    elevation: 30,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: '88%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: 'rgba(18, 15, 11, 0.96)',
    borderWidth: 1,
    borderColor: 'rgba(233, 199, 123, 0.55)',
    shadowColor: '#000000',
    shadowOpacity: 0.5,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
  },
  toastText: {
    fontFamily: FF.semibold,
    fontSize: 12.5,
    lineHeight: 17,
    color: '#F7EED9',
    flexShrink: 1,
  },
});
