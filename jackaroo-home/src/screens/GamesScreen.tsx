import { Text, View } from 'react-native';
import { GameCard } from '../components/GameCard';
import { PressableScale } from '../components/PressableScale';
import { C, ScreenScroll } from '../components/ui';
import { ALL_GAMES } from '../data/demo';
import { IconChevronRight } from '../components/Icons';
import { useHomeTheme } from '../hooks/useHomeTheme';
import { useApp } from '../state/AppState';
import { FF } from '../theme/fonts';

export function GamesScreen() {
  const th = useHomeTheme();
  const t = th.t;
  const app = useApp();
  const cols = th.contentW >= 880 ? 4 : th.contentW >= 600 ? 3 : 2;
  const gap = 11 * t;
  const cardW = (th.contentW - gap * (cols - 1)) / cols;

  return (
    <ScreenScroll withNav>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 14,
        }}
      >
        <Text
          allowFontScaling={false}
          style={{
            fontFamily: FF.bold,
            fontSize: 24,
            lineHeight: 29,
            color: C.text,
            letterSpacing: 0.1,
          }}
        >
          Games
        </Text>
        <PressableScale
          accessibilityLabel="See all games"
          hitSlop={10}
          onPress={() =>
            app.showToast('All 12 games are shown below — more titles in production (demo)')
          }
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text
              allowFontScaling={false}
              style={{ fontFamily: FF.semibold, fontSize: 13.5, color: C.gold }}
            >
              See all
            </Text>
            <IconChevronRight size={17} color={C.gold} />
          </View>
        </PressableScale>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
        {ALL_GAMES.map((g) => (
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
    </ScreenScroll>
  );
}
