import { useState } from 'react';
import { Text, View } from 'react-native';
import { IconChevronRight, IconSparkle } from '../components/Icons';
import { PressableScale } from '../components/PressableScale';
import { C, Card, Chip, ScreenScroll, SubHeader } from '../components/ui';
import { useHomeTheme } from '../hooks/useHomeTheme';
import { useApp } from '../state/AppState';
import { FF } from '../theme/fonts';

function Toggle({
  on,
  onPress,
  t,
}: {
  on: boolean;
  onPress: () => void;
  t: number;
}) {
  return (
    <PressableScale accessibilityLabel="Toggle setting" onPress={onPress} hitSlop={6}>
      <View
        style={{
          width: 44 * t,
          height: 25 * t,
          borderRadius: 13 * t,
          padding: 2.5 * t,
          justifyContent: 'center',
          backgroundColor: on ? 'rgba(231,190,122,0.88)' : 'rgba(255,255,255,0.1)',
          borderWidth: 1,
          borderColor: on ? '#F2CF8C' : C.border,
        }}
      >
        <View
          style={{
            width: 18 * t,
            height: 18 * t,
            borderRadius: 9 * t,
            backgroundColor: on ? '#1A1409' : '#9AA1B5',
            alignSelf: on ? 'flex-end' : 'flex-start',
          }}
        />
      </View>
    </PressableScale>
  );
}

export function SettingsScreen() {
  const th = useHomeTheme();
  const t = th.t;
  const app = useApp();
  const [sound, setSound] = useState(true);
  const [music, setMusic] = useState(true);
  const [haptics, setHaptics] = useState(false);
  const [push, setPush] = useState(true);

  const rows = [
    { label: 'Sound effects', desc: 'Card calls, chips and table sounds', on: sound, set: () => setSound((v) => !v) },
    { label: 'Music', desc: 'Lounge ambience and menu theme', on: music, set: () => setMusic((v) => !v) },
    { label: 'Haptics', desc: 'Subtle vibration on key actions', on: haptics, set: () => setHaptics((v) => !v) },
    { label: 'Push notifications', desc: 'Tournaments, gifts and friend activity', on: push, set: () => setPush((v) => !v) },
  ];

  return (
    <ScreenScroll>
      <SubHeader
        title="Settings"
        subtitle="Preferences & about"
        onBack={app.canGoBack ? app.goBack : undefined}
      />

      <Text
        allowFontScaling={false}
        style={{
          fontFamily: FF.bold,
          fontSize: 12,
          color: C.sub,
          letterSpacing: 0.8,
          marginBottom: 8,
        }}
      >
        GAMEPLAY
      </Text>
      <Card radius={16}>
        {rows.map((r, i) => (
          <View
            key={r.label}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingVertical: 12 * t,
              paddingHorizontal: 13 * t,
              borderTopWidth: i === 0 ? 0 : 1,
              borderTopColor: C.borderSoft,
            }}
          >
            <View style={{ flex: 1, marginRight: 10 * t }}>
              <Text
                allowFontScaling={false}
                style={{ fontFamily: FF.semibold, fontSize: 13.5 * t, color: C.text }}
              >
                {r.label}
              </Text>
              <Text
                allowFontScaling={false}
                style={{
                  fontFamily: FF.medium,
                  fontSize: 11 * t,
                  color: C.dim,
                  marginTop: 1,
                }}
              >
                {r.desc}
              </Text>
            </View>
            <Toggle t={t} on={r.on} onPress={r.set} />
          </View>
        ))}
      </Card>

      <View style={{ height: 18 * t }} />
      <Text
        allowFontScaling={false}
        style={{
          fontFamily: FF.bold,
          fontSize: 12,
          color: C.sub,
          letterSpacing: 0.8,
          marginBottom: 8,
        }}
      >
        PREFERENCES
      </Text>
      <Card radius={16}>
        {[
          { label: 'Language', value: 'English (US)' },
          { label: 'Region', value: 'Middle East' },
        ].map((r, i) => (
          <PressableScale
            key={r.label}
            accessibilityLabel={r.label}
            onPress={() => app.showToast(`${r.label} options coming soon (demo)`)}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 13 * t,
                paddingHorizontal: 13 * t,
                borderTopWidth: i === 0 ? 0 : 1,
                borderTopColor: C.borderSoft,
              }}
            >
              <Text
                allowFontScaling={false}
                style={{ flex: 1, fontFamily: FF.semibold, fontSize: 13.5 * t, color: C.text }}
              >
                {r.label}
              </Text>
              <Text
                allowFontScaling={false}
                style={{ fontFamily: FF.medium, fontSize: 12 * t, color: C.sub }}
              >
                {r.value}
              </Text>
              <View style={{ marginLeft: 4 }}>
                <IconChevronRight size={16} color={C.dim} />
              </View>
            </View>
          </PressableScale>
        ))}
      </Card>

      <View style={{ height: 18 * t }} />
      <Text
        allowFontScaling={false}
        style={{
          fontFamily: FF.bold,
          fontSize: 12,
          color: C.sub,
          letterSpacing: 0.8,
          marginBottom: 8,
        }}
      >
        ABOUT
      </Text>
      <Card radius={16}>
        <View style={{ padding: 13 * t }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <IconSparkle size={16} />
            <Text
              allowFontScaling={false}
              style={{
                fontFamily: FF.bold,
                fontSize: 13.5 * t,
                color: C.text,
                marginLeft: 7,
              }}
            >
              NOIRVALE
            </Text>
            <View style={{ marginLeft: 8 }}>
              <Chip label="PREVIEW BUILD" tone="gold" />
            </View>
          </View>
          <Text
            allowFontScaling={false}
            style={{
              fontFamily: FF.regular,
              fontSize: 11.6 * t,
              lineHeight: 17 * t,
              color: C.sub,
              marginTop: 8 * t,
            }}
          >
            Version 1.0.0 (demo). This is a demonstration build. Accounts marked DEMO and
            server-controlled players are sample data, not real people. Virtual coins and diamonds
            have no cash value.
          </Text>
          <View style={{ flexDirection: 'row', gap: 10 * t, marginTop: 12 * t }}>
            {['Terms of Service', 'Privacy Policy'].map((label) => (
              <PressableScale
                key={label}
                accessibilityLabel={label}
                onPress={() => app.showToast(`${label} — demo placeholder`)}
              >
                <Text
                  allowFontScaling={false}
                  style={{
                    fontFamily: FF.semibold,
                    fontSize: 12 * t,
                    color: C.gold,
                  }}
                >
                  {label}
                </Text>
              </PressableScale>
            ))}
          </View>
        </View>
      </Card>
    </ScreenScroll>
  );
}
