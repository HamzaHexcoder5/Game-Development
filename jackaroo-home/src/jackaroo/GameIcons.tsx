import Svg, { Circle, Path, Rect } from 'react-native-svg';

type IconProps = {
  size?: number;
  color?: string;
  strokeWidth?: number;
};

export function IconMic({ size = 18, color = '#F4F6FB' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={8.5} y={2.8} width={7} height={11.4} rx={3.5} stroke={color} strokeWidth={1.8} />
      <Path
        d="M5.4 11.2 C5.4 15 8.2 17.8 12 17.8 C15.8 17.8 18.6 15 18.6 11.2 M12 17.8 V21.2 M8.6 21.2 H15.4"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function IconMicOff({ size = 18, color = '#F4F6FB' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M9 6.2 C9 4.2 10.3 2.8 12 2.8 C13.7 2.8 15 4.2 15 6.2 V10 M15.5 13.2 C15.5 13.6 15.5 14 15.4 14.3 C14.8 15.6 13.5 16.4 12 16.4 C10.2 16.4 8.8 15.1 8.5 13.3 V10.6"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Path
        d="M5.4 11.2 C5.4 15 8.2 17.8 12 17.8 C15.8 17.8 18.6 15 18.6 11.2 M12 17.8 V21.2 M8.6 21.2 H15.4 M4 3.8 L20 20.2"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function IconWifi({ size = 18, color = '#F3D79F' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3.4 9.2 C8.2 4.7 15.8 4.7 20.6 9.2 M6.4 12.8 C9.6 9.8 14.4 9.8 17.6 12.8 M9.4 16.3 C10.9 15 13.1 15 14.6 16.3"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
      />
      <Circle cx={12} cy={19.3} r={1.4} fill={color} />
    </Svg>
  );
}

export function IconGear({ size = 18, color = '#F3D79F' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={3} stroke={color} strokeWidth={1.8} />
      <Path
        d="M12 2.8 V5 M12 19 V21.2 M2.8 12 H5 M19 12 H21.2 M5.5 5.5 L7.1 7.1 M16.9 16.9 L18.5 18.5 M18.5 5.5 L16.9 7.1 M7.1 16.9 L5.5 18.5"
        stroke={color}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      <Circle cx={12} cy={12} r={7.2} stroke={color} strokeWidth={1.6} />
    </Svg>
  );
}

export function IconBolt({ size = 18, color = '#2A1C07' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M13.4 2.4 L5.6 13.2 H11 L10.2 21.6 L18.4 10.4 H12.8 Z"
        fill={color}
        stroke={color}
        strokeWidth={0.6}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function IconUsers({ size = 18, color = '#F3D79F' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={9} cy={8.4} r={3.2} stroke={color} strokeWidth={1.8} />
      <Path
        d="M3.4 19.4 C3.4 15.9 5.7 13.7 9 13.7 C12.3 13.7 14.6 15.9 14.6 19.4"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <Path
        d="M15.2 5.7 C17.2 6.1 18.6 7.7 18.6 9.6 C18.6 11.3 17.6 12.6 16.2 13.2 M17 14.4 C19.5 15 21 16.8 21 19.4"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function IconTeams({ size = 18, color = '#F3D79F' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 3.2 L19 6 V11.2 C19 15.8 16.2 19.2 12 21 C7.8 19.2 5 15.8 5 11.2 V6 Z" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
      <Path d="M12 7.2 V16.4 M8.4 11.8 H15.6" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function IconRules({ size = 18, color = '#F3D79F' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={4.6} y={3.4} width={14.8} height={17.2} rx={3} stroke={color} strokeWidth={1.8} />
      <Path d="M8.2 8.4 H15.8 M8.2 12.2 H15.8 M8.2 16 H13.2" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function IconPlayCircle({ size = 18, color = '#F3D79F' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={8.8} stroke={color} strokeWidth={1.8} />
      <Path d="M10 8.4 L15.8 12 L10 15.6 Z" fill={color} />
    </Svg>
  );
}

export function IconPlus({ size = 18, color = '#F3D79F', strokeWidth = 2 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 5 V19 M5 12 H19" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function IconGrid({ size = 18, color = '#F3D79F' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={4} y={4} width={6.6} height={6.6} rx={1.8} stroke={color} strokeWidth={1.8} />
      <Rect x={13.4} y={4} width={6.6} height={6.6} rx={1.8} stroke={color} strokeWidth={1.8} />
      <Rect x={4} y={13.4} width={6.6} height={6.6} rx={1.8} stroke={color} strokeWidth={1.8} />
      <Rect x={13.4} y={13.4} width={6.6} height={6.6} rx={1.8} stroke={color} strokeWidth={1.8} />
    </Svg>
  );
}

export function IconCards({ size = 18, color = '#F3D79F' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={7.2} y={4.2} width={10.4} height={14.8} rx={2.4} stroke={color} strokeWidth={1.8} />
      <Path d="M14.8 6.8 L18.4 7.8 C19.5 8.1 20.1 9.2 19.8 10.3 L17 18.8" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M12.4 9.2 L10 12.3 L12.4 15.4 L14.8 12.3 Z" fill={color} />
    </Svg>
  );
}

export function IconCheckCircle({ size = 16, color = '#49D69B' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={9} fill={color} fillOpacity={0.15} stroke={color} strokeWidth={1.7} />
      <Path d="M7.6 12.3 L10.7 15.3 L16.5 8.9" stroke={color} strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function IconXCircle({ size = 16, color = '#F2837C' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={9} fill={color} fillOpacity={0.13} stroke={color} strokeWidth={1.7} />
      <Path d="M8.6 8.6 L15.4 15.4 M15.4 8.6 L8.6 15.4" stroke={color} strokeWidth={2.1} strokeLinecap="round" />
    </Svg>
  );
}

export function IconCopy({ size = 15, color = '#E7BE7A' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={8} y={8} width={11.5} height={11.5} rx={2.4} stroke={color} strokeWidth={1.8} />
      <Path d="M16 8 V6.4 C16 5.1 15 4.2 13.8 4.2 H6.4 C5.1 4.2 4.2 5.1 4.2 6.4 V13.8 C4.2 15 5.1 16 6.4 16 H8" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function IconVolume({ size = 18, color = '#F3D79F' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4.2 9.4 H7.8 L12.4 5.4 V18.6 L7.8 14.6 H4.2 Z" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
      <Path d="M15.6 9 C16.8 10.6 16.8 13.4 15.6 15 M18.2 6.4 C20.8 9.4 20.8 14.6 18.2 17.6" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function IconMusic({ size = 18, color = '#F3D79F' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M9.2 17.4 V6.2 L18.6 4.2 V15.4" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
      <Circle cx={6.6} cy={17.6} r={2.7} stroke={color} strokeWidth={1.8} />
      <Circle cx={16} cy={15.6} r={2.7} stroke={color} strokeWidth={1.8} />
    </Svg>
  );
}

export function IconVibrate({ size = 18, color = '#F3D79F' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={8} y={4.2} width={8} height={15.6} rx={2.2} stroke={color} strokeWidth={1.8} />
      <Path d="M4.8 8.4 V15.6 M2.2 10.4 V13.6 M19.2 8.4 V15.6 M21.8 10.4 V13.6" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function IconExit({ size = 18, color = '#F3A198' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M10 4.6 H6.4 C5.2 4.6 4.2 5.6 4.2 6.8 V17.2 C4.2 18.4 5.2 19.4 6.4 19.4 H10" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M9.8 12 H20.2 M16.6 8.2 L20.4 12 L16.6 15.8" stroke={color} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function IconRefresh({ size = 18, color = '#F3D79F' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M19.2 8.4 V4.4 M19.2 4.4 H15.2 M19.2 4.4 C17.4 2.9 15 2 12.2 2 C7.2 2 3.2 6 3.2 11" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" transform="translate(0 2)" />
      <Path d="M4.8 13.6 C6.6 15.1 9 16 11.8 16 C16.8 16 20.8 12 20.8 7" stroke={color} strokeWidth={1.8} strokeLinecap="round" transform="translate(0 -1)" />
    </Svg>
  );
}

export function IconBook({ size = 18, color = '#F3D79F' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 6.4 C10.2 4.8 7.8 4.4 4.4 4.8 V18.4 C7.8 18 10.2 18.4 12 20 C13.8 18.4 16.2 18 19.6 18.4 V4.8 C16.2 4.4 13.8 4.8 12 6.4 Z" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
      <Path d="M12 6.4 V20" stroke={color} strokeWidth={1.6} />
    </Svg>
  );
}

export function IconSmileLine({ size = 20, color = '#D8DCE8' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={8.8} stroke={color} strokeWidth={1.8} />
      <Circle cx={9} cy={10} r={1.15} fill={color} />
      <Circle cx={15} cy={10} r={1.15} fill={color} />
      <Path d="M8.2 14 C9.1 15.6 10.4 16.4 12 16.4 C13.6 16.4 14.9 15.6 15.8 14" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

export function IconSendLine({ size = 18, color = '#2A1C07' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M3.4 11.2 L20.4 4 L15.6 20.2 L11.4 13.6 Z" fill={color} />
    </Svg>
  );
}

export function IconGiftSheet({ size = 18, color = '#F3D79F' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={4} y={9.6} width={16} height={10.4} rx={2.2} stroke={color} strokeWidth={1.8} />
      <Path d="M3.2 9.6 H20.8 M12 9.6 V20 M12 9.6 C10.8 6.4 7.2 4.8 6.2 6.9 C5.3 8.9 8.6 9.6 12 9.6 Z M12 9.6 C13.2 6.4 16.8 4.8 17.8 6.9 C18.7 8.9 15.4 9.6 12 9.6 Z" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
    </Svg>
  );
}

export function IconCrownSmall({ size = 16, color = '#F3D79F' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 8.2 L8.2 11.2 L12 5.2 L15.8 11.2 L20 8.2 L18.4 17.6 H5.6 Z" fill={color} />
      <Path d="M5.8 20 H18.2" stroke={color} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}
