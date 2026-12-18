import { Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  IconCalendar,
  IconCheck,
  IconCoin,
  IconCrown,
  IconFriends,
  IconMedal,
  IconStore,
  IconSwords,
  IconTrophy,
} from '../components/Icons';
import { C, Card, Chip, GoldPill, ScreenScroll, SubHeader } from '../components/ui';
import { ACHIEVEMENTS } from '../data/demo';
import { useHomeTheme } from '../hooks/useHomeTheme';
import { useApp } from '../state/AppState';
import { FF } from '../theme/fonts';
import { eventOrigin } from '../utils/coinTarget';

function BadgeIcon({
  kind,
  size,
  color,
}: {
  kind: string;
  size: number;
  color?: string;
}) {
  switch (kind) {
    case 'crown':
      return <IconCrown size={size} color={color} />;
    case 'store':
      return <IconStore size={size} color={color} />;
    case 'friends':
      return <IconFriends size={size} color={color} />;
    case 'calendar':
      return <IconCalendar size={size} color={color} />;
    case 'swords':
      return <IconSwords size={size} color={color} />;
    default:
      return <IconTrophy size={size} color={color} />;
  }
}

export function AchievementsScreen() {
  const th = useHomeTheme();
  const t = th.t;
  const app = useApp();

  const total = ACHIEVEMENTS.length;
  const claimedCount = ACHIEVEMENTS.filter((a) => app.claimedAchievements[a.id]).length;
  const readyCount = ACHIEVEMENTS.filter(
    (a) => a.progress >= a.goal && !app.claimedAchievements[a.id],
  ).length;

  const open = ACHIEVEMENTS.filter((a) => !app.claimedAchievements[a.id]);
  const next = [...open].sort(
    (a, b) => b.progress / b.goal - a.progress / a.goal,
  )[0];
  const rest = ACHIEVEMENTS.filter((a) => a.id !== next?.id);

  const pctTotal = Math.round((claimedCount / total) * 100);

  return (
    <ScreenScroll>
      <SubHeader
        title="Achievements"
        subtitle="Badges, milestones & rewards"
        onBack={app.canGoBack ? app.goBack : undefined}
        right={<Chip label={`${claimedCount}/${total} CLAIMED`} tone="gold" />}
      />

      <Card radius={20}>
        <LinearGradient
          colors={['rgba(231,190,122,0.16)', 'rgba(231,190,122,0.03)', 'rgba(231,190,122,0)']}
          style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '100%' }}
        />
        <View style={{ padding: 15 * t, flexDirection: 'row', alignItems: 'center' }}>
          <View
            style={{
              width: 62 * t,
              height: 62 * t,
              borderRadius: 31 * t,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(231,190,122,0.12)',
              borderWidth: 1.5,
              borderColor: 'rgba(231,190,122,0.45)',
            }}
          >
            <IconMedal size={32 * t} />
          </View>
          <View style={{ flex: 1, marginLeft: 13 * t }}>
            <Text
              allowFontScaling={false}
              style={{ fontFamily: FF.bold, fontSize: 18 * t, color: C.text }}
            >
              Badge collection
            </Text>
            <Text
              allowFontScaling={false}
              style={{
                fontFamily: FF.medium,
                fontSize: 11.6 * t,
                color: C.sub,
                marginTop: 2 * t,
              }}
            >
              {claimedCount} claimed · {readyCount} ready · {total} total
            </Text>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: 9 * t,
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
                    width: `${Math.max(4, pctTotal)}%`,
                    height: '100%',
                    borderRadius: 3 * t,
                  }}
                />
              </View>
              <Text
                allowFontScaling={false}
                style={{
                  fontFamily: FF.bold,
                  fontSize: 12 * t,
                  color: '#F2D69E',
                  marginLeft: 8 * t,
                }}
              >
                {pctTotal}%
              </Text>
            </View>
          </View>
        </View>
      </Card>

      {next ? (
        <>
          <View style={{ height: 18 * t }} />
          <Card radius={18} style={{ borderColor: 'rgba(231,190,122,0.32)' }}>
            <LinearGradient
              colors={['rgba(108,92,231,0.18)', 'rgba(231,190,122,0.08)', 'rgba(25,27,37,0)']}
              locations={[0, 0.5, 1]}
              style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '100%' }}
            />
            <View style={{ padding: 14 * t }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View
                  style={{
                    width: 46 * t,
                    height: 46 * t,
                    borderRadius: 14 * t,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'rgba(255,255,255,0.05)',
                    borderWidth: 1,
                    borderColor: C.border,
                  }}
                >
                  <BadgeIcon kind={next.icon} size={24 * t} />
                </View>
                <View style={{ flex: 1, marginLeft: 11 * t }}>
                  <Chip
                    label={next.progress >= next.goal ? 'READY TO CLAIM' : 'NEXT UP'}
                    tone={next.progress >= next.goal ? 'green' : 'purple'}
                  />
                  <Text
                    allowFontScaling={false}
                    style={{
                      fontFamily: FF.bold,
                      fontSize: 15.5 * t,
                      color: C.text,
                      marginTop: 5 * t,
                    }}
                  >
                    {next.title}
                  </Text>
                  <Text
                    allowFontScaling={false}
                    numberOfLines={1}
                    style={{
                      fontFamily: FF.medium,
                      fontSize: 11.4 * t,
                      color: C.sub,
                      marginTop: 1,
                    }}
                  >
                    {next.desc}
                  </Text>
                </View>
              </View>

              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginTop: 12 * t,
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
                    colors={['#B9AEFF', '#8E7BF0']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={{
                      width: `${Math.min(100, Math.round((next.progress / next.goal) * 100))}%`,
                      height: '100%',
                      borderRadius: 3 * t,
                    }}
                  />
                </View>
                <Text
                  allowFontScaling={false}
                  style={{
                    fontFamily: FF.bold,
                    fontSize: 11.4 * t,
                    color: C.sub,
                    marginLeft: 8 * t,
                  }}
                >
                  {next.progress}/{next.goal}
                </Text>
              </View>

              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginTop: 12 * t,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                  <IconCoin size={16 * t} />
                  <Text
                    allowFontScaling={false}
                    style={{
                      fontFamily: FF.bold,
                      fontSize: 14 * t,
                      color: '#F2D69E',
                      marginLeft: 5 * t,
                    }}
                  >
                    {next.reward}
                  </Text>
                  <Text
                    allowFontScaling={false}
                    style={{
                      fontFamily: FF.medium,
                      fontSize: 10.8 * t,
                      color: C.dim,
                      marginLeft: 5 * t,
                    }}
                  >
                    reward
                  </Text>
                </View>
                {next.progress >= next.goal ? (
                  <GoldPill
                    small
                    label="Claim"
                    onPress={(e) =>
                      app.claimAchievement(next.id, next.reward, eventOrigin(e))
                    }
                  />
                ) : (
                  <GoldPill
                    small
                    variant="muted"
                    label="Locked"
                    onPress={() =>
                      app.showToast(`${next.title}: ${next.progress}/${next.goal} progress (demo)`)
                    }
                  />
                )}
              </View>
            </View>
          </Card>
        </>
      ) : null}

      <View style={{ height: 18 * t }} />
      <View style={{ gap: 10 * t }}>
        {rest.map((a) => {
          const done = a.progress >= a.goal;
          const claimed = !!app.claimedAchievements[a.id];
          const pct = Math.min(100, Math.round((a.progress / a.goal) * 100));
          return (
            <Card key={a.id} radius={16}>
              <View style={{ flexDirection: 'row', alignItems: 'center', padding: 12 * t }}>
                <View
                  style={{
                    width: 46 * t,
                    height: 46 * t,
                    borderRadius: 23 * t,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: done ? 'rgba(231,190,122,0.14)' : 'rgba(255,255,255,0.045)',
                    borderWidth: 1,
                    borderColor: done ? 'rgba(231,190,122,0.45)' : C.border,
                  }}
                >
                  <BadgeIcon kind={a.icon} size={22 * t} color={done ? C.gold : '#8E95A9'} />
                </View>
                <View style={{ flex: 1, marginLeft: 11 * t }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text
                      allowFontScaling={false}
                      numberOfLines={1}
                      style={{
                        flex: 1,
                        fontFamily: FF.bold,
                        fontSize: 13.6 * t,
                        color: C.text,
                      }}
                    >
                      {a.title}
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <IconCoin size={13 * t} />
                      <Text
                        allowFontScaling={false}
                        style={{
                          fontFamily: FF.bold,
                          fontSize: 12 * t,
                          color: '#F2D69E',
                          marginLeft: 4 * t,
                        }}
                      >
                        {a.reward}
                      </Text>
                    </View>
                  </View>
                  <Text
                    allowFontScaling={false}
                    numberOfLines={1}
                    style={{
                      fontFamily: FF.medium,
                      fontSize: 11 * t,
                      color: C.sub,
                      marginTop: 2 * t,
                    }}
                  >
                    {a.desc}
                  </Text>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      marginTop: 8 * t,
                    }}
                  >
                    <View
                      style={{
                        flex: 1,
                        height: 5 * t,
                        borderRadius: 3 * t,
                        backgroundColor: 'rgba(255,255,255,0.08)',
                        overflow: 'hidden',
                      }}
                    >
                      <View
                        style={{
                          width: `${Math.max(4, pct)}%`,
                          height: '100%',
                          borderRadius: 3 * t,
                          backgroundColor: done ? C.green : C.gold,
                        }}
                      />
                    </View>
                    <Text
                      allowFontScaling={false}
                      style={{
                        fontFamily: FF.semibold,
                        fontSize: 10.4 * t,
                        color: C.sub,
                        marginLeft: 8 * t,
                      }}
                    >
                      {a.progress}/{a.goal}
                    </Text>
                  </View>
                </View>
                <View style={{ marginLeft: 10 * t }}>
                  {claimed ? (
                    <GoldPill
                      small
                      label="Claimed"
                      variant="muted"
                      icon={<IconCheck size={11} color={C.dim} />}
                      onPress={(e) =>
                        app.claimAchievement(a.id, a.reward, eventOrigin(e))
                      }
                    />
                  ) : done ? (
                    <GoldPill
                      small
                      label="Claim"
                      onPress={(e) =>
                        app.claimAchievement(a.id, a.reward, eventOrigin(e))
                      }
                    />
                  ) : (
                    <GoldPill
                      small
                      label="Locked"
                      variant="muted"
                      onPress={() =>
                        app.showToast(`${a.title}: ${a.progress}/${a.goal} progress (demo)`)
                      }
                    />
                  )}
                </View>
              </View>
            </Card>
          );
        })}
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
            Achievement progress is sample data for this demonstration build.
          </Text>
        </View>
      </Card>
    </ScreenScroll>
  );
}
