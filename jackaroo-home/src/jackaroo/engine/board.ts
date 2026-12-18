export type Team = 'blue' | 'red' | 'green' | 'gold';
export type Pad = 'green' | 'yellow' | 'red' | 'blue';

export const TEAMS: Team[] = ['blue', 'red', 'green', 'gold'];
export const TURN_ORDER: Team[] = ['gold', 'red', 'blue', 'green'];

export const NEXT_TURN: Record<Team, Team> = {
  gold: 'red',
  red: 'blue',
  blue: 'green',
  green: 'gold',
};

export const PARTNER: Record<Team, Team> = {
  gold: 'blue',
  blue: 'gold',
  red: 'green',
  green: 'red',
};

export const OPPONENTS: Record<Team, [Team, Team]> = {
  gold: ['red', 'green'],
  blue: ['red', 'green'],
  red: ['gold', 'blue'],
  green: ['gold', 'blue'],
};

export const PAD_OF: Record<Team, Pad> = {
  blue: 'green',
  red: 'red',
  green: 'yellow',
  gold: 'blue',
};

export const SIDE_OF: Record<Team, 'gold' | 'red'> = {
  gold: 'gold',
  blue: 'gold',
  red: 'red',
  green: 'red',
};

export const MARBLES_PER_PLAYER = 4;
export const TRACK_LEN = 76;
export const SAFE_PLACES = 4;
export const SAFE_START = TRACK_LEN;
export const MAX_PROGRESS = TRACK_LEN + SAFE_PLACES - 1;

const px = (v: number) => v / 1024;

export const HOME_HOLES_PX: Record<Pad, [number, number][]> = {
  green: [
    [263, 263],
    [234, 292],
    [292, 292],
    [263, 321],
  ],
  yellow: [
    [752, 263],
    [724, 292],
    [781, 292],
    [752, 321],
  ],
  red: [
    [263, 703],
    [234, 732],
    [292, 732],
    [263, 761],
  ],
  blue: [
    [752, 703],
    [724, 732],
    [781, 732],
    [752, 761],
  ],
};

export const HOME_HOLES: Record<Pad, [number, number][]> = {
  green: HOME_HOLES_PX.green.map(([x, y]) => [px(x), px(y)]),
  yellow: HOME_HOLES_PX.yellow.map(([x, y]) => [px(x), px(y)]),
  red: HOME_HOLES_PX.red.map(([x, y]) => [px(x), px(y)]),
  blue: HOME_HOLES_PX.blue.map(([x, y]) => [px(x), px(y)]),
};

export const TRACK_PX: [number, number][] = [
  [436, 304],
  [436, 267],
  [436, 230],
  [436, 193],
  [436, 156],
  [436, 119],
  [473, 119],
  [511, 119],
  [548, 119],
  [585, 119],
  [585, 156],
  [585, 193],
  [585, 230],
  [585, 267],
  [585, 304],
  [611, 330],
  [638, 358],
  [664, 383],
  [691, 410],
  [718, 436],
  [754, 437],
  [791, 437],
  [828, 437],
  [866, 437],
  [903, 437],
  [903, 475],
  [903, 512],
  [903, 549],
  [902, 586],
  [866, 586],
  [828, 586],
  [791, 586],
  [754, 586],
  [718, 587],
  [690, 614],
  [664, 640],
  [637, 666],
  [611, 693],
  [585, 719],
  [585, 756],
  [585, 793],
  [585, 830],
  [585, 867],
  [585, 904],
  [547, 905],
  [511, 904],
  [473, 904],
  [436, 904],
  [436, 867],
  [436, 830],
  [436, 793],
  [436, 756],
  [436, 719],
  [410, 693],
  [385, 669],
  [356, 640],
  [330, 614],
  [303, 586],
  [266, 586],
  [229, 586],
  [192, 586],
  [156, 586],
  [118, 586],
  [118, 549],
  [118, 512],
  [118, 473],
  [118, 437],
  [155, 437],
  [192, 437],
  [229, 437],
  [266, 437],
  [303, 437],
  [330, 409],
  [356, 383],
  [383, 358],
  [409, 331],
];

export const TRACK: [number, number][] = TRACK_PX.map(([x, y]) => [px(x), px(y)]);

export const SAFE_LANES_PX: Record<Team, [number, number][]> = {
  blue: [
    [511, 267.6],
    [511, 230.3],
    [511, 193.5],
    [511, 156.4],
  ],
  green: [
    [755.1, 512.8],
    [792.2, 512.8],
    [829.1, 512.8],
    [866.3, 512.7],
  ],
  gold: [
    [511.1, 756.6],
    [511.1, 793.8],
    [511.2, 830.9],
    [511.2, 867.9],
  ],
  red: [
    [267.2, 512.9],
    [230.4, 512.8],
    [193.5, 512.7],
    [156.3, 512.8],
  ],
};

export const SAFE_LANES: Record<Team, [number, number][]> = {
  blue: SAFE_LANES_PX.blue.map(([x, y]) => [px(x), px(y)]),
  green: SAFE_LANES_PX.green.map(([x, y]) => [px(x), px(y)]),
  gold: SAFE_LANES_PX.gold.map(([x, y]) => [px(x), px(y)]),
  red: SAFE_LANES_PX.red.map(([x, y]) => [px(x), px(y)]),
};

const trackIndex = (x: number, y: number) =>
  TRACK_PX.findIndex(([tx, ty]) => tx === x && ty === y);

export const START_INDEX: Record<Team, number> = {
  blue: trackIndex(436, 304),
  green: trackIndex(718, 436),
  gold: trackIndex(718, 587),
  red: trackIndex(330, 614),
};
