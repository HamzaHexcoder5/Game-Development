import { Image, StyleSheet, Text, View } from 'react-native';
import Svg, {
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { icons, images } from '../assets/images';
import type { Theme } from '../hooks/useHomeTheme';
import { FF } from '../theme/fonts';
import { PressableScale } from './PressableScale';

type P = { x: number; y: number };

function lerp(a: P, b: P, k: number): P {
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
}

function cubicPoint(p0: P, p1: P, p2: P, p3: P, u: number): P {
  const a = lerp(p0, p1, u);
  const b = lerp(p1, p2, u);
  const c = lerp(p2, p3, u);
  const d = lerp(a, b, u);
  const e = lerp(b, c, u);
  return lerp(d, e, u);
}

function sampleCubic(pts: [P, P, P, P], n: number): P[] {
  const out: P[] = [];
  for (let i = 0; i <= n; i++) out.push(cubicPoint(pts[0], pts[1], pts[2], pts[3], i / n));
  return out;
}

function sampleLine(a: P, b: P, n: number): P[] {
  const out: P[] = [];
  for (let i = 0; i <= n; i++) out.push(lerp(a, b, i / n));
  return out;
}

function sampleArc(cx: number, cy: number, r: number, a0: number, a1: number, n: number): P[] {
  const out: P[] = [];
  for (let i = 0; i <= n; i++) {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    out.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
  }
  return out;
}

function smoothStep(e0: number, e1: number, x: number) {
  const k = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return k * k * (3 - 2 * k);
}

function polyPath(pts: P[]) {
  return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ');
}

export function NavBar({
  th,
  activeKey,
  onNavigate,
  onPlay,
}: {
  th: Theme;
  activeKey?: string;
  onNavigate?: (key: string) => void;
  onPlay?: () => void;
}) {
  const n = th.nav;
  const t = th.t;
  const navW = th.kind === 'phone' && th.W > th.H ? th.contentW : th.W;
  const cx = navW / 2;

  const E = n.emblem;
  const R = E / 2 + 7 * t;
  const cyE = n.emblemTop + E / 2;
  const wallXL = cx - R;
  const wallXR = cx + R;
  const wallTopY = cyE - 0.22 * E;

  const wingL: [P, P, P, P] = [
    { x: 0, y: n.edgeY },
    { x: cx * 0.34, y: n.edgeY + (wallTopY - n.edgeY) * 0.55 },
    { x: wallXL, y: wallTopY - 22 * t },
    { x: wallXL, y: wallTopY },
  ];
  const wingR: [P, P, P, P] = [
    { x: wallXR, y: wallTopY },
    { x: wallXR, y: wallTopY - 22 * t },
    { x: navW - cx * 0.34, y: n.edgeY + (wallTopY - n.edgeY) * 0.55 },
    { x: navW, y: n.edgeY },
  ];

  const top = [
    `M 0 ${n.edgeY}`,
    `C ${wingL[1].x} ${wingL[1].y}, ${wingL[2].x} ${wingL[2].y}, ${wingL[3].x} ${wingL[3].y}`,
    `L ${wallXL} ${cyE}`,
    `A ${R} ${R} 0 0 0 ${wallXR} ${cyE}`,
    `L ${wallXR} ${wallTopY}`,
    `C ${wingR[1].x} ${wingR[1].y}, ${wingR[2].x} ${wingR[2].y}, ${wingR[3].x} ${wingR[3].y}`,
  ].join(' ');
  const fill = `${top} L ${navW} ${n.Hn} L 0 ${n.Hn} Z`;

  const wallPtsL = sampleLine({ x: wallXL, y: wallTopY }, { x: wallXL, y: cyE }, 8);
  const wallPtsR = sampleLine({ x: wallXR, y: cyE }, { x: wallXR, y: wallTopY }, 8);
  const pts: P[] = [
    ...sampleCubic(wingL, 34),
    ...wallPtsL.slice(1),
    ...sampleArc(cx, cyE, R, 180, 0, 54).slice(1),
    ...wallPtsR.slice(1),
    ...sampleCubic(wingR, 34).slice(1),
  ];

  const tEnd = 2.9 * t;
  const tThin = 1.45 * t;
  const tCenter = 3.8 * t;
  const thicknessAt = (p: P) => {
    if (p.x >= wallXL && p.x <= wallXR) return tCenter;
    const s = p.x < wallXL ? p.x / wallXL : (navW - p.x) / (navW - wallXR);
    return (
      tEnd +
      (tThin - tEnd) * smoothStep(0, 0.42, s) +
      (tCenter - tThin) * smoothStep(0.72, 1, s)
    );
  };
  const outer: P[] = [];
  const inner: P[] = [];
  for (let i = 0; i < pts.length; i++) {
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(pts.length - 1, i + 1)];
    let tx = next.x - prev.x;
    let ty = next.y - prev.y;
    const len = Math.hypot(tx, ty) || 1;
    tx /= len;
    ty /= len;
    const nx = -ty;
    const ny = tx;
    const w = thicknessAt(pts[i]);
    outer.push(pts[i]);
    inner.push({ x: pts[i].x + nx * w, y: pts[i].y + ny * w });
  }
  const rimBand = `${polyPath(outer)} L ${polyPath([...inner].reverse()).slice(1)} Z`;

  const active = n.items.find((it) => it.key === activeKey) ?? n.items[0];
  const activeCx = active.cxFrac * navW;
  const labelTopAbs = n.labelCy - n.labelLh / 2;

  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: n.Hn + th.bottomInset }}
    >
      <View
        style={{
          position: 'absolute',
          left: (th.W - navW) / 2,
          bottom: th.bottomInset,
          width: navW,
          height: n.Hn,
        }}
      >
        <Svg
          width={navW}
          height={n.Hn}
          viewBox={`0 0 ${navW} ${n.Hn}`}
          style={StyleSheet.absoluteFill}
        >
          <Defs>
            <LinearGradient id="nvNavFill" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#26262B" />
              <Stop offset="0.3" stopColor="#17171A" />
              <Stop offset="1" stopColor="#0C0C0E" />
            </LinearGradient>
            <LinearGradient
              id="nvNavRim"
              gradientUnits="userSpaceOnUse"
              x1={0}
              y1={0}
              x2={navW}
              y2={0}
            >
              <Stop offset="0" stopColor="#F4CB7C" />
              <Stop offset="0.1" stopColor="#E3B466" />
              <Stop offset="0.24" stopColor="#CB9C51" />
              <Stop offset="0.38" stopColor="#B98C45" />
              <Stop offset="0.5" stopColor="#D6A95C" />
              <Stop offset="0.62" stopColor="#B98C45" />
              <Stop offset="0.76" stopColor="#CB9C51" />
              <Stop offset="0.9" stopColor="#E3B466" />
              <Stop offset="1" stopColor="#F4CB7C" />
            </LinearGradient>
            <RadialGradient id="nvNavGlow" cx="0.5" cy="0.5" r="0.5">
              <Stop offset="0" stopColor="#F5A93A" stopOpacity="0.72" />
              <Stop offset="0.5" stopColor="#D98B28" stopOpacity="0.34" />
              <Stop offset="1" stopColor="#C97F1E" stopOpacity="0" />
            </RadialGradient>
            <LinearGradient id="nvNavBar" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#FFF0B4" />
              <Stop offset="0.5" stopColor="#E8B657" />
              <Stop offset="1" stopColor="#B98032" />
            </LinearGradient>
          </Defs>
          <Path d={fill} fill="url(#nvNavFill)" />
          <Ellipse
            cx={activeCx}
            cy={n.Hn + n.glowRy * 0.12}
            rx={n.glowRx}
            ry={n.glowRy}
            fill="url(#nvNavGlow)"
          />
          <Path d={rimBand} fill="url(#nvNavRim)" />
          <Ellipse
            cx={activeCx}
            cy={n.barY + n.barH}
            rx={n.barW * 0.95}
            ry={n.barH * 2.6}
            fill="#F5A93A"
            fillOpacity={0.36}
          />
          <Rect
            x={activeCx - n.barW / 2}
            y={n.barY}
            width={n.barW}
            height={n.barH}
            rx={n.barH / 2}
            fill="url(#nvNavBar)"
          />
        </Svg>

        {n.items.map((item) => {
          const ic = icons[item.icon];
          const iw = item.h * ic.aspect;
          const wrapW = Math.max(iw + 18 * t, 64 * t);
          const wrapX = item.cxFrac * navW - wrapW / 2;
          const wrapY = n.iconTop - 7 * t;
          const wrapH = labelTopAbs + n.labelLh + 7 * t - wrapY;
          const isActive = item.key === activeKey;
          const label = item.key === 'shop' ? 'Store' : item.label;
          return (
            <PressableScale
              key={item.key}
              fill
              accessibilityLabel={label}
              onPress={() => onNavigate?.(item.key)}
              style={{ position: 'absolute', left: wrapX, top: wrapY, width: wrapW, height: wrapH }}
            >
              <View style={{ flex: 1 }}>
                <Image
                  source={ic.source}
                  resizeMode="contain"
                  style={{
                    position: 'absolute',
                    left: (wrapW - iw) / 2,
                    top: 7 * t,
                    width: iw,
                    height: item.h,
                  }}
                />
                <Text
                  allowFontScaling={false}
                  numberOfLines={1}
                  style={{
                    position: 'absolute',
                    left: 0,
                    width: wrapW,
                    top: labelTopAbs - wrapY,
                    textAlign: 'center',
                    fontFamily: isActive ? FF.bold : FF.medium,
                    fontSize: n.labelSize,
                    lineHeight: n.labelLh,
                    color: isActive ? '#F2CF8C' : '#9AA1B5',
                    includeFontPadding: false,
                  }}
                >
                  {label}
                </Text>
              </View>
            </PressableScale>
          );
        })}

        <PressableScale
          accessibilityLabel="Play"
          onPress={onPlay}
          style={{
            position: 'absolute',
            left: cx - n.emblem / 2,
            top: n.emblemTop,
            width: n.emblem,
            height: n.emblem,
          }}
        >
          <Image
            source={images.emblem}
            resizeMode="contain"
            style={{ width: n.emblem, height: n.emblem }}
          />
        </PressableScale>
      </View>
    </View>
  );
}
