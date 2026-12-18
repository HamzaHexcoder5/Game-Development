import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';

export type IconProps = { size?: number; color?: string };

const GOLD = '#E3B96F';

export function IconTrophy({ size = 22, color = GOLD }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M7.8 3.6 H16.2 V8.8 C16.2 11.7 14.4 13.7 12 13.7 C9.6 13.7 7.8 11.7 7.8 8.8 Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Path
        d="M7.6 5.6 H4.9 C4.9 8.4 6.1 10 8.1 10.4 M16.4 5.6 H19.1 C19.1 8.4 17.9 10 15.9 10.4 M12 13.7 V17 M8.2 20.4 H15.8 L14.7 17 H9.3 Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M12 6.6 L12.8 8.4 L14.7 8.6 L13.3 9.9 L13.7 11.8 L12 10.8 L10.3 11.8 L10.7 9.9 L9.3 8.6 L11.2 8.4 Z"
        fill={color}
      />
    </Svg>
  );
}

export function IconGift({ size = 22, color = GOLD }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={4.6} y={10.8} width={14.8} height={9.8} rx={1.6} stroke={color} strokeWidth={1.8} />
      <Rect x={3.4} y={7.2} width={17.2} height={3.6} rx={1.2} stroke={color} strokeWidth={1.8} />
      <Path d="M12 7.2 V20.6" stroke={color} strokeWidth={1.8} />
      <Path
        d="M12 7.2 C10.5 7.2 7.4 6.8 7.4 4.9 C7.4 3.6 8.5 3 9.6 3 C11.1 3 12 4.6 12 7.2 Z M12 7.2 C13.5 7.2 16.6 6.8 16.6 4.9 C16.6 3.6 15.5 3 14.4 3 C12.9 3 12 4.6 12 7.2 Z"
        stroke={color}
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function IconStore({ size = 22, color = GOLD }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4.2 9.6 L5.6 4.4 H18.4 L19.8 9.6"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M4.2 9.6 C4.2 11.2 5.3 11.9 6.5 11.9 C7.7 11.9 8.4 11.2 8.4 9.6 C8.4 11.2 9.3 11.9 10.4 11.9 C11.5 11.9 12.3 11.2 12.3 9.6 C12.3 11.2 13.1 11.9 14.2 11.9 C15.3 11.9 16.2 11.2 16.2 9.6 C16.2 11.2 16.9 11.9 18.1 11.9 C19.3 11.9 20.4 11.2 20.4 9.6"
        stroke={color}
        strokeWidth={1.7}
        strokeLinejoin="round"
      />
      <Path
        d="M5.6 12.6 V19.4 C5.6 20 6 20.4 6.6 20.4 H17.4 C18 20.4 18.4 20 18.4 19.4 V12.6"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Path d="M9.8 20.4 V15.6 H14.2 V20.4" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
    </Svg>
  );
}

export function IconFriends({ size = 22, color = GOLD }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={9.2} cy={8.2} r={3.1} stroke={color} strokeWidth={1.8} />
      <Path
        d="M3.4 19.6 C3.4 16 5.9 13.7 9.2 13.7 C12.5 13.7 15 16 15 19.6"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Path
        d="M15.8 5.4 C17.6 5.7 18.9 7.2 18.9 9 C18.9 10.7 17.9 12 16.4 12.4 M17 13.9 C19.3 14.5 20.9 16.4 20.9 19.6"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function IconLeaderboard({ size = 22, color = GOLD }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={9.2} y={5.6} width={5.6} height={12.4} rx={1.2} stroke={color} strokeWidth={1.8} />
      <Rect x={3.4} y={11.4} width={5} height={6.6} rx={1.2} stroke={color} strokeWidth={1.8} />
      <Rect x={15.6} y={9.2} width={5} height={8.8} rx={1.2} stroke={color} strokeWidth={1.8} />
      <Path d="M2.8 20.4 H21.2" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path
        d="M12 2 L12.9 4.1 L15.2 4.3 L13.5 5.8 L14 8 L12 6.9 L10 8 L10.5 5.8 L8.8 4.3 L11.1 4.1 Z"
        fill={color}
      />
    </Svg>
  );
}

export function IconCrown({ size = 22, color = GOLD }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4.4 17.4 L3 7.6 L8.5 11.3 L12 5 L15.5 11.3 L21 7.6 L19.6 17.4 Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Path d="M4.4 20.4 H19.6" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Circle cx={12} cy={13.2} r={1.1} fill={color} />
    </Svg>
  );
}

export function IconRooms({ size = 22, color = GOLD }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5.6 20.6 V8.6 C5.6 5.6 8.4 3.4 12 3.4 C15.6 3.4 18.4 5.6 18.4 8.6 V20.6"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Path
        d="M9.2 20.6 V9.4 C9.2 7.9 10.4 6.8 12 6.8 C13.6 6.8 14.8 7.9 14.8 9.4 V20.6"
        stroke={color}
        strokeWidth={1.7}
        strokeLinecap="round"
      />
      <Circle cx={13.2} cy={14} r={0.9} fill={color} />
      <Path d="M3.4 20.6 H20.6" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function IconCalendar({ size = 22, color = GOLD }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={4.2} y={5.6} width={15.6} height={14.8} rx={2.2} stroke={color} strokeWidth={1.8} />
      <Path d="M4.2 10.2 H19.8 M8.4 3.6 V7.2 M15.6 3.6 V7.2" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M8.8 15 L11 17.2 L15.2 13" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function IconMedal({ size = 22, color = GOLD }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={9.4} r={5.2} stroke={color} strokeWidth={1.8} />
      <Path
        d="M8.8 13.8 L7.2 20.8 L12 18.4 L16.8 20.8 L15.2 13.8"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M12 6.6 L12.8 8.3 L14.7 8.5 L13.3 9.8 L13.7 11.7 L12 10.7 L10.3 11.7 L10.7 9.8 L9.3 8.5 L11.2 8.3 Z"
        fill={color}
      />
    </Svg>
  );
}

export function IconMessage({ size = 22, color = GOLD }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5.2 5.4 H18.8 C19.5 5.4 20 5.9 20 6.6 V14.8 C20 15.5 19.5 16 18.8 16 H11 L6.6 19.6 V16 H5.2 C4.5 16 4 15.5 4 14.8 V6.6 C4 5.9 4.5 5.4 5.2 5.4 Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Circle cx={8.6} cy={10.7} r={1.05} fill={color} />
      <Circle cx={12} cy={10.7} r={1.05} fill={color} />
      <Circle cx={15.4} cy={10.7} r={1.05} fill={color} />
    </Svg>
  );
}

export function IconProfile({ size = 22, color = GOLD }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={8} r={3.5} stroke={color} strokeWidth={1.8} />
      <Path
        d="M4.8 20 C4.8 16.2 7.9 13.8 12 13.8 C16.1 13.8 19.2 16.2 19.2 20"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function IconBell({ size = 22, color = GOLD }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6.2 17 H17.8 C17 16 16.6 14.4 16.6 12.4 V10.2 C16.6 7.2 14.6 5 12 5 C9.4 5 7.4 7.2 7.4 10.2 V12.4 C7.4 14.4 7 16 6.2 17 Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Path
        d="M10.2 19.4 C10.5 20.4 11.2 20.9 12 20.9 C12.8 20.9 13.5 20.4 13.8 19.4 M12 5 V3.4"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function IconSettings({ size = 22, color = GOLD }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={3.1} stroke={color} strokeWidth={1.8} />
      <Circle cx={12} cy={12} r={7.3} stroke={color} strokeWidth={1.8} />
      <Path
        d="M12 2.9 V5.2 M12 18.8 V21.1 M2.9 12 H5.2 M18.8 12 H21.1 M5.6 5.6 L7.2 7.2 M16.8 16.8 L18.4 18.4 M18.4 5.6 L16.8 7.2 M7.2 16.8 L5.6 18.4"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function IconLock({ size = 16, color = GOLD }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={5.2} y={10.6} width={13.6} height={9.8} rx={2.4} stroke={color} strokeWidth={1.9} />
      <Path d="M8.4 10.6 V8.2 C8.4 5.7 10.4 3.9 12 3.9 C13.6 3.9 15.6 5.7 15.6 8.2 V10.6" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
      <Circle cx={12} cy={15.4} r={1.5} fill={color} />
    </Svg>
  );
}

export function IconClock({ size = 14, color = '#8E94A8' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={8.4} stroke={color} strokeWidth={1.9} />
      <Path d="M12 7.4 V12 L15.2 14.2" stroke={color} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function IconSearch({ size = 18, color = '#9AA1B5' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={10.8} cy={10.8} r={6.2} stroke={color} strokeWidth={1.9} />
      <Path d="M15.6 15.6 L20 20" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
    </Svg>
  );
}

export function IconClose({ size = 18, color = '#E7E9F0' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M6 6 L18 18 M18 6 L6 18" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

export function IconChevronRight({ size = 16, color = GOLD }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M9 5.4 L15.8 12 L9 18.6" stroke={color} strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function IconBack({ size = 20, color = '#F2F3F8' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M19.4 12 H5 M11 5.6 L4.6 12 L11 18.4" stroke={color} strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function IconCheck({ size = 16, color = '#0F0C07' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4.6 12.6 L9.6 17.6 L19.4 6.8" stroke={color} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function IconSend({ size = 18, color = '#1A1206' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M3.4 11.2 L20.4 4 L15.6 20.2 L11.4 13.6 Z" fill={color} />
    </Svg>
  );
}

export function IconSparkle({ size = 16, color = GOLD }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M12 1.8 C12.9 8 16 11.1 22.2 12 C16 12.9 12.9 16 12 22.2 C11.1 16 8 12.9 1.8 12 C8 11.1 11.1 8 12 1.8 Z"
        fill={color}
      />
    </Svg>
  );
}

export function IconPlus({ size = 14, color = '#1A1206' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 5 V19 M5 12 H19" stroke={color} strokeWidth={2.4} strokeLinecap="round" />
    </Svg>
  );
}

export function IconCoin({ size = 16 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Defs>
        <LinearGradient id="icCoinG" x1="0.1" y1="0" x2="0.7" y2="1">
          <Stop offset="0" stopColor="#FFE9AE" />
          <Stop offset="0.5" stopColor="#E9BE6C" />
          <Stop offset="1" stopColor="#B07F33" />
        </LinearGradient>
      </Defs>
      <Circle cx={24} cy={24} r={20} fill="url(#icCoinG)" />
      <Circle cx={24} cy={24} r={15.6} fill="none" stroke="#7A561B" strokeOpacity={0.55} strokeWidth={2} />
      <Path
        d="M24 13.4 L27.4 20.6 L35.2 21.7 L29.6 27.1 L31 34.8 L24 31.2 L17 34.8 L18.4 27.1 L12.8 21.7 L20.6 20.6 Z"
        fill="#6B4A14"
      />
    </Svg>
  );
}

export function IconDiamond({ size = 16 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Defs>
        <LinearGradient id="icDiamG" x1="0.1" y1="0" x2="0.7" y2="1">
          <Stop offset="0" stopColor="#C9B6FF" />
          <Stop offset="0.5" stopColor="#8E7BF0" />
          <Stop offset="1" stopColor="#5A47C2" />
        </LinearGradient>
      </Defs>
      <Path d="M13 8 H35 L44 19 L24 42 L4 19 Z" fill="url(#icDiamG)" />
      <Path
        d="M4 19 H44 M13 8 L18 19 L24 42 M35 8 L30 19 L24 42 M18 19 H30"
        fill="none"
        stroke="#3A2D80"
        strokeOpacity={0.45}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function IconNews({ size = 20, color = GOLD }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={4} y={4.6} width={13.6} height={14.8} rx={2.2} stroke={color} strokeWidth={1.8} />
      <Path d="M17.6 8.4 H18.8 C19.6 8.4 20.2 9 20.2 9.8 V17.6 C20.2 18.8 19.4 19.6 18.2 19.6 H7.2" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M7.2 8.8 H14.2 M7.2 12 H14.2 M7.2 15.2 H11.6" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function IconSwords({ size = 20, color = GOLD }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M19.4 4.4 L12.8 11 M19.4 4.4 L20.4 7.8 L16.8 6.8 M7.6 12.6 L4.2 16 M9.4 14.4 L4.4 19.4 M8.2 13.2 L10.8 15.8"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M4.6 4.4 L11.2 11 M4.6 4.4 L3.6 7.8 L7.2 6.8 M16.4 12.6 L19.8 16 M14.6 14.4 L19.6 19.4 M15.8 13.2 L13.2 15.8"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function IconTrophyLine({ size = 20, color = GOLD }: IconProps) {
  return <IconTrophy size={size} color={color} />;
}

export function IconUsersLine({ size = 20, color = GOLD }: IconProps) {
  return <IconFriends size={size} color={color} />;
}

export function IconLeaderboardLine({ size = 20, color = GOLD }: IconProps) {
  return <IconLeaderboard size={size} color={color} />;
}

export function IconGearLine({ size = 20, color = GOLD }: IconProps) {
  return <IconSettings size={size} color={color} />;
}

export function IconSmile({ size = 20, color = '#9AA1B5' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={8.6} stroke={color} strokeWidth={1.8} />
      <Circle cx={8.8} cy={10} r={1.05} fill={color} />
      <Circle cx={15.2} cy={10} r={1.05} fill={color} />
      <Path d="M8.2 13.6 C9 15.7 10.4 16.8 12 16.8 C13.6 16.8 15 15.7 15.8 13.6" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function IconAttach({ size = 20, color = '#9AA1B5' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M15.4 8 L8.6 14.8 C7.8 15.6 7.8 16.9 8.6 17.7 C9.4 18.5 10.7 18.5 11.5 17.7 L17.6 11.6 C19.1 10.1 19.1 7.7 17.6 6.2 C16.1 4.7 13.7 4.7 12.2 6.2 L6 12.4 C4.2 14.2 4.2 17 6 18.8 C7.8 20.6 10.6 20.6 12.4 18.8 L16.6 14.6"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function IconTicks({ size = 15, color = '#6FE3FF' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M2.2 12.8 L6 16.6 L12.6 8.6 M10 15.2 L12.2 17.4 L20.6 7.8" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function IconTrendUp({ size = 14, color = '#49D69B' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 16.4 L10 10.4 L13.6 14 L20 7.6 M20 7.6 H15 M20 7.6 V12.6" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function IconTrendDown({ size = 14, color = '#F0567A' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 7.6 L10 13.6 L13.6 10 L20 16.4 M20 16.4 H15 M20 16.4 V11.4" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
