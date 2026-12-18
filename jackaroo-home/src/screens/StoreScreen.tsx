import { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  IconCheck,
  IconClock,
  IconCoin,
  IconDiamond,
  IconSparkle,
  IconStore,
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
import { STORE_BY_TAB, STORE_TABS, type StoreItem } from '../data/demo';
import { useHomeTheme } from '../hooks/useHomeTheme';
import { useApp } from '../state/AppState';
import { FF } from '../theme/fonts';

const nf = (n: number) => n.toLocaleString('en-US');
const pad2 = (n: number) => (n < 10 ? `0${n}` : `${n}`);

function OfferCard({
  item,
  width,
  t,
  timerText,
}: {
  item: StoreItem;
  width: number;
  t: number;
  timerText: string;
}) {
  const app = useApp();
  const isOwned = !!app.owned[item.id];
  const imgH = Math.round(width * 1.04);
  const priceLabel =
    item.currency === 'iap'
      ? item.priceText ?? 'Buy'
      : nf(item.price ?? 0);

  return (
    <View style={{ width }}>
      <Card radius={18}>
        <View style={{ height: imgH }}>
          {item.art ? (
            <Image
              source={item.art}
              resizeMode="cover"
              style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }}
            />
          ) : (
            <LinearGradient
              colors={['#232846', '#141726']}
              style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}
            >
              <IconDiamond size={Math.min(64, width * 0.34)} />
            </LinearGradient>
          )}
          <LinearGradient
            colors={['rgba(12,13,20,0)', 'rgba(12,13,20,0.05)', 'rgba(25,27,37,0.85)']}
            locations={[0, 0.7, 1]}
            style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: imgH * 0.35 }}
          />
          <View style={{ position: 'absolute', left: 9, top: 9, flexDirection: 'row', gap: 6 }}>
            {item.discount ? <Chip label={item.discount} tone="pink" /> : null}
          </View>
          {item.badge ? (
            <View style={{ position: 'absolute', right: 9, top: 9 }}>
              <View
                style={{
                  paddingHorizontal: 8,
                  height: 21,
                  borderRadius: 7,
                  justifyContent: 'center',
                  backgroundColor: 'rgba(12,13,20,0.76)',
                  borderWidth: 1,
                  borderColor: 'rgba(231,190,122,0.35)',
                }}
              >
                <Text
                  allowFontScaling={false}
                  style={{ fontFamily: FF.bold, fontSize: 9.6, color: '#F2D69E' }}
                >
                  {item.badge}
                </Text>
              </View>
            </View>
          ) : null}
        </View>

        <View style={{ padding: 12 * t, backgroundColor: '#191B25' }}>
          <Text
            allowFontScaling={false}
            numberOfLines={1}
            style={{ fontFamily: FF.bold, fontSize: 15 * t, color: C.text }}
          >
            {item.name}
          </Text>
          <Text
            allowFontScaling={false}
            numberOfLines={2}
            style={{
              fontFamily: FF.regular,
              fontSize: 11.4 * t,
              lineHeight: 16 * t,
              color: C.sub,
              marginTop: 3 * t,
              minHeight: 32 * t,
            }}
          >
            {item.desc}
          </Text>
          {item.timer ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 * t }}>
              <IconClock size={12 * t} color={C.gold} />
              <Text
                allowFontScaling={false}
                style={{
                  fontFamily: FF.semibold,
                  fontSize: 11 * t,
                  color: C.gold,
                  marginLeft: 5 * t,
                  letterSpacing: 0.4,
                }}
              >
                {timerText}
              </Text>
            </View>
          ) : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 * t }}>
            {item.oldPrice && !isOwned ? (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginRight: 8 * t,
                }}
              >
                <IconDiamond size={13 * t} />
                <Text
                  allowFontScaling={false}
                  style={{
                    fontFamily: FF.semibold,
                    fontSize: 11.5 * t,
                    color: C.dim,
                    marginLeft: 4 * t,
                    textDecorationLine: 'line-through',
                  }}
                >
                  {nf(item.oldPrice)}
                </Text>
              </View>
            ) : null}
            <GoldPill
              label={isOwned ? 'Owned' : priceLabel}
              variant={isOwned ? 'muted' : 'solid'}
              small
              icon={
                isOwned ? (
                  <IconCheck size={11} color={C.dim} />
                ) : item.currency === 'diamonds' ? (
                  <IconDiamond size={13 * t} />
                ) : item.currency === 'coins' ? (
                  <IconCoin size={13 * t} />
                ) : undefined
              }
              onPress={() => app.buyStoreItem(item.id)}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </Card>
    </View>
  );
}

export function StoreScreen() {
  const th = useHomeTheme();
  const t = th.t;
  const app = useApp();
  const [tab, setTab] = useState<'offers' | 'coins' | 'diamonds' | 'cosmetics'>('offers');
  const [secs, setSecs] = useState(101 * 3600 + 36 * 60 + 56);

  useEffect(() => {
    const id = setInterval(() => setSecs((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, []);

  const timerText = `${Math.floor(secs / 3600)}:${pad2(Math.floor((secs % 3600) / 60))}:${pad2(secs % 60)}`;
  const gap = 10 * t;
  const gridW = th.contentW >= 760 ? 520 : th.contentW;
  const cardW = (gridW - gap) / 2;
  const items = STORE_BY_TAB[tab];
  const isGrid = tab === 'offers' || tab === 'cosmetics';

  return (
    <ScreenScroll withNav>
      <SubHeader
        title="Store"
        subtitle="Cosmetics, themes and treasures for your kingdom."
        icon={<IconStore size={22} />}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginHorizontal: -th.pad, marginBottom: 14 * t }}
        contentContainerStyle={{ paddingHorizontal: th.pad, gap: 8 * t }}
      >
        {STORE_TABS.map((s) => {
          const active = tab === s.key;
          return (
            <PressableScale
              key={s.key}
              accessibilityLabel={`Store tab ${s.label}`}
              onPress={() => setTab(s.key)}
            >
              <View
                style={{
                  height: 38 * t,
                  paddingHorizontal: 15 * t,
                  borderRadius: 12,
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: active ? '#232637' : 'rgba(255,255,255,0.03)',
                  borderWidth: 1,
                  borderColor: active ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.05)',
                }}
              >
                {s.key === 'offers' ? (
                  <View style={{ marginRight: 6 * t }}>
                    <IconSparkle size={13 * t} color={active ? C.gold : C.sub} />
                  </View>
                ) : null}
                <Text
                  allowFontScaling={false}
                  style={{
                    fontFamily: active ? FF.bold : FF.semibold,
                    fontSize: 12.8 * t,
                    color: active ? '#F3F4F8' : '#9AA1B5',
                  }}
                >
                  {s.label}
                </Text>
              </View>
            </PressableScale>
          );
        })}
      </ScrollView>

      <Card radius={15} style={{ marginBottom: 16 * t }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 11 * t,
            paddingHorizontal: 14 * t,
          }}
        >
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
            <IconCoin size={20 * t} />
            <View style={{ marginLeft: 7 * t }}>
              <Text
                allowFontScaling={false}
                style={{ fontFamily: FF.bold, fontSize: 14 * t, color: C.text }}
              >
                {nf(app.coins)}
              </Text>
              <Text
                allowFontScaling={false}
                style={{ fontFamily: FF.medium, fontSize: 9.6 * t, color: C.dim }}
              >
                Coins
              </Text>
            </View>
          </View>
          <View style={{ width: 1, height: 26 * t, backgroundColor: C.borderSoft }} />
          <View
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'flex-end',
            }}
          >
            <IconDiamond size={19 * t} />
            <View style={{ marginLeft: 7 * t }}>
              <Text
                allowFontScaling={false}
                style={{ fontFamily: FF.bold, fontSize: 14 * t, color: C.text }}
              >
                {nf(app.diamonds)}
              </Text>
              <Text
                allowFontScaling={false}
                style={{ fontFamily: FF.medium, fontSize: 9.6 * t, color: C.dim }}
              >
                Diamonds
              </Text>
            </View>
          </View>
        </View>
      </Card>

      {isGrid ? (
        <View>
          <SectionTitle
            title={tab === 'offers' ? 'Featured' : 'Cosmetics'}
            left={<IconSparkle size={16} />}
          />
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              gap,
              width: gridW,
              alignSelf: 'center',
            }}
          >
            {items.map((item) => (
              <OfferCard
                key={`${tab}-${item.id}`}
                item={item}
                width={cardW}
                t={t}
                timerText={timerText}
              />
            ))}
          </View>
        </View>
      ) : (
        <View style={{ gap: 10 * t }}>
          {items.map((item) => (
            <Card key={item.id} radius={16}>
              <View style={{ flexDirection: 'row', alignItems: 'center', padding: 11 * t }}>
                <View
                  style={{
                    width: 54 * t,
                    height: 54 * t,
                    borderRadius: 13,
                    overflow: 'hidden',
                    backgroundColor: '#20233a',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {item.art ? (
                    <Image
                      source={item.art}
                      resizeMode="cover"
                      style={{ width: '100%', height: '100%' }}
                    />
                  ) : (
                    <IconDiamond size={28 * t} />
                  )}
                </View>
                <View style={{ flex: 1, marginLeft: 11 * t }}>
                  <Text
                    allowFontScaling={false}
                    style={{ fontFamily: FF.bold, fontSize: 14 * t, color: C.text }}
                  >
                    {item.name}
                  </Text>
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
                    {item.sub}
                  </Text>
                </View>
                <GoldPill
                  small
                  label={item.priceText ?? 'Buy'}
                  onPress={() => app.buyStoreItem(item.id)}
                />
              </View>
            </Card>
          ))}
        </View>
      )}

      <View style={{ height: 16 * t }} />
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
            Purchases are simulated in this preview. Virtual coins, diamonds and items have no cash
            value.
          </Text>
        </View>
      </Card>
    </ScreenScroll>
  );
}
