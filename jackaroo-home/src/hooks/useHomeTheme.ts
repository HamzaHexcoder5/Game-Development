import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { IconKey } from '../assets/images';

export type DeviceKind = 'phone' | 'tabletPortrait' | 'tabletLandscape';

export type NavItemToken = {
  key: string;
  label: string;
  icon: IconKey;
  h: number;
  cxFrac: number;
  active?: boolean;
};

export type Theme = {
  kind: DeviceKind;
  W: number;
  H: number;
  t: number;
  pad: number;
  contentW: number;
  topInset: number;
  bottomInset: number;
  topPad: number;
  topbar: {
    avatarW: number;
    avatarH: number;
    avatarGap: number;
    nameSize: number;
    badgeSize: number;
    badgeGap: number;
    levelSize: number;
    levelStar: number;
    levelGap: number;
    rowGap: number;
    progressW: number;
    progressH: number;
    pillH: number;
    pillRadius: number;
    pillPadH: number;
    coinH: number;
    diamondH: number;
    amountSize: number;
    plusSize: number;
    pillInnerGap: number;
    pillGap: number;
    bellH: number;
    bellBadge: number;
    bellBadgeFont: number;
    bellGap: number;
    gearSize: number;
    gearGap: number;
  };
  hero: {
    height: number;
    tableW: number;
    tableH: number;
    tableLeft: number;
    tableTop: number;
    crestW: number;
    crestH: number;
    crestTop: number;
    wingW: number;
    wingH: number;
    wingTop: number;
    wingTuck: number;
    taglineGap: number;
    taglineSize: number;
    taglineSpacing: number;
    taglineLineW: number;
    sparkleSize: number;
    ctaGap: number;
    ctaW: number;
    ctaH: number;
    cardsW: number;
    cardsLeft: number;
    cardsTop: number;
    boardW: number;
    boardRight: number;
    boardTop: number;
  };
  quick: {
    tileH: number;
    radius: number;
    iconH: number;
    labelSize: number;
    iconGap: number;
    labelGap: number;
    gap: number;
    tileW: number;
  };
  rooms: {
    titleSize: number;
    crownW: number;
    crownH: number;
    headerGap: number;
    seeAllSize: number;
    headerToCards: number;
    colGap: number;
    cardRadius: number;
    imgRatio: number;
    bodyPad: number;
    cardTitleSize: number;
    cardTitleTop: number;
    cardTitleLh: number;
    subSize: number;
    subLh: number;
    onlineSize: number;
    peopleW: number;
    peopleH: number;
    dotSize: number;
    subGap: number;
    bodyBottom: number;
    ribbonW: number;
    ribbonH: number;
    ribbonFont: number;
    shieldW: number;
    shieldH: number;
    proW: number;
    proH: number;
    starW: number;
    starH: number;
    colW: number;
    imgH: number;
    rowH: number;
  };
  roomsRow: {
    gap: number;
    roomFlex: number;
    dailyFlex: number;
  };
  daily: {
    inRow: boolean;
    radius: number;
    padR: number;
    cardH: number;
    giftH: number;
    giftW: number;
    giftLeft: number;
    giftTop: number;
    titleSize: number;
    titleSubGap: number;
    subSize: number;
    subLh: number;
    subBtnGap: number;
    btnW: number;
    btnH: number;
    btnFont: number;
    textInsetLeft: number;
  };
  nav: {
    Hn: number;
    edgeY: number;
    joinOffset: number;
    joinY: number;
    wallOffset: number;
    wallTop: number;
    bottomY: number;
    cornerR: number;
    emblem: number;
    emblemTop: number;
    iconTop: number;
    labelCy: number;
    labelSize: number;
    labelLh: number;
    barY: number;
    barW: number;
    barH: number;
    glowRx: number;
    glowRy: number;
    items: NavItemToken[];
  };
  spacers: number[];
};


const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

const CREST_ASPECT = 1691 / 1255;
const WING_ASPECT = 654 / 915;
const CTA_ASPECT = 1336 / 352;

type HeroBase = Omit<
  Theme['hero'],
  'crestH' | 'wingW' | 'wingH' | 'wingTop' | 'wingTuck' | 'ctaH'
>;

function heroTokens(p: HeroBase): Theme['hero'] {
  const crestH = p.crestW / CREST_ASPECT;
  const wingH = 0.54 * crestH;
  const wingW = wingH * WING_ASPECT;
  const wingTuck = 0.1 * p.crestW;
  const wingTop = p.crestTop + 0.28 * crestH;
  return {
    ...p,
    crestH,
    wingW,
    wingH,
    wingTop,
    wingTuck,
    ctaH: p.ctaW / CTA_ASPECT,
  };
}

const PHONE_ICONS: Omit<NavItemToken, 'h'>[] = [
  { key: 'home', label: 'Home', icon: 'navHome', cxFrac: 0.111, active: true },
  { key: 'games', label: 'Games', icon: 'navGames', cxFrac: 0.311 },
  { key: 'shop', label: 'Shop', icon: 'navShop', cxFrac: 0.691 },
  { key: 'profile', label: 'Profile', icon: 'navProfile', cxFrac: 0.884 },
];

const PORTRAIT_ICONS: Omit<NavItemToken, 'h'>[] = [
  { key: 'home', label: 'Home', icon: 'navHome', cxFrac: 0.119, active: true },
  { key: 'games', label: 'Games', icon: 'navGames', cxFrac: 0.317 },
  { key: 'shop', label: 'Shop', icon: 'navShop', cxFrac: 0.682 },
  { key: 'profile', label: 'Profile', icon: 'navProfile', cxFrac: 0.880 },
];

const LANDSCAPE_ICONS: Omit<NavItemToken, 'h'>[] = [
  { key: 'home', label: 'Home', icon: 'navHome', cxFrac: 0.217, active: true },
  { key: 'games', label: 'Games', icon: 'navGames', cxFrac: 0.360 },
  { key: 'shop', label: 'Shop', icon: 'navShop', cxFrac: 0.640 },
  { key: 'profile', label: 'Profile', icon: 'navProfile', cxFrac: 0.780 },
];

export function computeTheme(
  W: number,
  H: number,
  insets: { top: number; bottom: number; left: number; right: number },
): Theme {
  const isTablet = Math.min(W, H) >= 600;
  const kind: DeviceKind = !isTablet ? 'phone' : W >= H ? 'tabletLandscape' : 'tabletPortrait';
  const safeW = W - insets.left - insets.right;

  if (kind === 'phone') {
    const landscapePhone = W > H;
    const t = landscapePhone
      ? clamp(H / 390, 0.7, 1.05)
      : clamp(Math.min(W / 390, H / 844), 0.7, 1.15);
    const rawPad = (landscapePhone ? 12 : 14) * t;
    const maxContent = landscapePhone ? 560 * t : safeW - 2 * rawPad;
    const contentW = Math.min(safeW - 2 * rawPad, maxContent);
    const pad = insets.left + (safeW - contentW) / 2;

    const rooms = {
      titleSize: 16.5 * t,
      crownW: 22 * t,
      crownH: 17 * t,
      headerGap: 7 * t,
      seeAllSize: 12 * t,
      headerToCards: 9 * t,
      colGap: 7 * t,
      cardRadius: 11 * t,
      imgRatio: 2.05,
      bodyPad: 5.5 * t,
      cardTitleSize: 12.4 * t,
      cardTitleTop: 7 * t,
      cardTitleLh: 12.4 * t * 1.28,
      subSize: 9.4 * t,
      subLh: 9.4 * t * 1.32,
      onlineSize: 8.6 * t,
      peopleW: 9.5 * t,
      peopleH: 8.5 * t,
      dotSize: 4 * t,
      subGap: 2.6 * t,
      bodyBottom: 8 * t,
      ribbonW: 58 * t,
      ribbonH: 22 * t,
      ribbonFont: 11 * t,
      shieldW: 25 * t,
      shieldH: 27 * t,
      proW: 34 * t,
      proH: 28 * t,
      starW: 18 * t,
      starH: 19 * t,
      colW: 0,
      imgH: 0,
      rowH: 0,
    };
    rooms.colW = (contentW - 2 * rooms.colGap) / 3;
    rooms.imgH = rooms.colW / rooms.imgRatio;
    rooms.rowH =
      rooms.imgH +
      rooms.bodyPad +
      rooms.cardTitleTop +
      rooms.cardTitleLh +
      rooms.subGap +
      rooms.subLh +
      rooms.bodyBottom;

    const cardH = 112 * t;
    const giftH = cardH * 1.04;
    const giftW = giftH * (801 / 662);
    const giftLeft = 3 * t;
    const th = {
      kind,
      W,
      H,
      t,
      pad,
      contentW,
      topInset: insets.top,
      bottomInset: insets.bottom,
      topPad: 16 * t,
      topbar: {
        avatarW: 36 * t,
        avatarH: 39.5 * t,
        avatarGap: 7 * t,
        nameSize: 14 * t,
        badgeSize: 12.5 * t,
        badgeGap: 2.5 * t,
        levelSize: 10.6 * t,
        levelStar: 10.5 * t,
        levelGap: 3 * t,
        rowGap: 2.5 * t,
        progressW: 68 * t,
        progressH: 3.2 * t,
        pillH: 29 * t,
        pillRadius: 9.5 * t,
        pillPadH: 6.5 * t,
        coinH: 18.5 * t,
        diamondH: 16.5 * t,
        amountSize: 11.6 * t,
        plusSize: 15.5 * t,
        pillInnerGap: 2.6 * t,
        pillGap: 3.5 * t,
        bellH: 19 * t,
        bellBadge: 14.5 * t,
        bellBadgeFont: 9.2 * t,
        bellGap: 5 * t,
        gearSize: 18 * t,
        gearGap: 4 * t,
      },
      hero: landscapePhone
        ? heroTokens({
            height: 240 * t,
            tableW: 280 * t,
            tableH: 280 * 0.48 * t,
            tableLeft: (contentW - 280 * t) / 2,
            tableTop: 121 * t,
            crestW: 128 * t,
            crestTop: 11 * t,
            taglineGap: 6 * t,
            taglineSize: 8.6 * t,
            taglineSpacing: 0.65 * t,
            taglineLineW: 7 * t,
            sparkleSize: 7.5 * t,
            ctaGap: 7 * t,
            ctaW: 162 * t,
            cardsW: 110 * t,
            cardsLeft: (contentW - 162 * t) / 2 - 6 * t - 110 * t,
            cardsTop: 139.4 * t,
            boardW: 102 * t,
            boardRight: (contentW - 162 * t) / 2 - 6 * t - 102 * t,
            boardTop: 137.1 * t,
          })
        : heroTokens({
            height: 320 * t,
            tableW: 344 * t,
            tableH: 344 * 0.48 * t,
            tableLeft: (contentW - 344 * t) / 2,
            tableTop: 176 * t,
            crestW: 166 * t,
            crestTop: 12.5 * t,
            taglineGap: 7 * t,
            taglineSize: 10.2 * t,
            taglineSpacing: 0.8 * t,
            taglineLineW: 9 * t,
            sparkleSize: 9 * t,
            ctaGap: 9 * t,
            ctaW: 192 * t,
            cardsW: 112 * t,
            cardsLeft: 0,
            cardsTop: 219 * t,
            boardW: 100 * t,
            boardRight: 0,
            boardTop: 219 * t,
          }),
      quick: {
        tileH: 66 * t,
        radius: 11 * t,
        iconH: 30 * t,
        labelSize: 11.2 * t,
        iconGap: 5 * t,
        labelGap: 4 * t,
        gap: 7 * t,
        tileW: (contentW - 4 * 7 * t) / 5,
      },
      rooms,
      roomsRow: { gap: 0, roomFlex: 1, dailyFlex: 1 },
      daily: {
        inRow: false,
        radius: 15 * t,
        padR: 13 * t,
        cardH,
        giftH,
        giftW,
        giftLeft,
        giftTop: -4 * t,
        titleSize: 16 * t,
        titleSubGap: 3 * t,
        subSize: 11.4 * t,
        subLh: 1.36,
        subBtnGap: 8 * t,
        btnW: 96 * t,
        btnH: 28 * t,
        btnFont: 12.2 * t,
        textInsetLeft: giftLeft + giftW * 0.86,
      },
      nav: {
        Hn: 80.6 * t,
        edgeY: 4.7 * t,
        joinOffset: 39.2 * t,
        joinY: 19.6 * t,
        wallOffset: 31.1 * t,
        wallTop: 27.7 * t,
        bottomY: 71 * t,
        cornerR: 13.5 * t,
        emblem: 54.2 * t,
        emblemTop: 15.6 * t,
        iconTop: 28.4 * t,
        labelCy: 59 * t,
        labelSize: 10.2 * t,
        labelLh: 10.2 * t * 1.25,
        barY: 76.6 * t,
        barW: 28 * t,
        barH: 3.6 * t,
        glowRx: 34 * t,
        glowRy: 17 * t,
        items: PHONE_ICONS.map((it) => ({
          ...it,
          h: (it.key === 'home' ? 20.5 : it.key === 'profile' ? 20 : 19.5) * t,
        })),
      },
      spacers: [1, 1.9, 1.7, 1.6, 1.8],
    } as Theme;
    return th;
  }

  if (kind === 'tabletPortrait') {
    const t = clamp(Math.min(W / 768, H / 1024), 0.8, 1.38);
    const hs = Math.min(t, 1.12);
    const rawPad = 34 * t;
    const contentW = Math.min(safeW - 2 * rawPad, 760 * t);
    const pad = insets.left + (safeW - contentW) / 2;

    const rooms = {
      titleSize: 21 * t,
      crownW: 24 * t,
      crownH: 18.5 * t,
      headerGap: 9 * t,
      seeAllSize: 15 * t,
      headerToCards: 12 * t,
      colGap: 12 * t,
      cardRadius: 13 * t,
      imgRatio: 2.3,
      bodyPad: 12 * t,
      cardTitleSize: 17.5 * t,
      cardTitleTop: 9 * t,
      cardTitleLh: 17.5 * t * 1.26,
      subSize: 14.2 * t,
      subLh: 14.2 * t * 1.3,
      onlineSize: 13 * t,
      peopleW: 15 * t,
      peopleH: 12.5 * t,
      dotSize: 6 * t,
      subGap: 4 * t,
      bodyBottom: 12 * t,
      ribbonW: 86 * t,
      ribbonH: 30 * t,
      ribbonFont: 15 * t,
      shieldW: 33 * t,
      shieldH: 35 * t,
      proW: 44 * t,
      proH: 35 * t,
      starW: 23 * t,
      starH: 24 * t,
      colW: 0,
      imgH: 0,
      rowH: 0,
    };
    rooms.colW = (contentW - 2 * rooms.colGap) / 3;
    rooms.imgH = rooms.colW / rooms.imgRatio;
    rooms.rowH =
      rooms.imgH +
      rooms.bodyPad +
      rooms.cardTitleTop +
      rooms.cardTitleLh +
      rooms.subGap +
      rooms.subLh +
      rooms.bodyBottom;

    const cardH = 124 * t;
    const giftH = 142 * t;
    const giftW = giftH * (801 / 662);
    const giftLeft = 8 * t;
    const th = {
      kind,
      W,
      H,
      t,
      pad,
      contentW,
      topInset: insets.top,
      bottomInset: insets.bottom,
      topPad: 10 * t,
      topbar: {
        avatarW: 59 * t,
        avatarH: 65 * t,
        avatarGap: 14 * t,
        nameSize: 18.5 * t,
        badgeSize: 16 * t,
        badgeGap: 5 * t,
        levelSize: 13.6 * t,
        levelStar: 13 * t,
        levelGap: 5 * t,
        rowGap: 4 * t,
        progressW: 96 * t,
        progressH: 4.5 * t,
        pillH: 38 * t,
        pillRadius: 12 * t,
        pillPadH: 10 * t,
        coinH: 25 * t,
        diamondH: 23 * t,
        amountSize: 15.5 * t,
        plusSize: 21 * t,
        pillInnerGap: 5 * t,
        pillGap: 7 * t,
        bellH: 26 * t,
        bellBadge: 19 * t,
        bellBadgeFont: 11 * t,
        bellGap: 10 * t,
        gearSize: 25 * t,
        gearGap: 8 * t,
      },
      hero: heroTokens({
        height: 490 * hs,
        tableW: 540 * hs,
        tableH: 540 * 0.48 * hs,
        tableLeft: (contentW - 540 * hs) / 2,
        tableTop: 246 * hs,
        crestW: 236 * hs,
        crestTop: 22 * hs,
        taglineGap: 11 * hs,
        taglineSize: 13 * hs,
        taglineSpacing: 0.95 * hs,
        taglineLineW: 15 * hs,
        sparkleSize: 11.5 * hs,
        ctaGap: 13 * hs,
        ctaW: 268 * hs,
        cardsW: 190 * hs,
        cardsLeft: 10 * hs,
        cardsTop: 313 * hs,
        boardW: 176 * hs,
        boardRight: 10 * hs,
        boardTop: 313 * hs,
      }),
      quick: {
        tileH: 80 * t,
        radius: 13 * t,
        iconH: 38 * t,
        labelSize: 14.2 * t,
        iconGap: 6 * t,
        labelGap: 6 * t,
        gap: 11 * t,
        tileW: (contentW - 4 * 11 * t) / 5,
      },
      rooms,
      roomsRow: { gap: 0, roomFlex: 1, dailyFlex: 1 },
      daily: {
        inRow: false,
        radius: 16 * t,
        padR: 24 * t,
        cardH,
        giftH,
        giftW,
        giftLeft,
        giftTop: -8 * t,
        titleSize: 25 * t,
        titleSubGap: 4 * t,
        subSize: 14.5 * t,
        subLh: 1.38,
        subBtnGap: 10 * t,
        btnW: 122 * t,
        btnH: 32 * t,
        btnFont: 14.5 * t,
        textInsetLeft: giftLeft + giftW * 0.88,
      },
      nav: {
        Hn: 101.3 * t,
        edgeY: 7.1 * t,
        joinOffset: 76.4 * t,
        joinY: 39.1 * t,
        wallOffset: 40.9 * t,
        wallTop: 51.6 * t,
        bottomY: 94.2 * t,
        cornerR: 19.6 * t,
        emblem: 80 * t,
        emblemTop: 9.8 * t,
        iconTop: 32.9 * t,
        labelCy: 78.2 * t,
        labelSize: 13.4 * t,
        labelLh: 13.4 * t * 1.25,
        barY: 97.4 * t,
        barW: 44 * t,
        barH: 4.4 * t,
        glowRx: 55 * t,
        glowRy: 26 * t,
        items: PORTRAIT_ICONS.map((it) => ({
          ...it,
          h: (it.key === 'home' ? 32 : it.key === 'profile' ? 30 : it.key === 'games' ? 29 : 30) * t,
        })),
      },
      spacers: [1, 2.2, 1.6, 1.3, 1.5],
    } as Theme;
    return th;
  }

  const t = clamp(Math.min(W / 1024, H / 768), 0.72, 1.32);
  const hs = Math.min(t, 1.12);
  const rawPad = 34 * t;
  const contentW = Math.min(safeW - 2 * rawPad, 1290 * t);
  const pad = insets.left + (safeW - contentW) / 2;

  const rooms = {
    titleSize: 20 * t,
    crownW: 23 * t,
    crownH: 18 * t,
    headerGap: 9 * t,
    seeAllSize: 14.5 * t,
    headerToCards: 10 * t,
    colGap: 12 * t,
    cardRadius: 13 * t,
    imgRatio: 2.45,
    bodyPad: 11 * t,
    cardTitleSize: 16.5 * t,
    cardTitleTop: 8 * t,
    cardTitleLh: 16.5 * t * 1.26,
    subSize: 13.6 * t,
    subLh: 13.6 * t * 1.3,
    onlineSize: 12.4 * t,
    peopleW: 14 * t,
    peopleH: 12 * t,
    dotSize: 5.5 * t,
    subGap: 4 * t,
    bodyBottom: 11 * t,
    ribbonW: 82 * t,
    ribbonH: 28 * t,
    ribbonFont: 14.5 * t,
    shieldW: 32 * t,
    shieldH: 34 * t,
    proW: 42 * t,
    proH: 34 * t,
    starW: 22 * t,
    starH: 23 * t,
    colW: 0,
    imgH: 0,
    rowH: 0,
  };
  const roomFlex = 1;
  const dailyFlex = 1.75;
  rooms.colW = (contentW - 3 * rooms.colGap) / (3 * roomFlex + dailyFlex) * roomFlex;
  rooms.imgH = rooms.colW / rooms.imgRatio;
  rooms.rowH =
    rooms.imgH +
    rooms.bodyPad +
    rooms.cardTitleTop +
    rooms.cardTitleLh +
    rooms.subGap +
    rooms.subLh +
    rooms.bodyBottom;

    const cardH = rooms.rowH;
  const giftH = cardH * 0.8;
  const giftW = giftH * (801 / 662);
  const giftLeft = 6 * t;
  const padR = 14 * t;

  const th = {
    kind,
    W,
    H,
    t,
    pad,
    contentW,
    topInset: insets.top,
    bottomInset: insets.bottom,
    topPad: 10 * t,
    topbar: {
      avatarW: 56 * t,
      avatarH: 61 * t,
      avatarGap: 13 * t,
      nameSize: 18 * t,
      badgeSize: 15.5 * t,
      badgeGap: 5 * t,
      levelSize: 13 * t,
      levelStar: 12.5 * t,
      levelGap: 5 * t,
      rowGap: 4 * t,
      progressW: 96 * t,
      progressH: 4.5 * t,
      pillH: 38 * t,
      pillRadius: 12 * t,
      pillPadH: 10 * t,
      coinH: 25 * t,
      diamondH: 23 * t,
      amountSize: 15.5 * t,
      plusSize: 21 * t,
      pillInnerGap: 5 * t,
      pillGap: 8 * t,
      bellH: 25 * t,
      bellBadge: 18 * t,
      bellBadgeFont: 10.5 * t,
      bellGap: 9 * t,
      gearSize: 24 * t,
      gearGap: 8 * t,
    },
    hero: heroTokens({
      height: 432 * hs,
      tableW: 500 * hs,
      tableH: 500 * 0.48 * hs,
      tableLeft: (contentW - 500 * hs) / 2,
      tableTop: 220 * hs,
      crestW: 214 * hs,
      crestTop: 19 * hs,
      taglineGap: 9 * hs,
      taglineSize: 12.4 * hs,
      taglineSpacing: 0.95 * hs,
      taglineLineW: 15 * hs,
      sparkleSize: 11 * hs,
      ctaGap: 9 * hs,
      ctaW: 240 * hs,
      cardsW: 186 * hs,
      cardsLeft: (contentW - 240 * hs) / 2 - 6 * hs - 186 * hs,
      cardsTop: 261.5 * hs,
      boardW: 172 * hs,
      boardRight: (contentW - 240 * hs) / 2 - 6 * hs - 172 * hs,
      boardTop: 258.1 * hs,
    }),
    quick: {
      tileH: 66 * t,
      radius: 12 * t,
      iconH: 32 * t,
      labelSize: 13.2 * t,
      iconGap: 4 * t,
      labelGap: 4 * t,
      gap: 11 * t,
      tileW: (contentW - 4 * 11 * t) / 5,
    },
    rooms,
    roomsRow: { gap: rooms.colGap, roomFlex, dailyFlex },
    daily: {
      inRow: true,
      radius: 15 * t,
      padR,
      cardH,
      giftH,
      giftW,
      giftLeft,
      giftTop: (cardH - giftH) * 0.45,
      titleSize: 19 * t,
      titleSubGap: 3 * t,
      subSize: 12.2 * t,
      subLh: 1.32,
      subBtnGap: 8 * t,
      btnW: 108 * t,
      btnH: 29 * t,
      btnFont: 13 * t,
      textInsetLeft: giftLeft + giftW + 2 * t,
    },
    nav: {
      Hn: 110.2 * t,
      edgeY: 13.3 * t,
      joinOffset: 97.8 * t,
      joinY: 37.3 * t,
      wallOffset: 48 * t,
      wallTop: 48 * t,
      bottomY: 96 * t,
      cornerR: 16 * t,
      emblem: 81.8 * t,
      emblemTop: 14.2 * t,
      iconTop: 43.6 * t,
      labelCy: 85.8 * t,
      labelSize: 13.1 * t,
      labelLh: 13.1 * t * 1.25,
      barY: 104.4 * t,
      barW: 46 * t,
      barH: 4.4 * t,
      glowRx: 56 * t,
      glowRy: 23 * t,
      items: LANDSCAPE_ICONS.map((it) => ({
        ...it,
        h: (it.key === 'home' ? 29 : it.key === 'profile' ? 28 : 29) * t,
      })),
    },
    spacers: [1, 2.2, 1.6, 1.5],
  } as Theme;
  return th;
}

export function useHomeTheme(): Theme {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  return computeTheme(W, H, insets);
}
