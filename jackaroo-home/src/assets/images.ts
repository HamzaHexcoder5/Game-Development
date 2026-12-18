import type { ImageSourcePropType } from 'react-native';

export type IconKey =
  | 'coin'
  | 'diamond'
  | 'plus'
  | 'bell'
  | 'settings'
  | 'navHome'
  | 'navGames'
  | 'navShop'
  | 'navProfile';

export const images = {
  crestTop: require('../../assets/noirvale/hero_master/crest_top.png') as ImageSourcePropType,
  crestWingLeft: require('../../assets/noirvale/hero_master/crest_wing-left.png') as ImageSourcePropType,
  crestWingRight: require('../../assets/noirvale/hero_master/crest_wing-right.png') as ImageSourcePropType,
  crestBottom: require('../../assets/noirvale/hero_master/crest_bottom.png') as ImageSourcePropType,
  crestName: require('../../assets/noirvale/hero_master/crest_name.png') as ImageSourcePropType,
  crestCrown: require('../../assets/noirvale/hero_master/crest_crown.png') as ImageSourcePropType,
  crestCrownBase: require('../../assets/noirvale/hero_master/crest_crown_base.png') as ImageSourcePropType,
  splashBg: require('../../assets/noirvale/splash_bg.jpg') as ImageSourcePropType,
  heroCardsMaster: require('../../assets/noirvale/hero_master/hero_cards_master.png') as ImageSourcePropType,
  heroBoardMaster: require('../../assets/noirvale/hero_master/hero_board_master.png') as ImageSourcePropType,
  playPlateMaster: require('../../assets/noirvale/hero_master/play_plate_master.png') as ImageSourcePropType,
  emblem: require('../../assets/noirvale/emblem.png') as ImageSourcePropType,
  avatar: require('../../assets/noirvale/avatar.png') as ImageSourcePropType,
  gift: require('../../assets/noirvale/gift_box.png') as ImageSourcePropType,
  roomBeginner: require('../../assets/noirvale/room_beginner_warm.jpg') as ImageSourcePropType,
  roomClassic: require('../../assets/noirvale/room_classic_warm.jpg') as ImageSourcePropType,
  roomPro: require('../../assets/noirvale/room_pro_warm.jpg') as ImageSourcePropType,
  gameJackaroo: require('../../assets/noirvale/games/jackaroo.jpg') as ImageSourcePropType,
  gameBaloot: require('../../assets/noirvale/games/baloot.jpg') as ImageSourcePropType,
  gameTarneeb: require('../../assets/noirvale/games/tarneeb.jpg') as ImageSourcePropType,
  gameHand: require('../../assets/noirvale/games/hand.jpg') as ImageSourcePropType,
  gameDomino: require('../../assets/noirvale/games/domino.jpg') as ImageSourcePropType,
  gameLudo: require('../../assets/noirvale/games/ludo.jpg') as ImageSourcePropType,
  gameChess: require('../../assets/noirvale/games/chess.jpg') as ImageSourcePropType,
  gameBackgammon: require('../../assets/noirvale/games/backgammon.jpg') as ImageSourcePropType,
  gameTrix: require('../../assets/noirvale/games/trix.jpg') as ImageSourcePropType,
  gameColorClash: require('../../assets/noirvale/games/colorclash.jpg') as ImageSourcePropType,
  gameRummy: require('../../assets/noirvale/games/rummy.jpg') as ImageSourcePropType,
  gameCarrom: require('../../assets/noirvale/games/carrom.jpg') as ImageSourcePropType,
  storeCoins: require('../../assets/noirvale/store/coins.jpg') as ImageSourcePropType,
  storeFrame: require('../../assets/noirvale/store/frame.jpg') as ImageSourcePropType,
  storeFalcon: require('../../assets/noirvale/store/falcon.jpg') as ImageSourcePropType,
  storeRoyalChest: require('../../assets/noirvale/store/royalchest.jpg') as ImageSourcePropType,
  newsRules: require('../../assets/noirvale/news/rules.jpg') as ImageSourcePropType,
  tourRoyal: require('../../assets/noirvale/tournaments/royal.jpg') as ImageSourcePropType,
  tourFalcon: require('../../assets/noirvale/tournaments/falcon.jpg') as ImageSourcePropType,
  tourBlitz: require('../../assets/noirvale/tournaments/blitz.jpg') as ImageSourcePropType,
  newsWelcome: require('../../assets/noirvale/news/welcome.jpg') as ImageSourcePropType,
  avatarAbuFahad: require('../../assets/noirvale/avatars/abufahad.jpg') as ImageSourcePropType,
  avatarNoura: require('../../assets/noirvale/avatars/noura.jpg') as ImageSourcePropType,
  avatarSaqr: require('../../assets/noirvale/avatars/saqr.jpg') as ImageSourcePropType,
  avatarLayan: require('../../assets/noirvale/avatars/layan.jpg') as ImageSourcePropType,
};

export const icons: Record<IconKey, { source: ImageSourcePropType; aspect: number }> = {
  coin: { source: require('../../assets/noirvale/v_coin.png'), aspect: 296 / 296 },
  diamond: { source: require('../../assets/noirvale/v_diamond.png'), aspect: 344 / 295 },
  plus: { source: require('../../assets/noirvale/ic_plus.png'), aspect: 1 },
  bell: { source: require('../../assets/noirvale/v_bell.png'), aspect: 254 / 304 },
  settings: { source: require('../../assets/noirvale/ic_settings.png'), aspect: 180 / 179 },
  navHome: { source: require('../../assets/noirvale/v_home.png'), aspect: 252 / 244 },
  navGames: { source: require('../../assets/noirvale/v_cards.png'), aspect: 309 / 263 },
  navShop: { source: require('../../assets/noirvale/v_shop.png'), aspect: 248 / 244 },
  navProfile: { source: require('../../assets/noirvale/v_profile.png'), aspect: 214 / 245 },
};
