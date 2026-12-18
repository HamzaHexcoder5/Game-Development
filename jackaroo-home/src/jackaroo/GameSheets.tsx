import { useState, type ReactNode } from 'react';
import { Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { PressableScale } from '../components/PressableScale';
import { FF } from '../theme/fonts';
import {
  GIFT_OPTIONS,
  HOW_TO_PLAY,
  RULES_INTRO,
  TABLE_RULES,
  type JackarooSession,
  type Team,
} from './data';
import {
  IconBook,
  IconCheckCircle,
  IconExit,
  IconGiftSheet,
  IconMusic,
  IconRefresh,
  IconVibrate,
  IconVolume,
  IconXCircle,
} from './GameIcons';
import { SheetFrame, sheetStyles } from './SheetFrame';

function ToggleRow({
  icon,
  title,
  sub,
  value,
  onToggle,
}: {
  icon: ReactNode;
  title: string;
  sub?: string;
  value: boolean;
  onToggle: () => void;
}) {
  return (
    <PressableScale accessibilityLabel={title} onPress={onToggle}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: 10,
        }}
      >
        <View
          style={{
            width: 34,
            height: 34,
            borderRadius: 11,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(255,255,255,0.045)',
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.07)',
          }}
        >
          {icon}
        </View>
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={{ fontFamily: FF.semibold, fontSize: 13.2, color: '#EEF0F6' }}>{title}</Text>
          {sub ? (
            <Text style={{ fontFamily: FF.regular, fontSize: 10.8, color: '#8E95A8', marginTop: 1 }}>
              {sub}
            </Text>
          ) : null}
        </View>
        <View
          style={{
            width: 42,
            height: 24,
            borderRadius: 12,
            padding: 2.5,
            backgroundColor: value ? '#D9AA56' : 'rgba(255,255,255,0.1)',
            alignItems: value ? 'flex-end' : 'flex-start',
          }}
        >
          <View
            style={{
              width: 19,
              height: 19,
              borderRadius: 10,
              backgroundColor: value ? '#241706' : '#C9CDDB',
            }}
          />
        </View>
      </View>
    </PressableScale>
  );
}

export function TableMenuSheet({
  visible,
  onClose,
  session,
  sound,
  onToggleSound,
  music,
  onToggleMusic,
  haptics,
  onToggleHaptics,
  onRestart,
  onHelp,
  onLeave,
}: {
  visible: boolean;
  onClose: () => void;
  session: JackarooSession;
  sound: boolean;
  onToggleSound: () => void;
  music: boolean;
  onToggleMusic: () => void;
  haptics: boolean;
  onToggleHaptics: () => void;
  onRestart: () => void;
  onHelp: () => void;
  onLeave: () => void;
}) {
  return (
    <SheetFrame
      visible={visible}
      onClose={onClose}
      title="Table Menu"
      subtitle={`${session.room} · ${session.stake}`}
      icon={<IconVolume size={19} color="#F3D79F" />}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          padding: 11,
          borderRadius: 15,
          borderWidth: 1,
          borderColor: 'rgba(231,190,122,0.2)',
          backgroundColor: 'rgba(231,190,122,0.055)',
          marginBottom: 8,
        }}
      >
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: FF.bold, fontSize: 9.6, letterSpacing: 1, color: '#B7A27F' }}>
            ROOM CODE
          </Text>
          <Text style={{ fontFamily: FF.bold, fontSize: 15, color: '#F6DFB1', marginTop: 2 }}>
            {session.code}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={{ fontFamily: FF.bold, fontSize: 9.6, letterSpacing: 1, color: '#B7A27F' }}>
            RULES
          </Text>
          <Text style={{ fontFamily: FF.bold, fontSize: 13, color: '#F1F3F8', marginTop: 2 }}>
            AGK Classic
          </Text>
        </View>
      </View>

      <ToggleRow
        icon={<IconVolume size={17} color="#F3D79F" />}
        title="Sound effects"
        sub="Cards, marbles and gifts"
        value={sound}
        onToggle={onToggleSound}
      />
      <ToggleRow
        icon={<IconMusic size={17} color="#F3D79F" />}
        title="Table ambience"
        sub="Warm Oud lounge"
        value={music}
        onToggle={onToggleMusic}
      />
      <ToggleRow
        icon={<IconVibrate size={17} color="#F3D79F" />}
        title="Haptic feedback"
        sub="Light pulse on your turn"
        value={haptics}
        onToggle={onToggleHaptics}
      />

      <View style={{ height: 1, backgroundColor: 'rgba(255,255,255,0.07)', marginVertical: 8 }} />

      <PressableScale fill accessibilityLabel="How to play" onPress={onHelp} style={sheetStyles.outline}>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
          <IconBook size={16} color="#E7BE7A" />
          <Text style={{ fontFamily: FF.semibold, fontSize: 12.8, color: '#F0DDB4', marginLeft: 7 }}>
            How to play
          </Text>
        </View>
      </PressableScale>

      <View style={{ flexDirection: 'row', gap: 9, marginTop: 9 }}>
        <PressableScale
          fill
          accessibilityLabel="Restart hand"
          onPress={onRestart}
          style={[sheetStyles.outline, { flex: 1 }]}
        >
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
            <IconRefresh size={16} color="#E7BE7A" />
            <Text style={{ fontFamily: FF.semibold, fontSize: 12.5, color: '#ECEEF5', marginLeft: 6 }}>
              Restart hand
            </Text>
          </View>
        </PressableScale>
        <PressableScale
          fill
          accessibilityLabel="Leave table"
          onPress={onLeave}
          style={[
            sheetStyles.outline,
            { flex: 1, borderColor: 'rgba(242,131,124,0.35)', backgroundColor: 'rgba(242,131,124,0.08)' },
          ]}
        >
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
            <IconExit size={16} color="#F3A198" />
            <Text style={{ fontFamily: FF.semibold, fontSize: 12.5, color: '#F6B5AE', marginLeft: 6 }}>
              Leave table
            </Text>
          </View>
        </PressableScale>
      </View>
    </SheetFrame>
  );
}

const TARGETS: { key: Team | 'all'; name: string }[] = [
  { key: 'all', name: 'Everyone' },
  { key: 'blue', name: 'Ahmed' },
  { key: 'red', name: 'Layla' },
  { key: 'green', name: 'Tareq' },
];

export function GiftSheet({
  visible,
  onClose,
  onSend,
}: {
  visible: boolean;
  onClose: () => void;
  onSend: (gift: { emoji: string; name: string; price: string; target: Team | 'all' }) => void;
}) {
  const [giftId, setGiftId] = useState('coffee');
  const [target, setTarget] = useState<Team | 'all'>('all');

  const gift = GIFT_OPTIONS.find((g) => g.id === giftId) ?? GIFT_OPTIONS[0];

  return (
    <SheetFrame
      visible={visible}
      onClose={onClose}
      title="Send a Gift"
      subtitle="Virtual gifts · demo coins"
      icon={<IconGiftSheet size={19} color="#F3D79F" />}
    >
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>
        {GIFT_OPTIONS.map((g) => {
          const active = g.id === giftId;
          return (
            <PressableScale
              fill
              key={g.id}
              accessibilityLabel={`Gift ${g.name}`}
              onPress={() => setGiftId(g.id)}
              style={{ width: '48%', flexGrow: 1, height: 92, borderRadius: 16 }}
            >
              <View
                style={{
                  flex: 1,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 16,
                  borderWidth: 1,
                  borderColor: active ? 'rgba(231,190,122,0.75)' : 'rgba(255,255,255,0.075)',
                  backgroundColor: active ? 'rgba(231,190,122,0.12)' : 'rgba(255,255,255,0.03)',
                }}
              >
                <Text style={{ fontSize: 28, lineHeight: 34 }}>{g.emoji}</Text>
                <Text style={{ fontFamily: FF.bold, fontSize: 12.2, color: '#F2F3F8', marginTop: 2 }}>
                  {g.name}
                </Text>
                <Text style={{ fontFamily: FF.semibold, fontSize: 10.4, color: active ? '#F3D89F' : '#8E95A8', marginTop: 1 }}>
                  {g.price} coins
                </Text>
              </View>
            </PressableScale>
          );
        })}
      </View>

      <Text
        style={{
          fontFamily: FF.bold,
          fontSize: 10.2,
          letterSpacing: 1.05,
          color: '#A99F8A',
          marginTop: 15,
          marginBottom: 7,
        }}
      >
        SEND TO
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
        {TARGETS.map((item) => {
          const active = item.key === target;
          return (
            <PressableScale
              key={item.key}
              accessibilityLabel={`Send gift to ${item.name}`}
              onPress={() => setTarget(item.key)}
              style={{
                height: 34,
                paddingHorizontal: 13,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: active ? 'rgba(231,190,122,0.65)' : 'rgba(255,255,255,0.09)',
                backgroundColor: active ? 'rgba(231,190,122,0.14)' : 'rgba(255,255,255,0.03)',
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontFamily: FF.semibold, fontSize: 12, color: active ? '#F7DFAB' : '#C3C8D7' }}>
                {item.name}
              </Text>
            </PressableScale>
          );
        })}
      </View>

      <PressableScale
        fill
        accessibilityLabel="Send Gift"
        onPress={() => onSend({ emoji: gift.emoji, name: gift.name, price: gift.price, target })}
        style={{ height: 46, borderRadius: 15, overflow: 'hidden', marginTop: 16 }}
      >
        <LinearGradient
          colors={['#F8E3A6', '#E6BE6E', '#C8964A']}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' }}
        >
          <Text style={{ fontSize: 17, marginRight: 6 }}>{gift.emoji}</Text>
          <Text style={sheetStyles.primaryText}>
            Send {gift.name} · {gift.price}
          </Text>
        </LinearGradient>
      </PressableScale>
    </SheetFrame>
  );
}

export function HelpSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  return (
    <SheetFrame
      visible={visible}
      onClose={onClose}
      title="How to play"
      subtitle="AGK Classic · quick reference"
      icon={<IconBook size={19} color="#F3D79F" />}
    >
      <Text style={{ fontFamily: FF.regular, fontSize: 12, lineHeight: 17.5, color: '#B7BDCE' }}>
        {RULES_INTRO}
      </Text>

      <Text style={{ fontFamily: FF.bold, fontSize: 10.2, letterSpacing: 1.05, color: '#A99F8A', marginTop: 14, marginBottom: 7 }}>
        CARD CALLS
      </Text>
      <View style={{ gap: 6 }}>
        {HOW_TO_PLAY.map((item) => (
          <View
            key={item.rank}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingVertical: 7,
              paddingHorizontal: 8,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.06)',
              backgroundColor: 'rgba(255,255,255,0.028)',
            }}
          >
            <View
              style={{
                width: 34,
                height: 30,
                borderRadius: 9,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 1,
                borderColor: 'rgba(231,190,122,0.5)',
                backgroundColor: 'rgba(231,190,122,0.1)',
              }}
            >
              <Text
                style={{
                  fontFamily: FF.cinzel,
                  fontSize: item.rank.length >= 3 ? 11 : 13,
                  color: '#F5DFAE',
                }}
              >
                {item.rank}
              </Text>
            </View>
            <Text style={{ flex: 1, marginLeft: 9, fontFamily: FF.regular, fontSize: 11.8, lineHeight: 16, color: '#D6DAE5' }}>
              {item.text}
            </Text>
          </View>
        ))}
      </View>

      <Text style={{ fontFamily: FF.bold, fontSize: 10.2, letterSpacing: 1.05, color: '#A99F8A', marginTop: 14, marginBottom: 7 }}>
        TABLE RULES
      </Text>
      <View style={{ gap: 8 }}>
        {TABLE_RULES.map((rule) => (
          <View key={rule.text} style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
            <View style={{ marginTop: 1 }}>
              {rule.ok ? <IconCheckCircle size={15} color="#57D9A4" /> : <IconXCircle size={15} color="#F2837C" />}
            </View>
            <Text style={{ flex: 1, marginLeft: 8, fontFamily: FF.regular, fontSize: 11.8, lineHeight: 16.2, color: '#D2D6E2' }}>
              {rule.text}
            </Text>
          </View>
        ))}
      </View>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          marginTop: 14,
          padding: 10,
          borderRadius: 13,
          borderWidth: 1,
          borderColor: 'rgba(231,190,122,0.22)',
          backgroundColor: 'rgba(231,190,122,0.06)',
        }}
      >
        <IconRefresh size={16} color="#E7BE7A" />
        <Text style={{ flex: 1, marginLeft: 8, fontFamily: FF.medium, fontSize: 11.8, color: '#EAD9B8' }}>
          30 seconds per turn · 5 cards per hand · first team with all 8 marbles home wins
        </Text>
      </View>
    </SheetFrame>
  );
}
