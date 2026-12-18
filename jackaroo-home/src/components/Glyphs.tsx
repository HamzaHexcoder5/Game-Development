import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Stop,
} from 'react-native-svg';

const STAR_PATH =
  'M12 1.6 L14.82 8.72 L22.46 9.2 L16.57 14.08 L18.47 21.5 L12 17.4 L5.53 21.5 L7.43 14.08 L1.54 9.2 L9.18 8.72 Z';

export function VerifiedBadge({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16">
      <Defs>
        <LinearGradient id="nvVb" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#69B7FF" />
          <Stop offset="1" stopColor="#2563EB" />
        </LinearGradient>
      </Defs>
      <Circle cx="8" cy="8" r="7.3" fill="url(#nvVb)" stroke="#A9D3FF" strokeWidth="0.9" />
      <Path
        d="M4.5 8.3 L6.8 10.6 L11.5 5.7"
        stroke="#FFFFFF"
        strokeWidth="1.9"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function StarGlyph({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Defs>
        <LinearGradient id="nvLvStar" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFF4BE" />
          <Stop offset="0.55" stopColor="#E7BE5E" />
          <Stop offset="1" stopColor="#B07E2B" />
        </LinearGradient>
      </Defs>
      <Path d={STAR_PATH} fill="url(#nvLvStar)" stroke="#6B4A12" strokeWidth="0.8" />
    </Svg>
  );
}

export function PeopleGlyph({
  w,
  h,
  color = '#D9D5CC',
}: {
  w: number;
  h: number;
  color?: string;
}) {
  return (
    <Svg width={w} height={h} viewBox="0 0 18 15">
      <Circle cx="6.2" cy="4.6" r="3.1" fill={color} />
      <Path d="M0.7 14.4 C0.7 11.1 3.2 8.9 6.2 8.9 C9.2 8.9 11.7 11.1 11.7 14.4 Z" fill={color} />
      <Circle cx="12.9" cy="5.6" r="2.4" fill={color} opacity="0.9" />
      <Path
        d="M12.1 14.4 C12.1 11.9 13.5 10.2 15.3 10.2 C16.1 10.2 16.9 10.5 17.5 11.1 C17.9 11.6 18 12.1 18 12.7 L18 14.4 Z"
        fill={color}
        opacity="0.9"
      />
    </Svg>
  );
}

export function ShieldBadge({
  w,
  h,
  tone,
}: {
  w: number;
  h: number;
  tone: 'gold' | 'copper';
}) {
  const gold = tone === 'gold';
  const id = gold ? 'nvShG' : 'nvShC';
  const strokeA = gold ? '#FBE7B2' : '#F8DCCB';
  const strokeB = gold ? '#C29245' : '#B25E4C';
  const strokeC = gold ? '#7E5A24' : '#6E2D26';
  const starA = gold ? '#FFF4C8' : '#FFEDE2';
  const starB = gold ? '#E5B958' : '#E89582';
  const starC = gold ? '#A67428' : '#A85746';
  return (
    <Svg width={w} height={h} viewBox="0 0 36 40">
      <Defs>
        <LinearGradient id={`${id}Rim`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={strokeA} />
          <Stop offset="0.5" stopColor={strokeB} />
          <Stop offset="1" stopColor={strokeC} />
        </LinearGradient>
        <LinearGradient id={`${id}Star`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={starA} />
          <Stop offset="0.55" stopColor={starB} />
          <Stop offset="1" stopColor={starC} />
        </LinearGradient>
        <LinearGradient id={`${id}Bg`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={gold ? '#3A2C16' : '#3C201A'} />
          <Stop offset="1" stopColor="#0E0C0A" />
        </LinearGradient>
      </Defs>
      <Path
        d="M18 1.6 L33.4 6.8 V20.4 C33.4 29.3 26.5 34.9 18 38.4 C9.5 34.9 2.6 29.3 2.6 20.4 V6.8 Z"
        fill={`url(#${id}Bg)`}
        stroke={`url(#${id}Rim)`}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <Path
        d="M18 5.6 L29.8 9.6 V20.2 C29.8 27.2 24.4 31.8 18 34.8 C11.6 31.8 6.2 27.2 6.2 20.2 V9.6 Z"
        fill={`url(#${id}Bg)`}
        stroke={strokeA}
        strokeOpacity="0.55"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <Path
        d={STAR_PATH}
        fill={`url(#${id}Star)`}
        stroke={gold ? '#6B4A12' : '#5E2A20'}
        strokeWidth="0.7"
        transform="translate(10.1 10.2) scale(0.66)"
      />
    </Svg>
  );
}

export function GoldStarBadge({ w, h }: { w: number; h: number }) {
  return (
    <Svg width={w} height={h} viewBox="0 0 26 26">
      <Defs>
        <LinearGradient id="nvGsBody" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFF7CF" />
          <Stop offset="0.5" stopColor="#F0C462" />
          <Stop offset="1" stopColor="#B27E28" />
        </LinearGradient>
      </Defs>
      <Path
        d={STAR_PATH}
        fill="url(#nvGsBody)"
        stroke="#7A5518"
        strokeWidth="0.9"
        transform="translate(1 1.4)"
      />
    </Svg>
  );
}

export function CrownGlyph({ w, h }: { w: number; h: number }) {
  return (
    <Svg width={w} height={h} viewBox="0 0 28 20">
      <Defs>
        <LinearGradient id="nvCrown" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFF1B8" />
          <Stop offset="0.55" stopColor="#E7BE5E" />
          <Stop offset="1" stopColor="#A9792A" />
        </LinearGradient>
      </Defs>
      <Path
        d="M3 15.2 L1.4 5.2 L8.4 10 L14 2 L19.6 10 L26.6 5.2 L25 15.2 Z"
        fill="url(#nvCrown)"
        stroke="#6B4A12"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <Path
        d="M3.2 16.4 L24.8 16.4 L24.8 18.6 Q 24.8 19.2 24.2 19.2 L3.8 19.2 Q 3.2 19.2 3.2 18.6 Z"
        fill="url(#nvCrown)"
        stroke="#6B4A12"
        strokeWidth="0.7"
      />
      <Circle cx="14" cy="10.6" r="1.5" fill="#9A6A22" />
    </Svg>
  );
}
