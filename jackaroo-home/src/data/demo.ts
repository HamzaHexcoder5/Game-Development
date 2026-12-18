import type { ImageSourcePropType } from 'react-native';
import { images } from '../assets/images';

export type GameItem = {
  name: string;
  category: string;
  live?: boolean;
  art: ImageSourcePropType;
};

export const LIVE_GAME: GameItem = {
  name: 'Jackaroo',
  category: 'Board',
  live: true,
  art: images.gameJackaroo,
};

export const COMING_SOON_GAMES: GameItem[] = [
  { name: 'Baloot', category: 'Cards', art: images.gameBaloot },
  { name: 'Tarneeb', category: 'Cards', art: images.gameTarneeb },
  { name: 'Hand', category: 'Cards', art: images.gameHand },
  { name: 'Domino', category: 'Tiles', art: images.gameDomino },
  { name: 'Ludo', category: 'Board', art: images.gameLudo },
  { name: 'Chess', category: 'Strategy', art: images.gameChess },
  { name: 'Backgammon', category: 'Board', art: images.gameBackgammon },
  { name: 'Trix', category: 'Cards', art: images.gameTrix },
  { name: 'Color Clash', category: 'Party', art: images.gameColorClash },
  { name: 'Rummy', category: 'Cards', art: images.gameRummy },
  { name: 'Carrom', category: 'Board', art: images.gameCarrom },
];

export const ALL_GAMES: GameItem[] = [LIVE_GAME, ...COMING_SOON_GAMES];

export type Tournament = {
  id: string;
  name: string;
  status: 'In progress' | 'Registration open' | 'Upcoming';
  format: string;
  filled: number;
  total: number;
  prize: number;
  entry: number;
  blurb: string;
  art: ImageSourcePropType;
};

export const TOURNAMENTS: Tournament[] = [
  {
    id: 'royal-majlis',
    name: 'Royal Majlis Championship',
    status: 'In progress',
    format: 'Knockout',
    filled: 8,
    total: 8,
    prize: 15000,
    entry: 80,
    blurb: 'The flagship knockout of the season',
    art: images.tourRoyal,
  },
  {
    id: 'desert-falcon',
    name: 'Desert Falcon Cup',
    status: 'Registration open',
    format: 'Knockout',
    filled: 6,
    total: 16,
    prize: 20000,
    entry: 100,
    blurb: '16 seats · falcon cup glory awaits',
    art: images.tourFalcon,
  },
  {
    id: 'weekend-blitz',
    name: 'Weekend Blitz',
    status: 'Upcoming',
    format: 'Round robin',
    filled: 0,
    total: 6,
    prize: 3000,
    entry: 15,
    blurb: 'Fast round-robin weekend series',
    art: images.tourBlitz,
  },
];

export type Friend = {
  id: string;
  name: string;
  latin: string;
  handle: string;
  level: number;
  region: string;
  mutual: number;
  online: boolean;
  avatar: ImageSourcePropType;
  status: string;
};

export const FRIENDS: Friend[] = [
  {
    id: 'abufahad',
    name: 'أبو فهد',
    latin: 'Abu Fahad',
    handle: '@demo_abufahad',
    level: 31,
    region: 'SA',
    mutual: 2,
    online: true,
    avatar: images.avatarAbuFahad,
    status: 'Playing Royal Majlis table',
  },
  {
    id: 'noura',
    name: 'نورة',
    latin: 'Noura',
    handle: '@demo_noura',
    level: 27,
    region: 'KW',
    mutual: 0,
    online: true,
    avatar: images.avatarNoura,
    status: 'In the Classic Room lobby',
  },
  {
    id: 'saqr',
    name: 'صقر',
    latin: 'Saqr',
    handle: '@demo_saqr',
    level: 25,
    region: 'AE',
    mutual: 0,
    online: true,
    avatar: images.avatarSaqr,
    status: 'Watching Desert Falcon Cup',
  },
  {
    id: 'layan',
    name: 'ليان',
    latin: 'Layan',
    handle: '@demo_layan',
    level: 23,
    region: 'QA',
    mutual: 0,
    online: true,
    avatar: images.avatarLayan,
    status: 'Browsing the Store',
  },
];

export const FRIEND_REQUEST = {
  id: 'khaled',
  name: 'خالد',
  latin: 'Khaled',
  handle: '@demo_khaled',
  level: 22,
  region: 'SA',
  avatar: images.avatarSaqr,
};

export const SUGGESTED_PLAYERS = [
  {
    id: 'majed',
    name: 'ماجد',
    latin: 'Majed',
    handle: '@demo_majed',
    level: 29,
    region: 'SA',
    avatar: images.avatarAbuFahad,
  },
  {
    id: 'reem',
    name: 'ريم',
    latin: 'Reem',
    handle: '@demo_reem',
    level: 26,
    region: 'AE',
    avatar: images.avatarNoura,
  },
  {
    id: 'faisal',
    name: 'فيصل',
    latin: 'Faisal',
    handle: '@demo_faisal',
    level: 33,
    region: 'KW',
    avatar: images.avatarSaqr,
  },
];

export type LeaderRow = {
  rank: number;
  name: string;
  points: number;
  wins: number;
  you?: boolean;
  move?: number;
  avatar?: ImageSourcePropType;
};

export const LEADERBOARD: LeaderRow[] = [
  { rank: 1, name: 'Sahm', points: 222, wins: 148, move: 0 },
  { rank: 2, name: 'Hamza88', points: 111, wins: 96, you: true, move: 2 },
  { rank: 3, name: 'Layla', points: 67, wins: 71, move: -1 },
  { rank: 4, name: 'Fahad', points: 29, wins: 39, move: 1 },
  { rank: 5, name: 'Noor', points: 2, wins: 12, move: -2 },
];

export const LEADERBOARD_ALLTIME: LeaderRow[] = [
  { rank: 1, name: 'Sahm', points: 1482, wins: 962, move: 1 },
  { rank: 2, name: 'Fahad', points: 1203, wins: 841, move: -1 },
  { rank: 3, name: 'Hamza88', points: 986, wins: 708, you: true, move: 1 },
  { rank: 4, name: 'Layla', points: 874, wins: 655, move: 0 },
  { rank: 5, name: 'Noor', points: 512, wins: 402, move: 2 },
];

export const LEADERBOARD_FRIENDS: LeaderRow[] = [
  { rank: 1, name: 'Abu Fahad', points: 188, wins: 121, move: 1, avatar: images.avatarAbuFahad },
  { rank: 2, name: 'Saqr', points: 142, wins: 96, move: 2, avatar: images.avatarSaqr },
  { rank: 3, name: 'Hamza88', points: 111, wins: 96, you: true, move: -1 },
  { rank: 4, name: 'Layan', points: 96, wins: 74, move: 0, avatar: images.avatarLayan },
  { rank: 5, name: 'Noura', points: 74, wins: 58, move: -2, avatar: images.avatarNoura },
];

export type StoreItem = {
  id: string;
  name: string;
  sub: string;
  desc: string;
  price: number | null;
  priceText?: string;
  oldPrice?: number;
  currency: 'iap' | 'coins' | 'diamonds';
  art?: ImageSourcePropType;
  badge?: string;
  discount?: string;
  timer?: boolean;
  grantCoins?: number;
  grantDiamonds?: number;
  cosmetic?: boolean;
};

const FRAME_ITEM: StoreItem = {
  id: 'desert-gold-frame',
  name: 'Desert Gold Frame',
  sub: 'Golden avatar frame',
  desc: 'Legendary animated frame to crown your avatar.',
  price: 8000,
  currency: 'coins',
  art: images.storeFrame,
  badge: 'Legendary',
  cosmetic: true,
};

const FALCON_ITEM: StoreItem = {
  id: 'falcon-knight',
  name: 'Falcon Knight',
  sub: 'Legendary 3D character skin',
  desc: 'Legendary 3D character skin.',
  price: 300,
  currency: 'diamonds',
  art: images.storeFalcon,
  badge: 'Legendary',
  cosmetic: true,
};

const ROYAL_CHEST_ITEM: StoreItem = {
  id: 'royal-chest',
  name: 'Royal Chest',
  sub: 'Premium bundle',
  desc: "Contains: Sultan's Crest frame + Royal Majlis room...",
  price: 520,
  oldPrice: 650,
  currency: 'diamonds',
  art: images.storeRoyalChest,
  badge: 'Legendary',
  discount: '-20%',
  timer: true,
  cosmetic: true,
};

const COINS_CHEST: StoreItem = {
  id: 'chest-of-coins',
  name: 'Chest of Coins',
  sub: 'In-app purchase',
  desc: '25,000 coins delivered to your balance.',
  price: null,
  priceText: '$4.99',
  currency: 'iap',
  art: images.storeCoins,
  badge: 'Best Value',
  grantCoins: 25000,
};

export const FEATURED_OFFERS: StoreItem[] = [
  COINS_CHEST,
  FRAME_ITEM,
  FALCON_ITEM,
  ROYAL_CHEST_ITEM,
];

const COIN_BUNDLES: StoreItem[] = [
  {
    id: 'coins-pouch',
    name: 'Pouch of Coins',
    sub: '5,000 coins',
    desc: 'A handy pouch for daily tables.',
    price: null,
    priceText: '$1.99',
    currency: 'iap',
    art: images.storeCoins,
    grantCoins: 5000,
  },
  {
    id: 'coins-vault',
    name: 'Royal Vault',
    sub: '70,000 coins',
    desc: 'The treasury of champions.',
    price: null,
    priceText: '$9.99',
    currency: 'iap',
    art: images.storeRoyalChest,
    grantCoins: 70000,
  },
];

const DIAMOND_BUNDLES: StoreItem[] = [
  {
    id: 'gems-300',
    name: '300 Diamonds',
    sub: 'Starter gems',
    desc: 'Enough for a legendary avatar skin.',
    price: null,
    priceText: '$1.99',
    currency: 'iap',
    grantDiamonds: 300,
  },
  {
    id: 'gems-650',
    name: '650 Diamonds',
    sub: 'Popular gems',
    desc: 'Unlock premium chests and skins.',
    price: null,
    priceText: '$4.99',
    currency: 'iap',
    grantDiamonds: 650,
  },
  {
    id: 'gems-1400',
    name: '1,400 Diamonds',
    sub: 'Royal gems',
    desc: 'Best value for collectors.',
    price: null,
    priceText: '$9.99',
    currency: 'iap',
    grantDiamonds: 1400,
  },
];

const ROYAL_THEME: StoreItem = {
  id: 'royal-table-theme',
  name: 'Royal Majlis Theme',
  sub: 'Table theme',
  desc: 'Transform your tables into a royal majlis.',
  price: 12000,
  currency: 'coins',
  art: images.roomPro,
  badge: 'Legendary',
  cosmetic: true,
};

export const STORE_TABS: {
  key: 'offers' | 'coins' | 'diamonds' | 'cosmetics';
  label: string;
}[] = [
  { key: 'offers', label: 'Offers' },
  { key: 'coins', label: 'Coins' },
  { key: 'diamonds', label: 'Diamonds' },
  { key: 'cosmetics', label: 'Cosmetics' },
];

export const STORE_ITEMS: StoreItem[] = [
  ...FEATURED_OFFERS,
  ...COIN_BUNDLES,
  ...DIAMOND_BUNDLES,
  ROYAL_THEME,
];

export const STORE_BY_TAB: Record<
  'offers' | 'coins' | 'diamonds' | 'cosmetics',
  StoreItem[]
> = {
  offers: FEATURED_OFFERS,
  coins: [COINS_CHEST, ...COIN_BUNDLES],
  diamonds: DIAMOND_BUNDLES,
  cosmetics: [FRAME_ITEM, FALCON_ITEM, ROYAL_CHEST_ITEM, ROYAL_THEME],
};

export const NEWS: {
  tag: string;
  title: string;
  body: string;
  art: ImageSourcePropType;
  meta: string;
}[] = [
  {
    tag: 'Rules',
    title: 'Rules: AGK Classic',
    body: 'AGK Classic rule set — learn every card.',
    art: images.newsRules,
    meta: '2 min read',
  },
  {
    tag: 'Announcement',
    title: 'Welcome to the preview',
    body: 'Demo build — sample players, no cash value.',
    art: images.newsWelcome,
    meta: '1 min read',
  },
];

export const RECENT_MATCHES: {
  players: string;
  time: string;
  stake: number;
}[] = [
  { players: 'Sahm · Layla · Fahad', time: '13 hours ago', stake: 35 },
  { players: 'Sahm · Layla · Fahad', time: '22 hours ago', stake: 45 },
];

export const ACHIEVEMENTS: {
  id: string;
  title: string;
  desc: string;
  reward: number;
  progress: number;
  goal: number;
  icon: 'trophy' | 'crown' | 'store' | 'friends' | 'calendar' | 'swords';
}[] = [
  {
    id: 'first-win',
    title: 'First Victory',
    desc: 'Win your first Jackaroo table',
    reward: 200,
    progress: 1,
    goal: 1,
    icon: 'trophy',
  },
  {
    id: 'jackaroo-master',
    title: 'Jackaroo Master',
    desc: 'Play 100 Jackaroo matches',
    reward: 1000,
    progress: 64,
    goal: 100,
    icon: 'crown',
  },
  {
    id: 'royal-collector',
    title: 'Royal Collector',
    desc: 'Own 3 store items',
    reward: 500,
    progress: 1,
    goal: 3,
    icon: 'store',
  },
  {
    id: 'tournament-regular',
    title: 'Tournament Regular',
    desc: 'Register in 3 tournaments',
    reward: 300,
    progress: 1,
    goal: 3,
    icon: 'swords',
  },
  {
    id: 'social-butterfly',
    title: 'Social Butterfly',
    desc: 'Invite 5 friends to a table',
    reward: 250,
    progress: 2,
    goal: 5,
    icon: 'friends',
  },
  {
    id: 'streak-keeper',
    title: 'Streak Keeper',
    desc: 'Claim daily rewards 7 days in a row',
    reward: 600,
    progress: 4,
    goal: 7,
    icon: 'calendar',
  },
];
