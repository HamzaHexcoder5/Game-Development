import Svg, {
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';

const FLOURISH =
  'M8 0C22-24 58-24 62-2C64 14 42 18 39 5C37-4 48-8 51-1M24-15C38-34 66-30 80-12C90 1 108 4 112-7C116-18 101-20 101-11M30 10C48 28 76 22 92 8';

const ORNAMENT_GEMS: [number, number][] = [
  [872.8, 191.2],
  [772.9, 228.0],
  [599.9, 249.2],
  [400.1, 249.2],
  [227.1, 228.0],
  [127.2, 191.2],
  [127.2, 148.8],
  [227.1, 112.0],
  [400.1, 90.8],
  [599.9, 90.8],
  [772.9, 112.0],
  [872.8, 148.8],
];

function Flourish() {
  return (
    <>
      <Path
        d={FLOURISH}
        fill="none"
        stroke="url(#ntGl)"
        strokeWidth={2.6}
        strokeLinecap="round"
      />
      <G transform="scale(-1 1)">
        <Path
          d={FLOURISH}
          fill="none"
          stroke="url(#ntGl)"
          strokeWidth={2.6}
          strokeLinecap="round"
        />
      </G>
      <G transform="scale(1)">
        <Path d="M0-27L14 0L0 27L-14 0Z" fill="url(#ntGl)" />
        <Path d="M0-13L7 0L0 13L-7 0Z" fill="#fff1c2" />
      </G>
    </>
  );
}

function Diamond() {
  return (
    <G transform="scale(0.5)">
      <Path d="M0-27L14 0L0 27L-14 0Z" fill="url(#ntGl)" />
      <Path d="M0-13L7 0L0 13L-7 0Z" fill="#fff1c2" />
    </G>
  );
}

export function NoirTable({ width, height }: { width: number; height: number }) {
  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 0 1000 480"
      preserveAspectRatio="none"
    >
      <Defs>
        <LinearGradient id="ntG" gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={1000} y2={0}>
          <Stop offset="0" stopColor="#6e4c1c" />
          <Stop offset="0.14" stopColor="#f3d992" />
          <Stop offset="0.3" stopColor="#a87a30" />
          <Stop offset="0.5" stopColor="#fff0bd" />
          <Stop offset="0.7" stopColor="#a87a30" />
          <Stop offset="0.86" stopColor="#f3d992" />
          <Stop offset="1" stopColor="#6e4c1c" />
        </LinearGradient>
        <LinearGradient id="ntGl" x1={0} y1={0} x2={0} y2={1}>
          <Stop offset="0" stopColor="#ffeab0" />
          <Stop offset="0.55" stopColor="#c4963f" />
          <Stop offset="1" stopColor="#8a6224" />
        </LinearGradient>
        <LinearGradient id="ntSide" x1={0} y1={0} x2={1} y2={0}>
          <Stop offset="0" stopColor="#0c0a09" />
          <Stop offset="0.2" stopColor="#2e2823" />
          <Stop offset="0.5" stopColor="#423930" />
          <Stop offset="0.8" stopColor="#2e2823" />
          <Stop offset="1" stopColor="#0c0a09" />
        </LinearGradient>
        <LinearGradient id="ntRim" x1={0} y1={0} x2={0} y2={1}>
          <Stop offset="0" stopColor="#181412" />
          <Stop offset="1" stopColor="#3b332d" />
        </LinearGradient>
        <RadialGradient id="ntFelt" cx="0.5" cy="0.55" r="0.5">
          <Stop offset="0" stopColor="#6a5432" stopOpacity={1} />
          <Stop offset="0.45" stopColor="#362d26" stopOpacity={1} />
          <Stop offset="1" stopColor="#191514" stopOpacity={1} />
        </RadialGradient>
        <RadialGradient id="ntGlow" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#d9a441" stopOpacity={0.35} />
          <Stop offset="1" stopColor="#d9a441" stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id="ntSh" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#000000" stopOpacity={0.85} />
          <Stop offset="0.7" stopColor="#000000" stopOpacity={0.5} />
          <Stop offset="1" stopColor="#000000" stopOpacity={0} />
        </RadialGradient>
      </Defs>

      <Ellipse cx={500} cy={372} rx={500} ry={90} fill="url(#ntSh)" />

      <Path d="M70 282A430 104 0 0 0 930 282V304A430 104 0 0 1 70 304Z" fill="url(#ntSide)" />
      <Path d="M70 304A430 104 0 0 0 930 304" fill="none" stroke="url(#ntG)" strokeWidth={2} />
      <Path d="M50 170A450 112 0 0 0 950 170V282A450 112 0 0 1 50 282Z" fill="url(#ntSide)" />
      <Path d="M50 188A450 112 0 0 0 950 188" fill="none" stroke="url(#ntG)" strokeWidth={6} />
      <Path d="M50 197A450 112 0 0 0 950 197" fill="none" stroke="url(#ntG)" strokeWidth={1.2} />
      <Path d="M50 269A450 112 0 0 0 950 269" fill="none" stroke="url(#ntG)" strokeWidth={1.2} />
      <Path d="M50 279A450 112 0 0 0 950 279" fill="none" stroke="url(#ntG)" strokeWidth={6} />

      <G transform="translate(500 343) skewY(0) scale(1 1)">
        <Flourish />
      </G>
      <G transform="translate(777 319.3) skewY(-11) scale(0.79 1)">
        <Flourish />
      </G>
      <G transform="translate(223 319.3) skewY(11) scale(0.79 1)">
        <Flourish />
      </G>
      <G transform="translate(901 281.8) skewY(-26) scale(0.45 1)">
        <Diamond />
      </G>
      <G transform="translate(99 281.8) skewY(26) scale(0.45 1)">
        <Diamond />
      </G>
      <G transform="translate(646.5 336.9) skewY(-4.9) scale(0.95 1)">
        <Diamond />
      </G>
      <G transform="translate(353.5 336.9) skewY(4.9) scale(0.95 1)">
        <Diamond />
      </G>

      <Ellipse cx={500} cy={170} rx={450} ry={112} fill="url(#ntG)" />
      <Ellipse cx={500} cy={170} rx={445} ry={109} fill="url(#ntRim)" />
      <Ellipse
        cx={500}
        cy={170}
        rx={428}
        ry={101}
        fill="none"
        stroke="#5a4b3c"
        strokeWidth={1}
        strokeDasharray={[3, 5]}
      />
      <Ellipse cx={500} cy={170} rx={408} ry={93} fill="url(#ntG)" />
      <Ellipse cx={500} cy={170} rx={401} ry={89} fill="#14100f" />
      <Ellipse cx={500} cy={170} rx={386} ry={82} fill="none" stroke="url(#ntG)" strokeWidth={1.2} />
      <Ellipse cx={500} cy={170} rx={368} ry={74} fill="url(#ntG)" />
      <Ellipse cx={500} cy={170} rx={364} ry={71.5} fill="url(#ntFelt)" />
      <Ellipse
        cx={500}
        cy={170}
        rx={330}
        ry={57}
        fill="none"
        stroke="#c79a45"
        strokeWidth={1}
        opacity={0.55}
      />
      <Ellipse
        cx={500}
        cy={170}
        rx={150}
        ry={32}
        fill="none"
        stroke="#e8c97e"
        strokeWidth={1}
        opacity={0.4}
      />
      <Path
        d="M500 145L545 170L500 195L455 170Z"
        fill="none"
        stroke="url(#ntGl)"
        strokeWidth={1.5}
        opacity={0.8}
      />
      <Path d="M500 158L520 170L500 182L480 170Z" fill="url(#ntGl)" opacity={0.7} />

      {ORNAMENT_GEMS.map(([cx, cy], i) => (
        <Ellipse key={i} cx={cx} cy={cy} rx={7} ry={3.6} fill="url(#ntGl)" />
      ))}

      <Path
        d="M50 168A450 112 0 0 0 950 168"
        fill="none"
        stroke="#fff6d5"
        strokeWidth={1.2}
        opacity={0.7}
      />
    </Svg>
  );
}
