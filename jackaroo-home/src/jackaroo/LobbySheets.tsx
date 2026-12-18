import { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { PressableScale } from '../components/PressableScale';
import { FF } from '../theme/fonts';
import {
  OPEN_ROOMS,
  PLAYERS,
  type JackarooSession,
  type Team,
} from './data';
import {
  IconBolt,
  IconCheckCircle,
  IconCopy,
  IconGrid,
  IconPlayCircle,
  IconPlus,
  IconUsers,
} from './GameIcons';
import { SheetFrame, sheetStyles } from './SheetFrame';

const MATCH_ORDER: Team[] = ['gold', 'green', 'blue', 'red'];

export function QuickMatchSheet({
  visible,
  onClose,
  onJoin,
}: {
  visible: boolean;
  onClose: () => void;
  onJoin: (session: JackarooSession) => void;
}) {
  const [phase, setPhase] = useState<'searching' | 'found'>('searching');
  const [filled, setFilled] = useState(1);
  const [pulse] = useState(() => new Animated.Value(0));
  const [ring] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!visible) return;
    const timers: ReturnType<typeof setTimeout>[] = [
      setTimeout(() => setFilled(2), 650),
      setTimeout(() => setFilled(3), 1250),
      setTimeout(() => {
        setFilled(4);
        setPhase('found');
      }, 1850),
    ];
    return () => timers.forEach(clearTimeout);
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    pulse.setValue(0);
    ring.setValue(0);
    const loop = Animated.loop(
      Animated.parallel([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(ring, {
          toValue: 1,
          duration: 1900,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [visible, pulse, ring]);

  const found = phase === 'found';

  return (
    <SheetFrame
      visible={visible}
      onClose={onClose}
      title="Quick Match"
      subtitle="AGK Classic · 4 players · 2 teams"
      icon={<IconBolt size={19} color="#F3D79F" />}
    >
      <View style={{ alignItems: 'center', paddingTop: 2 }}>
        <View style={{ width: 132, height: 132, alignItems: 'center', justifyContent: 'center' }}>
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute',
              width: 132,
              height: 132,
              borderRadius: 66,
              borderWidth: 1.5,
              borderColor: found ? 'rgba(73,214,155,0.55)' : 'rgba(231,190,122,0.5)',
              opacity: ring.interpolate({ inputRange: [0, 0.7, 1], outputRange: [0, 0.7, 0] }),
              transform: [{ scale: ring.interpolate({ inputRange: [0, 1], outputRange: [0.62, 1.05] }) }],
            }}
          />
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute',
              width: 98,
              height: 98,
              borderRadius: 49,
              borderWidth: 1.2,
              borderColor: found ? 'rgba(73,214,155,0.5)' : 'rgba(231,190,122,0.42)',
              opacity: ring.interpolate({ inputRange: [0, 0.35, 0.75, 1], outputRange: [0, 0.85, 0.25, 0] }),
              transform: [{ scale: ring.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1.25] }) }],
            }}
          />
          <Animated.View
            style={{
              width: 82,
              height: 82,
              borderRadius: 41,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1.5,
              borderColor: found ? 'rgba(73,214,155,0.7)' : 'rgba(231,190,122,0.62)',
              backgroundColor: '#1A2032',
              overflow: 'hidden',
              transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1.035] }) }],
              shadowColor: found ? '#49D69B' : '#E7BE7A',
              shadowOpacity: 0.32,
              shadowRadius: 16,
              shadowOffset: { width: 0, height: 4 },
            }}
          >
            <LinearGradient
              colors={found ? ['rgba(73,214,155,0.28)', 'rgba(19,26,38,0.9)'] : ['rgba(231,190,122,0.25)', 'rgba(19,23,38,0.9)']}
              style={StyleSheet.absoluteFill}
            />
            {found ? (
              <IconCheckCircle size={40} color="#6FE3B3" />
            ) : (
              <IconBolt size={34} color="#F3D79F" />
            )}
          </Animated.View>
        </View>

        <Text
          allowFontScaling={false}
          style={{
            fontFamily: FF.bold,
            fontSize: 19,
            lineHeight: 24,
            color: '#F3F4F8',
            marginTop: 4,
          }}
        >
          {found ? 'Table ready!' : 'Finding a royal table…'}
        </Text>
        <Text
          allowFontScaling={false}
          style={{
            fontFamily: FF.regular,
            fontSize: 12.2,
            lineHeight: 17,
            color: '#959CB0',
            marginTop: 4,
            textAlign: 'center',
          }}
        >
          {found
            ? 'Three players matched · 5,000 Classic table'
            : 'Matching players near your rank and region'}
        </Text>

        <View
          style={{
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: 8,
            marginTop: 16,
            width: '100%',
          }}
        >
          {MATCH_ORDER.map((team, i) => {
            const p = PLAYERS[team];
            const ready = i < filled;
            return (
              <View
                key={team}
                style={{
                  width: '48%',
                  flexGrow: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  padding: 8,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: ready ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.055)',
                  backgroundColor: ready ? '#1A1E2C' : 'rgba(255,255,255,0.025)',
                }}
              >
                {ready ? (
                  <View
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 18,
                      borderWidth: 1.5,
                      borderColor: p.accent,
                      backgroundColor: p.plate[0],
                      overflow: 'hidden',
                    }}
                  >
                    <Image source={p.avatar} resizeMode="cover" style={{ width: '100%', height: '100%' }} />
                  </View>
                ) : (
                  <View
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 18,
                      borderWidth: 1,
                      borderColor: 'rgba(255,255,255,0.12)',
                      borderStyle: 'dashed',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: 'rgba(255,255,255,0.03)',
                    }}
                  >
                    <Text style={{ fontFamily: FF.bold, fontSize: 13, color: '#6F768B' }}>?</Text>
                  </View>
                )}
                <View style={{ marginLeft: 8, flex: 1 }}>
                  <Text
                    allowFontScaling={false}
                    numberOfLines={1}
                    style={{ fontFamily: FF.bold, fontSize: 12.2, color: ready ? '#F1F3F8' : '#7A8195' }}
                  >
                    {ready ? p.ar : 'Searching'}
                  </Text>
                  <Text
                    allowFontScaling={false}
                    numberOfLines={1}
                    style={{
                      fontFamily: FF.medium,
                      fontSize: 9.8,
                      color: ready ? p.accent : '#626A80',
                      marginTop: 1,
                      letterSpacing: 0.25,
                    }}
                  >
                    {ready ? (team === 'gold' ? 'YOU' : p.en) : '···'}
                  </Text>
                </View>
                {ready ? <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#49D69B' }} /> : null}
              </View>
            );
          })}
        </View>

        <View style={{ width: '100%', marginTop: 16 }}>
          {found ? (
            <PressableScale
              fill
              accessibilityLabel="Take a Seat"
              onPress={() =>
                onJoin({
                  room: 'Quick Match',
                  stake: '5,000 · Classic',
                  code: 'QM-4821',
                  mode: 'quick',
                })
              }
              style={{ height: 46, borderRadius: 15, overflow: 'hidden' }}
            >
              <LinearGradient
                colors={['#F8E3A6', '#E6BE6E', '#C8964A']}
                start={{ x: 0.1, y: 0 }}
                end={{ x: 0.9, y: 1 }}
                style={{
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <IconPlayCircle size={17} color="#2A1C07" />
                <Text style={[sheetStyles.primaryText, { marginLeft: 7 }]}>Take a Seat</Text>
              </LinearGradient>
            </PressableScale>
          ) : (
            <PressableScale accessibilityLabel="Cancel search" onPress={onClose} style={sheetStyles.outline}>
              <Text style={{ fontFamily: FF.semibold, fontSize: 13, color: '#D5D9E5' }}>Cancel search</Text>
            </PressableScale>
          )}
        </View>
      </View>
    </SheetFrame>
  );
}

const STAKES = [
  { value: '1,000', label: 'Casual' },
  { value: '5,000', label: 'Classic' },
  { value: '25,000', label: 'Royal' },
  { value: '50,000', label: 'High' },
];

const INVITE_ORDER: Team[] = ['blue', 'red', 'green'];

export function CreateRoomSheet({
  visible,
  onClose,
  onJoin,
}: {
  visible: boolean;
  onClose: () => void;
  onJoin: (session: JackarooSession) => void;
}) {
  const [name, setName] = useState('Royal Majlis Table');
  const [stakeIdx, setStakeIdx] = useState(1);
  const [created, setCreated] = useState(false);
  const [code, setCode] = useState('NV-0000');
  const [invited, setInvited] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 1700);
    return () => clearTimeout(id);
  }, [copied]);

  const copyCode = () => {
    try {
      const nav = (globalThis as { navigator?: { clipboard?: { writeText?: (s: string) => Promise<void> } } }).navigator;
      if (nav?.clipboard?.writeText) {
        nav.clipboard.writeText(code).catch(() => undefined);
      }
    } catch {
      setCopied(true);
      return;
    }
    setCopied(true);
  };

  const selected = STAKES[stakeIdx];

  return (
    <SheetFrame
      visible={visible}
      onClose={onClose}
      title={created ? 'Room ready' : 'Create Room'}
      subtitle={created ? 'Invite friends or take your seat now' : 'A private AGK Classic table for 4 players'}
      icon={created ? <IconCheckCircle size={20} color="#6FE3B3" /> : <IconPlus size={19} color="#F3D79F" />}
    >
      {!created ? (
        <View>
          <Text style={labelStyle}>ROOM NAME</Text>
          <View style={inputWrapStyle}>
            <TextInput
              value={name}
              onChangeText={setName}
              maxLength={26}
              placeholder="Name your table"
              placeholderTextColor="#6E7589"
              selectionColor="#E7BE7A"
              allowFontScaling={false}
              style={[
                inputStyle,
                Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null,
              ]}
            />
          </View>

          <Text style={[labelStyle, { marginTop: 15 }]}>TABLE STAKES</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {STAKES.map((s, i) => {
              const active = i === stakeIdx;
              return (
                <PressableScale
                  fill
                  key={s.label}
                  accessibilityLabel={`Stake ${s.value}`}
                  onPress={() => setStakeIdx(i)}
                  style={{ width: '48%', flexGrow: 1, height: 54, borderRadius: 14 }}
                >
                  <View
                    style={{
                      flex: 1,
                      borderRadius: 14,
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderWidth: 1,
                      borderColor: active ? 'rgba(231,190,122,0.72)' : 'rgba(255,255,255,0.08)',
                      backgroundColor: active ? 'rgba(231,190,122,0.13)' : 'rgba(255,255,255,0.03)',
                    }}
                  >
                    <Text style={{ fontFamily: FF.bold, fontSize: 13.2, color: active ? '#F7DFAB' : '#E6E8F0' }}>
                      {s.value}
                    </Text>
                    <Text style={{ fontFamily: FF.medium, fontSize: 10.2, color: active ? '#D9BD8A' : '#868DA2', marginTop: 2 }}>
                      {s.label} · coins
                    </Text>
                  </View>
                </PressableScale>
              );
            })}
          </View>

          <View
            style={{
              flexDirection: 'row',
              gap: 8,
              marginTop: 14,
            }}
          >
            <View style={infoTileStyle}>
              <IconUsers size={17} color="#E7BE7A" />
              <View style={{ marginLeft: 8 }}>
                <Text style={infoTitleStyle}>4 players</Text>
                <Text style={infoSubStyle}>2 vs 2 teams</Text>
              </View>
            </View>
            <View style={infoTileStyle}>
              <IconCheckCircle size={17} color="#E7BE7A" />
              <View style={{ marginLeft: 8 }}>
                <Text style={infoTitleStyle}>AGK Classic</Text>
                <Text style={infoSubStyle}>House rules</Text>
              </View>
            </View>
          </View>

          <PressableScale
            fill
            accessibilityLabel="Create Room"
            onPress={() => {
              const digits = Math.floor(1000 + Math.random() * 9000);
              setCode(`NV-${digits}`);
              setCreated(true);
            }}
            style={{ height: 46, borderRadius: 15, overflow: 'hidden', marginTop: 16 }}
          >
            <LinearGradient
              colors={['#F8E3A6', '#E6BE6E', '#C8964A']}
              start={{ x: 0.1, y: 0 }}
              end={{ x: 0.9, y: 1 }}
              style={{ flex: 1, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' }}
            >
              <IconPlus size={16} color="#2A1C07" strokeWidth={2.4} />
              <Text style={[sheetStyles.primaryText, { marginLeft: 7 }]}>Create Room</Text>
            </LinearGradient>
          </PressableScale>
        </View>
      ) : (
        <View>
          <View
            style={{
              alignItems: 'center',
              borderRadius: 18,
              borderWidth: 1,
              borderColor: 'rgba(231,190,122,0.26)',
              backgroundColor: 'rgba(231,190,122,0.065)',
              paddingVertical: 14,
              paddingHorizontal: 12,
            }}
          >
            <Text style={{ fontFamily: FF.medium, fontSize: 10.5, letterSpacing: 1.1, color: '#A99F8A' }}>
              ROOM CODE
            </Text>
            <Text
              selectable
              style={{
                fontFamily: FF.extrabold,
                fontSize: 30,
                lineHeight: 37,
                letterSpacing: 3.5,
                color: '#F7DFAB',
                marginTop: 3,
              }}
            >
              {code}
            </Text>
            <Text style={{ fontFamily: FF.regular, fontSize: 11.8, color: '#B3B9CA', marginTop: 2 }}>
              {name.trim() || 'Royal Majlis Table'} · {selected.value} · {selected.label}
            </Text>
            <PressableScale
              fill
              accessibilityLabel="Copy room code"
              onPress={copyCode}
              style={{
                marginTop: 10,
                height: 32,
                width: 126,
                paddingHorizontal: 13,
                borderRadius: 11,
                borderWidth: 1,
                borderColor: copied ? 'rgba(73,214,155,0.45)' : 'rgba(231,190,122,0.35)',
                backgroundColor: copied ? 'rgba(73,214,155,0.12)' : 'rgba(255,255,255,0.04)',
              }}
            >
              <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                {copied ? (
                  <IconCheckCircle size={14} color="#6FE3B3" />
                ) : (
                  <IconCopy size={14} color="#E7BE7A" />
                )}
                <Text
                  style={{
                    fontFamily: FF.semibold,
                    fontSize: 11.8,
                    color: copied ? '#8BEBC3' : '#F2D69E',
                    marginLeft: 6,
                  }}
                >
                  {copied ? 'Code copied' : 'Copy code'}
                </Text>
              </View>
            </PressableScale>
          </View>

          <Text style={[labelStyle, { marginTop: 15 }]}>INVITE FRIENDS</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {INVITE_ORDER.map((team) => {
              const p = PLAYERS[team];
              const on = !!invited[team];
              return (
                <PressableScale
                  fill
                  key={team}
                  accessibilityLabel={`Invite ${p.short}`}
                  onPress={() => setInvited((prev) => ({ ...prev, [team]: !prev[team] }))}
                  style={{ flex: 1, height: 64, borderRadius: 15 }}
                >
                  <View
                    style={{
                      flex: 1,
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: 15,
                      borderWidth: 1,
                      borderColor: on ? 'rgba(73,214,155,0.5)' : 'rgba(255,255,255,0.08)',
                      backgroundColor: on ? 'rgba(73,214,155,0.09)' : 'rgba(255,255,255,0.03)',
                    }}
                  >
                    <View
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 16,
                        overflow: 'hidden',
                        borderWidth: 1.5,
                        borderColor: on ? '#49D69B' : p.accent,
                        backgroundColor: p.plate[0],
                      }}
                    >
                      <Image source={p.avatar} resizeMode="cover" style={{ width: '100%', height: '100%' }} />
                    </View>
                    <Text
                      numberOfLines={1}
                      style={{
                        fontFamily: FF.semibold,
                        fontSize: 10.8,
                        color: on ? '#8BEBC3' : '#D7DAE5',
                        marginTop: 4,
                      }}
                    >
                      {on ? 'Invited ✓' : p.short}
                    </Text>
                  </View>
                </PressableScale>
              );
            })}
          </View>

          <PressableScale
            fill
            accessibilityLabel="Enter Table"
            onPress={() =>
              onJoin({
                room: name.trim() || 'Royal Majlis Table',
                stake: `${selected.value} · ${selected.label}`,
                code,
                mode: 'create',
              })
            }
            style={{ height: 46, borderRadius: 15, overflow: 'hidden', marginTop: 16 }}
          >
            <LinearGradient
              colors={['#F8E3A6', '#E6BE6E', '#C8964A']}
              start={{ x: 0.1, y: 0 }}
              end={{ x: 0.9, y: 1 }}
              style={{ flex: 1, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' }}
            >
              <IconPlayCircle size={17} color="#2A1C07" />
              <Text style={[sheetStyles.primaryText, { marginLeft: 7 }]}>Enter Table</Text>
            </LinearGradient>
          </PressableScale>
        </View>
      )}
    </SheetFrame>
  );
}

export function BrowseRoomsSheet({
  visible,
  onClose,
  onJoin,
  onCreate,
}: {
  visible: boolean;
  onClose: () => void;
  onJoin: (session: JackarooSession) => void;
  onCreate: () => void;
}) {
  return (
    <SheetFrame
      visible={visible}
      onClose={onClose}
      title="Browse Rooms"
      subtitle="Open AGK Classic tables · demo lobby"
      icon={<IconGrid size={19} color="#F3D79F" />}
    >
      <View style={{ gap: 9 }}>
        {OPEN_ROOMS.map((room) => (
          <View
            key={room.id}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              padding: 10,
              borderRadius: 15,
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.075)',
              backgroundColor: 'rgba(255,255,255,0.03)',
            }}
          >
            <View
              style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 1,
                borderColor: `${room.accent}66`,
                backgroundColor: `${room.accent}18`,
              }}
            >
              <Text style={{ fontFamily: FF.bold, fontSize: 15, color: room.accent }}>
                {room.name.slice(0, 1)}
              </Text>
            </View>
            <View style={{ flex: 1, marginLeft: 10, marginRight: 8 }}>
              <Text
                allowFontScaling={false}
                numberOfLines={1}
                style={{ fontFamily: FF.bold, fontSize: 13.4, color: '#F1F3F8' }}
              >
                {room.name}
              </Text>
              <Text
                allowFontScaling={false}
                numberOfLines={1}
                style={{ fontFamily: FF.medium, fontSize: 10.6, color: '#959CB0', marginTop: 2 }}
              >
                {room.code} · {room.stake} · {room.tier}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                <View style={{ width: 5.5, height: 5.5, borderRadius: 3, backgroundColor: '#49D69B', marginRight: 4 }} />
                <Text style={{ fontFamily: FF.medium, fontSize: 10.2, color: '#8BEBC3' }}>
                  {room.players} seated
                </Text>
                <Text style={{ fontFamily: FF.medium, fontSize: 10.2, color: '#737B90', marginLeft: 7 }}>
                  {room.ping}
                </Text>
              </View>
            </View>
            <PressableScale
              fill
              accessibilityLabel={`Join ${room.name}`}
              onPress={() =>
                onJoin({
                  room: room.name,
                  stake: `${room.stake} · ${room.tier}`,
                  code: room.code,
                  mode: 'browse',
                })
              }
              style={{ height: 36, borderRadius: 12, overflow: 'hidden' }}
            >
              <LinearGradient
                colors={['#F5DCA0', '#DDB261', '#BF8E42']}
                start={{ x: 0.1, y: 0 }}
                end={{ x: 0.9, y: 1 }}
                style={{ height: 36, paddingHorizontal: 15, alignItems: 'center', justifyContent: 'center' }}
              >
                <Text style={{ fontFamily: FF.bold, fontSize: 12, color: '#2A1C07' }}>Join</Text>
              </LinearGradient>
            </PressableScale>
          </View>
        ))}
      </View>

      <PressableScale
        fill
        accessibilityLabel="Create a private room"
        onPress={onCreate}
        style={[sheetStyles.outline, { marginTop: 13 }]}
      >
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
          <IconPlus size={15} color="#E7BE7A" />
          <Text style={{ fontFamily: FF.semibold, fontSize: 12.5, color: '#F0DDB4', marginLeft: 6 }}>
            Create a private room
          </Text>
        </View>
      </PressableScale>
    </SheetFrame>
  );
}

const labelStyle = {
  fontFamily: FF.bold,
  fontSize: 10.2,
  letterSpacing: 1.05,
  color: '#A99F8A',
  marginBottom: 7,
} as const;

const inputWrapStyle = {
  height: 46,
  borderRadius: 14,
  borderWidth: 1,
  borderColor: 'rgba(231,190,122,0.3)',
  backgroundColor: 'rgba(255,255,255,0.04)',
  paddingHorizontal: 13,
  justifyContent: 'center',
} as const;

const inputStyle = {
  fontFamily: FF.semibold,
  fontSize: 14,
  color: '#F3F4F8',
  paddingVertical: 0,
} as const;

const infoTileStyle = {
  flex: 1,
  flexDirection: 'row',
  alignItems: 'center',
  padding: 10,
  borderRadius: 14,
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.07)',
  backgroundColor: 'rgba(255,255,255,0.028)',
} as const;

const infoTitleStyle = {
  fontFamily: FF.bold,
  fontSize: 12,
  color: '#EEF0F6',
} as const;

const infoSubStyle = {
  fontFamily: FF.medium,
  fontSize: 10.2,
  color: '#8E95A8',
  marginTop: 1,
} as const;
