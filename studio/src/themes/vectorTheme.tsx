import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { loadFont as loadPlusJakartaSans } from "@remotion/google-fonts/PlusJakartaSans";
import { loadFont as loadSpaceGrotesk } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

/* =====================================================================
 * REUSABLE FLAT-VECTOR DESIGN SYSTEM (16:9 Landscape & Native 9:16 Vertical)
 *
 * Design rules (AGENT_RULES.example.md + styles/kurzgesagt-cosmos/STYLE.md):
 *  - Broad, rounded Bézier shapes with ZERO thick black comic outlines,
 *  - Depth built through layered color blocks, soft gradients, rim lighting, and contact shadows,
 *  - Radial light sources (screens, lamps, windows, sun/moon),
 *  - Vector-only typography (`latin-ext` + `greek` subsets) positioned outside camera transforms,
 *  - 3 motion layers: Primary (action) + Secondary (reactions, follow-through) + Ambient (continuous life).
 *
 * Quick usage in a new episode scene:
 *  1. <VectorStage overlay={<Hud/>}> … </VectorStage> or standalone <svg 1920×1080> with <VectorDefs/>.
 *  2. Characters: <VectorCharacter …/> (parametric poses via handL/handR, mood via expression).
 *  3. Isometric dioramas: isoP/isoPoly + <VectorIsoBox/>, <VectorIsoGableRoof/>, isoFaceRect/isoFaceArch.
 *  4. Props & icons: VectorSmartphone + VectorPhoneFeedContent, VectorProfileCard, VectorAvatar,
 *     VectorAutumnTree, VectorPalmTree, VectorMonstera, VectorLampPost, VectorIsoPerson, VectorVirusParticle.
 *  5. 100% deterministic from `frame` + seeded() — zero Math.random()!
 * ===================================================================== */

/* ---------------------------------------------------------------------
 * FONTS (`latin-ext` for international diacritics; `greek` for μ, σ formulas)
 * ------------------------------------------------------------------- */
export const vectorHeadingFont = loadPlusJakartaSans("normal", {
  weights: ["600", "700", "800"],
  subsets: ["latin", "latin-ext"],
});

export const vectorUiFont = loadSpaceGrotesk("normal", {
  weights: ["500", "700"],
  subsets: ["latin", "latin-ext"],
});

export const vectorMathFont = loadInter("normal", {
  weights: ["500", "700", "800"],
  subsets: ["latin", "latin-ext", "greek"],
});

/* ---------------------------------------------------------------------
 * PALETA ODCINKA 02 (7 kolorów bazowych + spójne odcienie pochodne)
 * ------------------------------------------------------------------- */
export const PALETTE = {
  // Zablokowana paleta bazowa
  navy: "#0A192F",
  depth: "#13294B",
  teal: "#22D3EE",
  coral: "#FF5C77",
  gold: "#FFD349",
  mint: "#5EEAD4",
  white: "#F1F5F9",

  // Odcienie pochodne (głębia, rim light, cienie)
  navyDeep: "#061020",
  navyMid: "#0E2240",
  slateBlue: "#1B3A66",
  slateLight: "#274F85",
  facade: "#1A3A66",
  tealDeep: "#0B7A94",
  tealDark: "#08566B",
  coralDeep: "#B82E4A",
  coralLight: "#FF8FA3",
  goldDeep: "#C98A1A",
  goldSoft: "#FFE58F",
  mintDeep: "#14988B",
  muted: "#94A8C4",
  ink: "#0B1528",
  mouth: "#4A1C2C",

  // Skóra i włosy (różnorodna obsada)
  skinLight: "#F6CDB0",
  skin: "#F2C1A0",
  skinTan: "#D99A72",
  skinDeep: "#9C6447",
  hairDark: "#1E2433",
  hairBrown: "#5A3424",
  hairAuburn: "#9A4A2C",
  hairBlonde: "#E2B65C",

  // Jesień / zachód słońca / ciepłe akcenty
  amber: "#FF9F43",
  sunsetTop: "#2A1F4F",
  sunsetMid: "#7A2E5C",
  sunsetWarm: "#FF7E5F",
  plum: "#4A2150",
  plumDeep: "#2A1438",
  autumnLeaf1: "#FFB703",
  autumnLeaf2: "#FB8500",
  autumnRed: "#E8553F",
  brick: "#9A4038",
  brickDark: "#6B2A2A",
  brickLight: "#C0594D",
  stone: "#D9C6A6",
  straw: "#E9B65A",
  lawn: "#1C5A4E",
  lawnDark: "#123F38",
} as const;

export const SAFE_ZONES = {
  landscape: { x: 96, y: 72, w: 1728, h: 936 },
  portrait: { x: 72, y: 140, w: 936, h: 1560 },
} as const;

/* ---------------------------------------------------------------------
 * KRZYWE, INTERPOLACJA, LOSOWOŚĆ DETERMINISTYCZNA
 * ------------------------------------------------------------------- */
export const camEase = Easing.bezier(0.22, 1, 0.36, 1);
export const inOutEase = Easing.bezier(0.65, 0, 0.35, 1);

export const clampInterp = (
  val: number,
  inRange: number[],
  outRange: number[],
  easing?: (t: number) => number
) =>
  interpolate(val, inRange, outRange, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    ...(easing ? { easing } : {}),
  });

/** Deterministyczny pseudo-losowy [0,1) — klatki nigdy nie migoczą między renderami. */
export const seeded = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

export type Pt = { x: number; y: number };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerpPt = (a: Pt, b: Pt, t: number): Pt => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });

/* ---------------------------------------------------------------------
 * KOLORY — mieszanie (tylko HEX)
 * ------------------------------------------------------------------- */
const clamp255 = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
const parseHex = (hex: string): [number, number, number] => {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
export const mix = (a: string, b: string, t: number) => {
  const A = parseHex(a);
  const B = parseHex(b);
  const r = A.map((v, i) => clamp255(v + (B[i] - v) * t));
  return `#${r.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
};
export const darken = (c: string, t: number) => mix(c, "#050C1A", t);
export const lighten = (c: string, t: number) => mix(c, "#FFFFFF", t);

/* ---------------------------------------------------------------------
 * GEOMETRIA ORGANICZNA — gładkie zamknięte ścieżki (Catmull-Rom → Bézier)
 * ------------------------------------------------------------------- */
export const smoothClosedPath = (pts: [number, number][]) => {
  const n = pts.length;
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return `${d} Z`;
};

/** Miękka, lekko nieregularna „plama” (korony drzew, chmury, dymki). */
export const blobPath = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  seed: number,
  lobes = 7,
  amp = 0.16
) => {
  const pts: [number, number][] = [];
  for (let i = 0; i < lobes; i++) {
    const a = (i / lobes) * Math.PI * 2 + (seeded(seed + i * 0.7) - 0.5) * 0.3;
    const k = 1 + (seeded(seed * 3.1 + i * 1.9) - 0.5) * 2 * amp;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return smoothClosedPath(pts);
};

/** Unikalne, bezpieczne ID dla <clipPath>/<gradient> w komponentach wielokrotnego użytku. */
export const useSvgId = (prefix: string) => `${prefix}-${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`;

/* ---------------------------------------------------------------------
 * IZOMETRIA 2:1 (sx = x − y, sy = (x + y)/2 − z)
 * Widoczne ściany pudełka: „L” (płaszczyzna y = y+d, lewa-dolna) i „R” (x = x+w, prawa-dolna).
 * ------------------------------------------------------------------- */
export const isoX = (x: number, y: number) => x - y;
export const isoY = (x: number, y: number, z = 0) => (x + y) / 2 - z;
export const isoP = (x: number, y: number, z = 0) => `${(x - y).toFixed(1)},${((x + y) / 2 - z).toFixed(1)}`;
export const isoPoly = (pts: [number, number, number][]) => pts.map(([a, b, c]) => isoP(a, b, c)).join(" ");

export type IsoBoxDef = { x: number; y: number; z?: number; w: number; d: number; h: number };

const facePoint = (b: IsoBoxDef, face: "L" | "R", u: number, v: number): [number, number, number] => {
  const z0 = b.z ?? 0;
  return face === "L" ? [b.x + u, b.y + b.d, z0 + v] : [b.x + b.w, b.y + b.d - u, z0 + v];
};

/** Prostokąt (okno, drzwi, szyld) na widocznej ścianie bryły. u — w poziomie od lewej krawędzi ściany, v — w górę. */
export const isoFaceRect = (b: IsoBoxDef, face: "L" | "R", u: number, v: number, w: number, h: number) =>
  isoPoly([
    facePoint(b, face, u, v),
    facePoint(b, face, u + w, v),
    facePoint(b, face, u + w, v + h),
    facePoint(b, face, u, v + h),
  ]);

/** Okno/arkada z półokrągłym łukiem na ścianie bryły. */
export const isoFaceArch = (b: IsoBoxDef, face: "L" | "R", u: number, v: number, w: number, h: number, seg = 10) => {
  const r = w / 2;
  const pts: [number, number, number][] = [facePoint(b, face, u, v), facePoint(b, face, u + w, v), facePoint(b, face, u + w, v + h - r)];
  for (let i = 1; i < seg; i++) {
    const a = (i / seg) * Math.PI;
    pts.push(facePoint(b, face, u + r + Math.cos(a) * r, v + h - r + Math.sin(a) * r));
  }
  pts.push(facePoint(b, face, u, v + h - r));
  return isoPoly(pts);
};

/** Okrąg (np. tarcza zegara) leżący na ścianie bryły. */
export const isoFaceCircle = (b: IsoBoxDef, face: "L" | "R", uc: number, vc: number, r: number, seg = 20) => {
  const pts: [number, number, number][] = [];
  for (let i = 0; i < seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    pts.push(facePoint(b, face, uc + Math.cos(a) * r, vc + Math.sin(a) * r));
  }
  return isoPoly(pts);
};

/** Okrąg o promieniu r leżący na ziemi → elipsa w rzucie izometrycznym. */
export const isoGroundEllipse = (x: number, y: number, r: number) => ({
  cx: x - y,
  cy: (x + y) / 2,
  rx: r * Math.SQRT2,
  ry: (r * Math.SQRT2) / 2,
});

export const VectorIsoBox: React.FC<
  IsoBoxDef & { top: string; left: string; right: string; rim?: string; rimOpacity?: number; children?: React.ReactNode }
> = ({ x, y, z = 0, w, d, h, top, left, right, rim, rimOpacity = 0.55, children }) => (
  <g>
    <polygon points={isoPoly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]])} fill={left} />
    <polygon points={isoPoly([[x + w, y + d, z], [x + w, y, z], [x + w, y, z + h], [x + w, y + d, z + h]])} fill={right} />
    <polygon points={isoPoly([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]])} fill={top} />
    {rim && (
      <polyline
        points={isoPoly([[x, y + d, z + h], [x + w, y + d, z + h], [x + w, y, z + h]])}
        fill="none"
        stroke={rim}
        strokeWidth={1.6}
        strokeLinejoin="round"
        opacity={rimOpacity}
      />
    )}
    {children}
  </g>
);

/** Dach dwuspadowy. axis="x": kalenica wzdłuż osi x (szczyt na ścianie R); axis="y": kalenica wzdłuż y (szczyt na ścianie L). */
export const VectorIsoGableRoof: React.FC<{
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  rise: number;
  o?: number;
  axis: "x" | "y";
  slope: string;
  slopeShade: string;
  gable: string;
  rim?: string;
}> = ({ x, y, z, w, d, rise, o = 8, axis, slope, slopeShade, gable, rim = PALETTE.goldSoft }) => {
  if (axis === "x") {
    const ym = y + d / 2;
    return (
      <g>
        <polygon points={isoPoly([[x - o, y - o, z], [x + w + o, y - o, z], [x + w + o, ym, z + rise], [x - o, ym, z + rise]])} fill={slopeShade} />
        <polygon points={isoPoly([[x + w, y + d, z], [x + w, y, z], [x + w, ym, z + rise]])} fill={gable} />
        <polygon points={isoPoly([[x - o, y + d + o, z], [x + w + o, y + d + o, z], [x + w + o, ym, z + rise], [x - o, ym, z + rise]])} fill={slope} />
        <polyline points={isoPoly([[x - o, ym, z + rise], [x + w + o, ym, z + rise], [x + w + o, y + d + o, z]])} fill="none" stroke={rim} strokeWidth={1.8} opacity={0.5} strokeLinejoin="round" />
      </g>
    );
  }
  const xm = x + w / 2;
  return (
    <g>
      <polygon points={isoPoly([[x - o, y - o, z], [x - o, y + d + o, z], [xm, y + d + o, z + rise], [xm, y - o, z + rise]])} fill={slopeShade} />
      <polygon points={isoPoly([[x, y + d, z], [x + w, y + d, z], [xm, y + d, z + rise]])} fill={gable} />
      <polygon points={isoPoly([[x + w + o, y - o, z], [x + w + o, y + d + o, z], [xm, y + d + o, z + rise], [xm, y - o, z + rise]])} fill={slope} />
      <polyline points={isoPoly([[xm, y - o, z + rise], [xm, y + d + o, z + rise], [x - o, y + d + o, z]])} fill="none" stroke={rim} strokeWidth={1.8} opacity={0.5} strokeLinejoin="round" />
    </g>
  );
};

/* =====================================================================
 * WSPÓLNE <defs> — gradienty i poświaty (identyczne ID w każdej scenie)
 * ===================================================================== */
export const VectorDefs: React.FC<{ prefix?: string }> = ({ prefix = "vec" }) => (
  <defs>
    <linearGradient id={`${prefix}-sky-night`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#040B18" />
      <stop offset="45%" stopColor={PALETTE.navy} />
      <stop offset="100%" stopColor="#173562" />
    </linearGradient>

    <linearGradient id={`${prefix}-sky-sunset`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor={PALETTE.sunsetTop} />
      <stop offset="48%" stopColor={PALETTE.sunsetMid} />
      <stop offset="82%" stopColor={PALETTE.coral} />
      <stop offset="100%" stopColor={PALETTE.gold} />
    </linearGradient>

    <linearGradient id={`${prefix}-sky-honduras`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#24194A" />
      <stop offset="30%" stopColor="#552459" />
      <stop offset="52%" stopColor="#A83A63" />
      <stop offset="68%" stopColor="#F45F6C" />
      <stop offset="82%" stopColor="#FF9F43" />
      <stop offset="100%" stopColor={PALETTE.goldSoft} />
    </linearGradient>

    <linearGradient id={`${prefix}-sky-campus`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#050D1C" />
      <stop offset="55%" stopColor={PALETTE.navy} />
      <stop offset="100%" stopColor="#22305C" />
    </linearGradient>

    <linearGradient id={`${prefix}-sky-day`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#1590BC" />
      <stop offset="70%" stopColor="#6FD8E6" />
      <stop offset="100%" stopColor="#C8F6F2" />
    </linearGradient>

    <linearGradient id={`${prefix}-sky-dusk`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#2E1B52" />
      <stop offset="50%" stopColor="#9A3563" />
      <stop offset="80%" stopColor={PALETTE.coral} />
      <stop offset="100%" stopColor={PALETTE.gold} />
    </linearGradient>

    <linearGradient id={`${prefix}-sea`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#2BD9EC" />
      <stop offset="100%" stopColor="#0A86A8" />
    </linearGradient>

    <linearGradient id={`${prefix}-wall`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#0E2140" />
      <stop offset="100%" stopColor="#152E55" />
    </linearGradient>

    <linearGradient id={`${prefix}-desk-top`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#1B3A63" />
      <stop offset="100%" stopColor="#24497A" />
    </linearGradient>

    <linearGradient id={`${prefix}-facade`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#1F4373" />
      <stop offset="100%" stopColor="#11284A" />
    </linearGradient>

    <linearGradient id={`${prefix}-warm-win`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#FFE9A8" />
      <stop offset="100%" stopColor="#FFAE5C" />
    </linearGradient>

    <linearGradient id={`${prefix}-story-ring`} x1="0" y1="1" x2="1" y2="0">
      <stop offset="0%" stopColor={PALETTE.coral} />
      <stop offset="100%" stopColor={PALETTE.gold} />
    </linearGradient>

    <linearGradient id={`${prefix}-lamp-cone`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor={PALETTE.goldSoft} stopOpacity="0.42" />
      <stop offset="100%" stopColor={PALETTE.gold} stopOpacity="0" />
    </linearGradient>

    <linearGradient id={`${prefix}-beam-teal`} x1="0" y1="1" x2="0" y2="0">
      <stop offset="0%" stopColor={PALETTE.teal} stopOpacity="0.3" />
      <stop offset="100%" stopColor={PALETTE.teal} stopOpacity="0" />
    </linearGradient>

    <linearGradient id={`${prefix}-champagne`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor={PALETTE.goldSoft} />
      <stop offset="100%" stopColor={PALETTE.goldDeep} />
    </linearGradient>

    <linearGradient id={`${prefix}-car-body`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#8FF5E4" />
      <stop offset="45%" stopColor={PALETTE.mint} />
      <stop offset="100%" stopColor={PALETTE.mintDeep} />
    </linearGradient>

    <linearGradient id={`${prefix}-edge`} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stopColor={PALETTE.teal} />
      <stop offset="100%" stopColor={PALETTE.coral} />
    </linearGradient>

    <radialGradient id={`${prefix}-glow-teal`} cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor={PALETTE.teal} stopOpacity="0.55" />
      <stop offset="45%" stopColor={PALETTE.teal} stopOpacity="0.18" />
      <stop offset="100%" stopColor={PALETTE.teal} stopOpacity="0" />
    </radialGradient>

    <radialGradient id={`${prefix}-glow-coral`} cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor={PALETTE.coral} stopOpacity="0.58" />
      <stop offset="45%" stopColor={PALETTE.coral} stopOpacity="0.18" />
      <stop offset="100%" stopColor={PALETTE.coral} stopOpacity="0" />
    </radialGradient>

    <radialGradient id={`${prefix}-glow-gold`} cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor={PALETTE.gold} stopOpacity="0.55" />
      <stop offset="48%" stopColor={PALETTE.gold} stopOpacity="0.16" />
      <stop offset="100%" stopColor={PALETTE.gold} stopOpacity="0" />
    </radialGradient>

    <radialGradient id={`${prefix}-glow-mint`} cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor={PALETTE.mint} stopOpacity="0.5" />
      <stop offset="50%" stopColor={PALETTE.mint} stopOpacity="0.14" />
      <stop offset="100%" stopColor={PALETTE.mint} stopOpacity="0" />
    </radialGradient>

    <radialGradient id={`${prefix}-glow-white`} cx="50%" cy="50%" r="50%">
      <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.7" />
      <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
    </radialGradient>

    <linearGradient id={`${prefix}-screen`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#173E6E" />
      <stop offset="55%" stopColor={PALETTE.depth} />
      <stop offset="100%" stopColor={PALETTE.navyDeep} />
    </linearGradient>

    <linearGradient id={`${prefix}-phone-cone`} x1="0" y1="0.5" x2="1" y2="0.5">
      <stop offset="0%" stopColor={PALETTE.teal} stopOpacity="0" />
      <stop offset="58%" stopColor={PALETTE.teal} stopOpacity="0.16" />
      <stop offset="100%" stopColor={PALETTE.teal} stopOpacity="0.34" />
    </linearGradient>

    <linearGradient id={`${prefix}-glass-card`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="rgba(31, 64, 110, 0.96)" />
      <stop offset="100%" stopColor="rgba(10, 25, 47, 0.97)" />
    </linearGradient>

    <filter id={`${prefix}-soft-blur`} x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="8" />
    </filter>

    <filter id={`${prefix}-glow-sm`} x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="4" result="b" />
      <feMerge>
        <feMergeNode in="b" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>
);

/* =====================================================================
 * PALETTE STAGE — pełnoekranowe płótno z ambientem, kamerą i winietą
 * ===================================================================== */
export interface VectorStageProps {
  children: React.ReactNode;
  overlay?: React.ReactNode;
  isPortrait?: boolean;
  cameraX?: number;
  cameraY?: number;
  zoom?: number;
  rotate?: number;
  bgTop?: string;
  bgBottom?: string;
  glowLeftColor?: string;
  glowRightColor?: string;
  vignetteOpacity?: number;
}

export const VectorStage: React.FC<VectorStageProps> = ({
  children,
  overlay,
  isPortrait = false,
  cameraX = 0,
  cameraY = 0,
  zoom = 1,
  rotate = 0,
  bgTop = PALETTE.navyDeep,
  bgBottom = PALETTE.depth,
  glowLeftColor = "rgba(34, 211, 238, 0.14)",
  glowRightColor = "rgba(255, 92, 119, 0.14)",
  vignetteOpacity = 0.5,
}) => {
  const frame = useCurrentFrame();
  const driftX = Math.sin(frame * 0.01) * 18;
  const driftY = Math.cos(frame * 0.008) * 12;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${bgTop} 0%, ${PALETTE.navy} 48%, ${bgBottom} 100%)`,
        overflow: "hidden",
        fontFamily: vectorHeadingFont.fontFamily,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: -180,
          background: `
            radial-gradient(circle at ${28 + Math.sin(frame * 0.007) * 5}% ${isPortrait ? 26 : 36}%, ${glowLeftColor} 0%, transparent 48%),
            radial-gradient(circle at ${74 + Math.cos(frame * 0.006) * 5}% ${isPortrait ? 68 : 58}%, ${glowRightColor} 0%, transparent 50%)
          `,
          transform: `translate3d(${driftX * 0.35}px, ${driftY * 0.35}px, 0)`,
          pointerEvents: "none",
        }}
      />

      <AbsoluteFill
        style={{
          transformOrigin: "center center",
          transform: `scale(${zoom}) rotate(${rotate}deg) translate3d(${-cameraX}px, ${-cameraY}px, 0)`,
        }}
      >
        {children}
      </AbsoluteFill>

      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: `radial-gradient(ellipse at 50% 48%, transparent 55%, rgba(4, 10, 22, ${vignetteOpacity}) 100%)`,
        }}
      />

      {/* HUD / napisy ZAWSZE poza transformacją kamery */}
      {overlay && <AbsoluteFill style={{ pointerEvents: "none" }}>{overlay}</AbsoluteFill>}
    </AbsoluteFill>
  );
};

/* =====================================================================
 * AMBIENT — unoszące się drobinki światła (deterministyczne)
 * ===================================================================== */
export const VectorGlowParticles: React.FC<{
  width?: number;
  height?: number;
  count?: number;
  frame: number;
  colors?: string[];
  speed?: number;
  seed?: number;
  opacity?: number;
}> = ({
  width = 1920,
  height = 1080,
  count = 26,
  frame,
  colors = [PALETTE.teal, PALETTE.gold, PALETTE.mint, PALETTE.coral, PALETTE.white],
  speed = 0.42,
  seed = 0,
  opacity = 1,
}) => (
  <svg
    width={width}
    height={height}
    viewBox={`0 0 ${width} ${height}`}
    style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity }}
  >
    {Array.from({ length: count }).map((_, i) => {
      const bx = seeded(seed + i * 3.1 + 1) * width;
      const by = seeded(seed + i * 7.3 + 2) * height;
      const r = 1.6 + seeded(seed + i * 5.9 + 4) * 3.6;
      const ph = seeded(seed + i * 11.1 + 7) * Math.PI * 2;
      const sp = speed * (0.55 + seeded(seed + i * 2.7 + 9) * 0.9);
      const span = height + 80;
      const y = (((by - frame * sp) % span) + span) % span - 40;
      const x = bx + Math.sin(frame * 0.022 + ph) * (10 + r * 2.4);
      const op = 0.14 + 0.4 * (0.5 + 0.5 * Math.sin(frame * 0.045 + ph));
      const col = colors[i % colors.length];
      return (
        <g key={i} opacity={op}>
          <circle cx={x} cy={y} r={r * 2.6} fill={col} opacity={0.18} />
          <circle cx={x} cy={y} r={r} fill={col} />
        </g>
      );
    })}
  </svg>
);

/** Miękkie bokeh światła miasta (tła zbliżeń postaci). */
export const VectorBokeh: React.FC<{ frame: number; count?: number; seed?: number; width?: number; height?: number }> = ({
  frame,
  count = 22,
  seed = 40,
  width = 1920,
  height = 1080,
}) => (
  <g>
    {Array.from({ length: count }).map((_, i) => {
      const cols = [PALETTE.teal, PALETTE.gold, PALETTE.coral, PALETTE.mint, PALETTE.goldSoft];
      const r = 18 + seeded(seed + i * 2.3) * 70;
      const x = seeded(seed + i * 5.1) * width + Math.sin(frame * 0.006 + i) * 14;
      const y = seeded(seed + i * 7.7) * height * 0.9 + Math.cos(frame * 0.005 + i * 1.3) * 10;
      const op = 0.05 + seeded(seed + i * 9.3) * 0.12 + 0.03 * Math.sin(frame * 0.03 + i);
      return (
        <g key={i} opacity={op}>
          <circle cx={x} cy={y} r={r} fill={cols[i % cols.length]} />
          <circle cx={x} cy={y} r={r * 0.82} fill={cols[i % cols.length]} opacity={0.5} />
        </g>
      );
    })}
  </g>
);

/* =====================================================================
 * PANORAMA NOCNEGO MIASTA — 3 warstwy paralaksy (bez konturów)
 * ===================================================================== */
export interface BuildingDef {
  x: number;
  w: number;
  h: number;
  roof?: "flat" | "step" | "spire" | "slant";
  windowsSeed: number;
  litRatio?: number;
}

const generateSkyline = (count: number, totalW: number, minH: number, maxH: number, seedBase: number): BuildingDef[] => {
  const list: BuildingDef[] = [];
  let cursor = -120;
  for (let i = 0; i < count; i++) {
    const w = 78 + seeded(seedBase + i * 3.7) * 96;
    const h = minH + seeded(seedBase + i * 9.1) * (maxH - minH);
    const rr = seeded(seedBase + i * 13.3);
    const roof: BuildingDef["roof"] = rr > 0.78 ? "spire" : rr > 0.55 ? "step" : rr > 0.35 ? "slant" : "flat";
    list.push({ x: cursor, w, h, roof, windowsSeed: seedBase + i * 21.3, litRatio: 0.25 + seeded(seedBase + i * 5.3) * 0.35 });
    cursor += w - 6 + seeded(seedBase + i * 1.9) * 18;
    if (cursor > totalW + 140) break;
  }
  return list;
};

const FAR_BUILDINGS = generateSkyline(22, 2100, 220, 480, 101);
const MID_BUILDINGS = generateSkyline(18, 2100, 160, 410, 202);
const NEAR_BUILDINGS = generateSkyline(14, 2100, 120, 320, 303);

const renderBuildingLayer = (
  buildings: BuildingDef[],
  baseY: number,
  bodyColor: string,
  sideColor: string,
  rimColor: string,
  frame: number,
  parallaxX: number,
  showWindows: boolean,
  layerKey: string
) => (
  <g transform={`translate(${parallaxX}, 0)`}>
    {buildings.map((b, idx) => {
      const topY = baseY - b.h;
      const sideW = b.w * 0.22;
      const cols = Math.max(2, Math.floor((b.w - sideW - 18) / 22));
      const rows = Math.max(3, Math.floor((b.h - 28) / 28));
      const hasTank = b.roof === "flat" && seeded(b.windowsSeed + 1.7) > 0.45;
      return (
        <g key={`${layerKey}-${idx}`}>
          {b.roof === "step" && <rect x={b.x + b.w * 0.18} y={topY - 26} width={b.w * 0.56} height={32} rx={5} fill={bodyColor} />}
          {b.roof === "spire" && (
            <>
              <rect x={b.x + b.w * 0.24} y={topY - 22} width={b.w * 0.42} height={28} rx={4} fill={bodyColor} />
              <rect x={b.x + b.w * 0.43} y={topY - 78} width={5} height={60} rx={2.5} fill={rimColor} opacity={0.6} />
              <circle cx={b.x + b.w * 0.455} cy={topY - 80} r={4.5} fill={PALETTE.coral} opacity={0.55 + 0.45 * Math.sin(frame * 0.08 + idx)} />
            </>
          )}
          {b.roof === "slant" && (
            <polygon points={`${b.x},${topY + 4} ${b.x + b.w - sideW},${topY - 28} ${b.x + b.w},${topY - 18} ${b.x + b.w},${topY + 6}`} fill={bodyColor} />
          )}
          {hasTank && showWindows && (
            <g transform={`translate(${b.x + b.w * 0.3}, ${topY - 30})`}>
              <rect x={4} y={22} width={4} height={10} fill={sideColor} />
              <rect x={22} y={22} width={4} height={10} fill={sideColor} />
              <rect x={0} y={0} width={30} height={24} rx={6} fill={bodyColor} />
              <rect x={20} y={0} width={10} height={24} rx={4} fill={sideColor} />
            </g>
          )}

          <rect x={b.x} y={topY} width={b.w} height={b.h + 160} rx={8} fill={bodyColor} />
          <rect x={b.x + b.w - sideW} y={topY} width={sideW} height={b.h + 160} rx={4} fill={sideColor} />
          <rect x={b.x + 4} y={topY + 2} width={b.w - sideW - 8} height={3.5} rx={2} fill={rimColor} opacity={0.36} />

          {showWindows &&
            Array.from({ length: cols * rows }).map((_, wi) => {
              const c = wi % cols;
              const r = Math.floor(wi / cols);
              const roll = seeded(b.windowsSeed + wi * 3.17);
              if (roll > (b.litRatio ?? 0.35)) return null;
              const wx = b.x + 12 + c * 22;
              const wy = topY + 18 + r * 28;
              const isWarm = roll < 0.16;
              const isCoral = roll > 0.28 && roll < 0.33;
              const col = isWarm ? PALETTE.goldSoft : isCoral ? PALETTE.coralLight : PALETTE.teal;
              const pulse = 0.65 + 0.35 * Math.sin(frame * 0.025 + wi + idx);
              return (
                <g key={wi}>
                  <rect x={wx} y={wy} width={12} height={16} rx={3} fill={col} opacity={pulse * (isWarm ? 0.85 : 0.68)} />
                  {isWarm && <rect x={wx} y={wy + 12} width={12} height={4} rx={1.5} fill={PALETTE.amber} opacity={0.5} />}
                </g>
              );
            })}
        </g>
      );
    })}
  </g>
);

export const VectorSkylineLayer: React.FC<{
  frame: number;
  baseY?: number;
  parallaxOffset?: number;
  farOpacity?: number;
  midOpacity?: number;
  nearOpacity?: number;
}> = ({ frame, baseY = 1040, parallaxOffset = 0, farOpacity = 0.85, midOpacity = 0.95, nearOpacity = 1 }) => (
  <g>
    {farOpacity > 0 && (
      <g opacity={farOpacity}>
        {renderBuildingLayer(FAR_BUILDINGS, baseY - 40, "#112A4E", "#0B1E3A", PALETTE.teal, frame, parallaxOffset * 0.25, false, "far")}
      </g>
    )}
    {midOpacity > 0 && (
      <g opacity={midOpacity}>
        {renderBuildingLayer(MID_BUILDINGS, baseY - 10, "#16325B", "#0D2240", PALETTE.teal, frame, parallaxOffset * 0.55, true, "mid")}
      </g>
    )}
    {nearOpacity > 0 && (
      <g opacity={nearOpacity}>
        {renderBuildingLayer(NEAR_BUILDINGS, baseY + 28, "#0F2442", "#071528", PALETTE.mint, frame, parallaxOffset * 0.9, true, "near")}
      </g>
    )}
  </g>
);

/** Ulica z przesuwającymi się smugami świateł aut (ambient na dole kadru). */
export const VectorStreetTraffic: React.FC<{ frame: number; y: number; x0?: number; x1?: number }> = ({ frame, y, x0 = -200, x1 = 2120 }) => {
  const span = x1 - x0;
  return (
    <g>
      <rect x={x0} y={y} width={span} height={70} fill="#06101F" />
      <rect x={x0} y={y} width={span} height={3} fill={PALETTE.teal} opacity={0.2} />
      {Array.from({ length: 22 }).map((_, i) => (
        <rect key={`d${i}`} x={x0 + i * 110 - ((frame * 1.2) % 110)} y={y + 33} width={50} height={3} rx={1.5} fill={PALETTE.white} opacity={0.12} />
      ))}
      {Array.from({ length: 9 }).map((_, i) => {
        const sp = 4 + seeded(i * 3.3) * 3;
        const xx = x0 + ((((seeded(i * 7.1) * span - frame * sp) % span) + span) % span);
        return (
          <g key={`g${i}`}>
            <rect x={xx} y={y + 16} width={70} height={5} rx={2.5} fill={PALETTE.goldSoft} opacity={0.75} />
            <rect x={xx - 40} y={y + 16} width={40} height={5} rx={2.5} fill={PALETTE.gold} opacity={0.2} />
          </g>
        );
      })}
      {Array.from({ length: 9 }).map((_, i) => {
        const sp = 3.5 + seeded(i * 5.9) * 3;
        const xx = x0 + ((((seeded(i * 9.7) * span + frame * sp) % span) + span) % span);
        return (
          <g key={`c${i}`}>
            <rect x={xx} y={y + 48} width={60} height={5} rx={2.5} fill={PALETTE.coral} opacity={0.75} />
            <rect x={xx + 60} y={y + 48} width={36} height={5} rx={2.5} fill={PALETTE.coral} opacity={0.18} />
          </g>
        );
      })}
    </g>
  );
};

/* =====================================================================
 * ŚWIATŁOWODY — zakrzywione łuki Béziera z wędrującymi impulsami
 * ===================================================================== */
export interface FiberArcDef {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  lift?: number;
  color?: string;
  width?: number;
  phase?: number;
  delay?: number;
  dashed?: boolean;
}

export const VectorFiberArcs: React.FC<{ arcs: FiberArcDef[]; progress: number; frame: number; pulseSpeed?: number }> = ({
  arcs,
  progress,
  frame,
  pulseSpeed = 0.018,
}) => (
  <g fill="none" strokeLinecap="round">
    {arcs.map((a, i) => {
      const mx = (a.x1 + a.x2) / 2;
      const my = Math.min(a.y1, a.y2) - (a.lift ?? 140);
      const d = `M ${a.x1} ${a.y1} Q ${mx} ${my} ${a.x2} ${a.y2}`;
      const col = a.color ?? PALETTE.teal;
      const delay = a.delay ?? i * 0.04;
      const localP = clampInterp(progress, [delay, Math.min(1, delay + 0.35)], [0, 1], camEase);
      if (localP <= 0.01) return null;
      const t = (frame * pulseSpeed + (a.phase ?? i * 0.37)) % 1;
      const u = 1 - t;
      const px = u * u * a.x1 + 2 * u * t * mx + t * t * a.x2;
      const py = u * u * a.y1 + 2 * u * t * my + t * t * a.y2;
      const w = a.width ?? 3.5;
      const flicker = a.dashed ? 0.6 + 0.4 * Math.sin(frame * 0.4 + i * 2.1) : 1;
      return (
        <g key={i} opacity={localP * flicker}>
          <path d={d} stroke={col} strokeWidth={w * 3.4} opacity={0.13} />
          <path
            d={d}
            stroke={col}
            strokeWidth={w}
            opacity={0.85}
            pathLength={1}
            strokeDasharray={a.dashed ? "0.03 0.022" : `${localP} 1`}
            strokeDashoffset={a.dashed ? -frame * 0.004 : 0}
          />
          {localP > 0.85 && (
            <>
              <circle cx={px} cy={py} r={w * 2.6} fill={col} opacity={0.28} />
              <circle cx={px} cy={py} r={w * 1.1} fill={PALETTE.white} opacity={0.95} />
            </>
          )}
        </g>
      );
    })}
  </g>
);

/* =====================================================================
 * AWATAR — okrągły portret (feedy, karty, węzły sieci)
 * ===================================================================== */
export type AvatarHair = "short" | "long" | "bun" | "curly" | "buzz";
export interface VectorAvatarProps {
  x: number;
  y: number;
  r: number;
  bg?: string;
  shirt?: string;
  skin?: string;
  hair?: string;
  hairStyle?: AvatarHair;
  ring?: string;
  ringWidth?: number;
}

export const VectorAvatar: React.FC<VectorAvatarProps> = ({
  x,
  y,
  r,
  bg = PALETTE.slateBlue,
  shirt = PALETTE.teal,
  skin = PALETTE.skin,
  hair = PALETTE.hairDark,
  hairStyle = "short",
  ring,
  ringWidth = 3,
}) => {
  const id = useSvgId("av");
  const k = r / 30;
  return (
    <g transform={`translate(${x}, ${y})`}>
      {ring && <circle cx={0} cy={0} r={r + ringWidth * 1.4} fill={ring} />}
      {ring && <circle cx={0} cy={0} r={r + ringWidth * 0.35} fill={PALETTE.navy} />}
      <clipPath id={id}>
        <circle cx={0} cy={0} r={r} />
      </clipPath>
      <circle cx={0} cy={0} r={r} fill={bg} />
      <g clipPath={`url(#${id})`} transform={`scale(${k})`}>
        <circle cx={-14} cy={-16} r={26} fill="#FFFFFF" opacity={0.06} />
        {hairStyle === "long" && <path d="M -17 -12 C -20 -26, 20 -26, 17 -12 L 20 18 L -20 18 Z" fill={hair} />}
        <path d="M -30 34 C -30 14, -18 8, 0 8 C 18 8, 30 14, 30 34 Z" fill={shirt} />
        <path d="M 6 9 C 20 10, 30 16, 30 34 L 14 34 C 14 22, 12 14, 6 9 Z" fill={darken(shirt, 0.3)} opacity={0.6} />
        <rect x={-5} y={0} width={10} height={11} rx={4} fill={darken(skin, 0.18)} />
        <ellipse cx={0} cy={-6} rx={11.5} ry={13} fill={skin} />
        <path d="M 4 -18 C 12 -14, 13 -2, 8 6 C 6 3, 7 -8, 4 -18 Z" fill={darken(skin, 0.2)} opacity={0.5} />
        {hairStyle === "short" && <path d="M -12 -8 C -14 -20, -6 -22, 2 -22 C 10 -22, 14 -16, 12 -8 C 8 -14, 0 -15, -6 -13 C -8 -12, -10 -10, -12 -8 Z" fill={hair} />}
        {hairStyle === "buzz" && <path d="M -11.5 -9 C -12 -18, -6 -20, 0 -20 C 6 -20, 12 -18, 11.5 -9 C 8 -14, -8 -14, -11.5 -9 Z" fill={hair} opacity={0.85} />}
        {hairStyle === "long" && <path d="M -12 -6 C -14 -20, -6 -22, 0 -22 C 8 -22, 14 -18, 12 -6 C 10 -12, 4 -16, 0 -16 C -4 -14, -8 -10, -12 -6 Z" fill={hair} />}
        {hairStyle === "bun" && (
          <>
            <circle cx={0} cy={-22} r={7} fill={hair} />
            <path d="M -12 -6 C -13 -18, -6 -20, 0 -20 C 7 -20, 13 -17, 12 -6 C 8 -13, -8 -13, -12 -6 Z" fill={hair} />
          </>
        )}
        {hairStyle === "curly" &&
          [-11, -5, 1, 7, 11].map((cx, i) => <circle key={i} cx={cx} cy={-15 + (i % 2) * 2} r={6} fill={hair} />)}
      </g>
    </g>
  );
};

/* =====================================================================
 * POSTAĆ KURZGESAGT — zaokrąglone bloki Béziera, rim light, mimika, IK rąk
 * Układ współrzędnych postaci: (0,0) = nasada szyi, głowa ~ (0,−128), ramiona (±78, 34).
 * ZERO patyczaków, ZERO grubych czarnych konturów.
 * ===================================================================== */
export type VectorExpression = "calm" | "curious" | "happy" | "relieved" | "surprised" | "worried" | "stressed" | "angry" | "smirk";
export type VectorHairStyle = "swept" | "long" | "bun" | "curly" | "buzz";
export type VectorOutfit = "hoodie" | "jacket" | "tee" | "sweater";

export interface VectorCharacterProps {
  x?: number;
  y?: number;
  scale?: number;
  skin?: string;
  skinShade?: string;
  hair?: string;
  hairStyle?: VectorHairStyle;
  outfit?: VectorOutfit;
  top?: string;
  topShade?: string;
  accent?: string;
  rim?: string;
  rimSide?: 1 | -1;
  expression?: VectorExpression;
  turn?: number;
  lookX?: number;
  lookY?: number;
  /** Docelowa pozycja dłoni w układzie postaci (IK dwuczłonowe). */
  handL?: Pt;
  handR?: Pt;
  /** Punkt „bieguna” łokcia — łokieć wybiera stronę bliższą temu punktowi. */
  poleL?: Pt;
  poleR?: Pt;
  pointL?: boolean;
  pointR?: boolean;
  frame?: number;
  phase?: number;
  breathe?: number;
  screenGlow?: string | null;
  accessory?: "none" | "glasses" | "hat";
  beard?: boolean;
  headTilt?: number;
  shoulderDrop?: number;
  blink?: boolean;
}

const FACE_D =
  "M -58 -132 C -60 -184, -28 -206, 4 -206 C 40 -206, 62 -180, 60 -134 C 58 -98, 46 -72, 24 -58 C 12 -51, -6 -51, -20 -58 C -42 -71, -56 -98, -58 -132 Z";
const FACE_SHADE_R =
  "M 30 -200 C 54 -188, 64 -160, 60 -132 C 58 -98, 46 -72, 24 -58 C 14 -53, 4 -51, -4 -51 C 22 -70, 40 -100, 42 -140 C 44 -168, 40 -188, 30 -200 Z";
const FACE_RIM_R = "M 42 -194 C 60 -174, 64 -142, 58 -112 C 54 -90, 44 -72, 28 -60";
const TORSO_D = "M -106 320 C -110 160, -106 66, -82 36 C -64 14, -36 6, 0 6 C 36 6, 64 14, 82 36 C 106 66, 110 160, 106 320 Z";
const TORSO_SHADE_R = "M 26 8 C 64 14, 92 40, 100 96 C 108 160, 106 240, 106 320 L 46 320 C 52 220, 50 110, 26 8 Z";
const TORSO_RIM_R = "M 30 9 C 66 16, 92 40, 100 92 C 104 120, 106 150, 106 180";
const BROW_D = "M -14 1 C -6 -5, 6 -6, 14 -2 C 14 0, 13 1, 12 1 C 5 -2, -5 -1, -13 5 C -15 5, -15 2, -14 1 Z";

const solveElbow = (S: Pt, H: Pt, l1: number, l2: number, pole: Pt): Pt => {
  const dx = H.x - S.x;
  const dy = H.y - S.y;
  const dist = Math.hypot(dx, dy) || 1;
  const d = Math.min(dist, l1 + l2 - 0.01);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const ux = dx / dist;
  const uy = dy / dist;
  const mx = S.x + ux * a;
  const my = S.y + uy * a;
  const e1 = { x: mx - uy * h, y: my + ux * h };
  const e2 = { x: mx + uy * h, y: my - ux * h };
  const d1 = Math.hypot(e1.x - pole.x, e1.y - pole.y);
  const d2 = Math.hypot(e2.x - pole.x, e2.y - pole.y);
  return d1 <= d2 ? e1 : e2;
};

export const VectorCharacter: React.FC<VectorCharacterProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  skin = PALETTE.skin,
  skinShade,
  hair = PALETTE.hairDark,
  hairStyle = "swept",
  outfit = "hoodie",
  top = "#1F4A78",
  topShade,
  accent = PALETTE.teal,
  rim = PALETTE.teal,
  rimSide = 1,
  expression = "calm",
  turn = 0,
  lookX = 0,
  lookY = 0,
  handL,
  handR,
  poleL = { x: -220, y: 150 },
  poleR = { x: 220, y: 150 },
  pointL = false,
  pointR = false,
  frame = 0,
  phase = 0,
  breathe = 1,
  screenGlow = null,
  accessory = "none",
  beard = false,
  headTilt = 0,
  shoulderDrop = 0,
  blink = true,
}) => {
  const uid = useSvgId("chr");
  const sShade = skinShade ?? mix(skin, "#7A3B2E", 0.3);
  const tShade = topShade ?? darken(top, 0.4);
  const tLight = lighten(top, 0.14);
  const hairShade = darken(hair, 0.4);
  const hairLight = mix(hair, "#FFFFFF", 0.16);
  const br = Math.sin(frame * 0.06 + phase) * 2.2 * breathe;
  const headBob = Math.sin(frame * 0.06 + phase - 0.6) * 1.6 * breathe;
  const blinkNow = blink && (frame + Math.round(phase * 37)) % 132 < 4;
  const shadeFlip = rimSide === 1 ? "scale(-1,1)" : "";
  const rimFlip = rimSide === 1 ? "" : "scale(-1,1)";
  const fx = turn * 12;

  const SL: Pt = { x: -78, y: 40 + shoulderDrop };
  const SR: Pt = { x: 78, y: 40 + shoulderDrop };
  const hL = handL ?? { x: -96, y: 214 };
  const hR = handR ?? { x: 96, y: 214 };

  /* ---------- RĘCE (IK) ---------- */
  const renderArm = (S: Pt, H: Pt, pole: Pt, side: "L" | "R", point: boolean) => {
    const E = solveElbow(S, H, 90, 86, pole);
    const ang = Math.atan2(H.y - E.y, H.x - E.x);
    const W = { x: H.x - Math.cos(ang) * 12, y: H.y - Math.sin(ang) * 12 };
    const isTee = outfit === "tee";
    const sleeveEnd = isTee ? { x: S.x + (E.x - S.x) * 0.6, y: S.y + (E.y - S.y) * 0.6 } : W;
    const full = `M ${S.x} ${S.y} L ${E.x} ${E.y} L ${W.x} ${W.y}`;
    const sleeve = isTee ? `M ${S.x} ${S.y} L ${sleeveEnd.x} ${sleeveEnd.y}` : full;
    const deg = (ang * 180) / Math.PI - 90;
    const thumbSide = side === "L" ? 1 : -1;
    const cuffA = { x: W.x - Math.cos(ang) * 4, y: W.y - Math.sin(ang) * 4 };
    const cuffB = { x: W.x - Math.cos(ang) * 14, y: W.y - Math.sin(ang) * 14 };
    return (
      <g key={side}>
        {isTee && <path d={full} stroke={sShade} strokeWidth={27} strokeLinecap="round" strokeLinejoin="round" fill="none" />}
        {isTee && <path d={full} stroke={skin} strokeWidth={21} strokeLinecap="round" strokeLinejoin="round" fill="none" transform={`translate(${rimSide * 2}, -1)`} />}
        <path d={sleeve} stroke={tShade} strokeWidth={36} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={sleeve} stroke={top} strokeWidth={33} strokeLinecap="round" strokeLinejoin="round" fill="none" transform={`translate(${rimSide * 2}, -1.5)`} />
        <circle cx={S.x} cy={S.y} r={19} fill={top} />
        <path d={sleeve} stroke={rim} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.32} transform={`translate(${rimSide * 14}, -3)`} />
        {!isTee && (
          <path d={`M ${cuffA.x} ${cuffA.y} L ${cuffB.x} ${cuffB.y}`} stroke={darken(top, 0.25)} strokeWidth={38} strokeLinecap="round" />
        )}
        <g transform={`translate(${H.x}, ${H.y}) rotate(${deg})`}>
          <path d="M -13 -8 C -15 6, -10 20, 0 21 C 10 20, 15 6, 13 -8 C 10 -15, -10 -15, -13 -8 Z" fill={skin} />
          <path d="M 4 -12 C 12 -8, 14 6, 9 16 C 6 19, 2 20, -1 20 C 6 12, 8 0, 4 -12 Z" fill={sShade} opacity={0.55} transform={side === "L" ? "" : "scale(-1,1)"} />
          {point ? (
            <path d="M -4 16 L -4 40 C -4 45, 4 45, 4 40 L 4 16 Z" fill={skin} />
          ) : (
            <>
              <path d="M -6 18 L -6 13" stroke={sShade} strokeWidth={1.6} strokeLinecap="round" opacity={0.6} />
              <path d="M 2 19 L 2 13" stroke={sShade} strokeWidth={1.6} strokeLinecap="round" opacity={0.6} />
            </>
          )}
          <ellipse cx={13 * thumbSide} cy={2} rx={5.5} ry={10} fill={skin} transform={`rotate(${-24 * thumbSide} ${13 * thumbSide} 2)`} />
        </g>
      </g>
    );
  };

  /* ---------- OCZY ---------- */
  const openness =
    expression === "surprised" ? 1.3 : expression === "happy" ? 0.72 : expression === "angry" ? 0.7 : expression === "smirk" ? 0.8 : expression === "stressed" ? 0.85 : expression === "curious" ? 1.06 : 1;
  const renderEye = (cx: number, cy: number, sx: number, side: -1 | 1) => {
    const eid = `${uid}-eye${side}`;
    if (blinkNow || expression === "relieved") {
      return (
        <g transform={`translate(${cx}, ${cy}) scale(${sx}, 1)`}>
          <path
            d={expression === "relieved" ? "M -10 -1 C -5 5, 5 5, 10 -1" : "M -11 0 C -5 3, 5 3, 11 0"}
            stroke={PALETTE.ink}
            strokeWidth={2.8}
            strokeLinecap="round"
            fill="none"
          />
        </g>
      );
    }
    const o = openness;
    const white = `M -11 0 C -6 ${-8.5 * o}, 6 ${-8.5 * o}, 11 0 C 6 ${5.5 * o}, -6 ${5.5 * o}, -11 0 Z`;
    const irisR = expression === "surprised" ? 4.6 : 5.4;
    return (
      <g transform={`translate(${cx}, ${cy}) scale(${sx}, 1)`}>
        <clipPath id={eid}>
          <path d={white} />
        </clipPath>
        <path d={white} fill="#F7FAFC" />
        <g clipPath={`url(#${eid})`}>
          <circle cx={lookX * 4.2} cy={lookY * 2.6 + 0.4} r={irisR} fill="#2A3F5F" />
          <circle cx={lookX * 4.2} cy={lookY * 2.6 + 0.4} r={irisR * 0.55} fill={PALETTE.ink} />
          <circle cx={lookX * 4.2 - 1.8} cy={lookY * 2.6 - 1.6} r={1.7} fill="#FFFFFF" />
          <path d={`M -12 ${-8.5 * o - 2} L 12 ${-8.5 * o - 2} L 12 ${-4.5 * o} C 6 ${-6.5 * o}, -6 ${-6.5 * o}, -12 ${-4.5 * o} Z`} fill={sShade} opacity={0.35} />
        </g>
        <path d={`M -11 0 C -6 ${-8.5 * o}, 6 ${-8.5 * o}, 11 0`} stroke={PALETTE.ink} strokeWidth={2.6} strokeLinecap="round" fill="none" />
        <path d={`M -9 ${-8.5 * o - 3.5} C -3 ${-11 * o - 3}, 5 ${-11 * o - 3}, 10 ${-8 * o - 3}`} stroke={sShade} strokeWidth={1.8} strokeLinecap="round" fill="none" opacity={0.7} />
        {expression === "angry" && <path d={`M -12 -10 L 12 ${side === -1 ? -2 : -10} L 12 -12 L -12 -12 Z`} fill={skin} transform={side === 1 ? "scale(-1,1)" : ""} />}
      </g>
    );
  };

  const browTransform = (side: -1 | 1) => {
    switch (expression) {
      case "worried":
        return "translate(0,-17) rotate(-14)";
      case "stressed":
        return "translate(0,-15) rotate(-9)";
      case "angry":
        return "translate(0,-13) rotate(17)";
      case "surprised":
        return "translate(0,-23) rotate(-3)";
      case "curious":
        return side === 1 ? "translate(0,-22) rotate(-6)" : "translate(0,-16) rotate(2)";
      case "smirk":
        return side === 1 ? "translate(0,-21) rotate(-5)" : "translate(0,-15)";
      case "happy":
      case "relieved":
        return "translate(0,-18) rotate(-5)";
      default:
        return "translate(0,-16)";
    }
  };

  const mouth = (() => {
    switch (expression) {
      case "happy":
        return (
          <g>
            <path d="M -17 -3 C -9 11, 10 11, 18 -3 C 6 0, -6 0, -17 -3 Z" fill={PALETTE.mouth} />
            <path d="M -13 -1.5 C -4 1, 6 1, 14 -1.5 L 13 1.5 C 4 3.5, -4 3.5, -12 1.5 Z" fill="#FFFFFF" />
            <path d="M -6 6.5 C -2 8.5, 3 8.5, 7 6.5 C 3 5, -2 5, -6 6.5 Z" fill={PALETTE.coral} opacity={0.75} />
          </g>
        );
      case "relieved":
        return <path d="M -15 -2 C -6 7, 8 7, 16 -2" stroke={PALETTE.mouth} strokeWidth={3.8} strokeLinecap="round" fill="none" />;
      case "smirk":
        return <path d="M -11 1 C -2 4, 8 2, 16 -5" stroke={PALETTE.mouth} strokeWidth={3.6} strokeLinecap="round" fill="none" />;
      case "curious":
        return <path d="M -7 0 C -2 3.5, 6 3.5, 10 -1" stroke={PALETTE.mouth} strokeWidth={3.6} strokeLinecap="round" fill="none" />;
      case "surprised":
        return <ellipse cx={1} cy={2} rx={6.5} ry={8.5} fill={PALETTE.mouth} />;
      case "worried":
        return <path d="M -12 3 C -7 -1, -1 3, 4 1 C 8 -1, 11 1, 13 2" stroke={PALETTE.mouth} strokeWidth={3.4} strokeLinecap="round" fill="none" />;
      case "stressed":
        return <path d="M -13 5 C -5 -3, 6 -3, 14 5" stroke={PALETTE.mouth} strokeWidth={3.6} strokeLinecap="round" fill="none" />;
      case "angry":
        return (
          <g>
            <path d="M -15 5 C -6 -6, 8 -6, 16 5 C 6 2, -6 2, -15 5 Z" fill={PALETTE.mouth} />
            <path d="M -9 -1 C -3 -3, 4 -3, 10 -1 L 9 1 C 3 0, -3 0, -8 1 Z" fill="#FFFFFF" opacity={0.9} />
          </g>
        );
      default:
        return <path d="M -12 0 C -4 4.5, 6 4.5, 13 -1" stroke={PALETTE.mouth} strokeWidth={3.6} strokeLinecap="round" fill="none" />;
    }
  })();

  /* ---------- WŁOSY ---------- */
  const hairBack = (() => {
    if (hairStyle === "long")
      return (
        <path
          d="M -72 -140 C -80 -200, -40 -228, 4 -228 C 50 -228, 84 -198, 74 -136 C 80 -80, 88 -20, 82 44 C 62 54, 40 48, 30 34 L -30 34 C -42 48, -64 54, -84 44 C -88 -20, -80 -80, -72 -140 Z"
          fill={hairShade}
        />
      );
    if (hairStyle === "bun")
      return (
        <g>
          <path d={blobPath(10, -228, 30, 27, 17, 7, 0.08)} fill={hair} />
          <path d="M -4 -244 C 8 -254, 26 -250, 34 -236" stroke={hairLight} strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.7} />
        </g>
      );
    return null;
  })();

  const hairFront = (() => {
    switch (hairStyle) {
      case "long":
        return (
          <g>
            <path d="M -64 -124 C -72 -184, -36 -216, 4 -214 C -14 -198, -30 -170, -40 -132 C -46 -112, -52 -100, -66 -92 Z" fill={hair} />
            <path d="M 4 -214 C 42 -216, 72 -186, 66 -124 L 68 -92 C 54 -100, 46 -114, 42 -134 C 34 -170, 20 -198, 4 -214 Z" fill={hairLight} />
            <path d="M -40 -196 C -22 -212, 0 -214, 14 -210" stroke={rim} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.45} />
          </g>
        );
      case "bun":
        return (
          <g>
            <path d="M -60 -130 C -62 -184, -30 -212, 4 -212 C 40 -212, 64 -184, 62 -130 C 54 -160, 34 -180, 4 -182 C -26 -182, -50 -162, -60 -130 Z" fill={hair} />
            <path d="M -30 -200 C -10 -212, 22 -212, 44 -196 C 26 -194, 6 -192, -12 -188 Z" fill={hairLight} opacity={0.8} />
            <path d="M -60 -132 C -64 -110, -62 -96, -56 -86" stroke={hair} strokeWidth={6} strokeLinecap="round" fill="none" />
          </g>
        );
      case "curly": {
        const curls = Array.from({ length: 12 }).map((_, i) => {
          const a = Math.PI * (1.04 + i * 0.084);
          return { cx: Math.cos(a) * 64, cy: -140 + Math.sin(a) * 72, r: 21 + seeded(i + 3) * 7 };
        });
        return (
          <g>
            <path d="M -60 -128 C -62 -190, -28 -214, 4 -214 C 40 -214, 64 -188, 62 -128 C 52 -158, 30 -172, 2 -172 C -28 -172, -50 -156, -60 -128 Z" fill={hair} />
            {curls.map((c, i) => (
              <g key={i}>
                <circle cx={c.cx} cy={c.cy} r={c.r} fill={i % 2 ? hair : hairShade} />
                <circle cx={c.cx - c.r * 0.3} cy={c.cy - c.r * 0.3} r={c.r * 0.42} fill={hairLight} opacity={0.55} />
              </g>
            ))}
          </g>
        );
      }
      case "buzz":
        return (
          <g>
            <path d="M -59 -130 C -61 -186, -28 -210, 4 -210 C 40 -210, 63 -184, 61 -132 C 52 -160, 30 -176, 2 -176 C -28 -176, -50 -160, -59 -130 Z" fill={hair} opacity={0.92} />
            <path d="M -40 -192 C -20 -206, 14 -208, 38 -196" stroke={rim} strokeWidth={3.5} strokeLinecap="round" fill="none" opacity={0.4} />
          </g>
        );
      default:
        return (
          <g>
            <path d="M -64 -126 C -72 -180, -42 -220, 6 -220 C 52 -220, 76 -188, 66 -130 C 62 -148, 54 -164, 42 -170 C 24 -158, -2 -156, -24 -166 C -36 -158, -50 -148, -64 -126 Z" fill={hair} />
            <path d="M -58 -150 C -52 -178, -30 -198, -6 -202 C -26 -188, -40 -170, -46 -146 Z" fill={hairShade} opacity={0.8} />
            <path d="M -34 -168 C -14 -198, 30 -204, 54 -178 C 38 -168, 14 -162, -6 -158 C -16 -160, -26 -162, -34 -168 Z" fill={hairLight} />
            <path d="M -62 -142 C -60 -132, -58 -122, -56 -114 L -52 -116 C -53 -126, -54 -136, -54 -146 Z" fill={hair} />
            <path d="M -42 -190 C -24 -212, 14 -220, 44 -204" stroke={rim} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.5} />
          </g>
        );
    }
  })();

  /* ---------- UBRANIE ---------- */
  const outfitBack = outfit === "hoodie" ? (
    <path d="M -60 8 C -70 -26, -36 -44, 0 -44 C 36 -44, 70 -26, 60 8 Z" fill={tShade} />
  ) : outfit === "jacket" ? (
    <path d="M -48 12 C -52 -14, -30 -28, 0 -28 C 30 -28, 52 -14, 48 12 C 30 2, -30 2, -48 12 Z" fill={tShade} />
  ) : null;

  const outfitFront = (
    <g>
      <path d={TORSO_D} fill={top} />
      {outfit === "jacket" && <path d="M -36 8 C -24 30, 24 30, 36 8 L 30 320 L -30 320 Z" fill={accent} />}
      {outfit === "jacket" && <path d="M -36 8 C -24 30, 24 30, 36 8 C 22 18, -22 18, -36 8 Z" fill={darken(accent, 0.3)} />}
      <path d={TORSO_SHADE_R} fill={tShade} opacity={0.62} transform={shadeFlip} />
      <path d={TORSO_RIM_R} stroke={rim} strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.42} transform={rimFlip} />
      <path d="M -74 120 C -64 134, -60 156, -64 180" stroke={tShade} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.55} />
      <path d="M 74 120 C 64 134, 60 156, 64 180" stroke={tShade} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.55} />
      {outfit === "hoodie" && (
        <g>
          <path d="M -50 10 C -44 38, -22 50, 0 50 C 22 50, 44 38, 50 10 C 38 24, 18 32, 0 32 C -18 32, -38 24, -50 10 Z" fill={tShade} />
          <path d="M -50 10 C -44 38, -22 50, 0 50 C 22 50, 44 38, 50 10" stroke={tLight} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.5} />
          <path d="M -14 44 C -15 70, -17 92, -19 112" stroke={accent} strokeWidth={4} strokeLinecap="round" fill="none" />
          <path d="M 14 44 C 15 66, 17 86, 19 104" stroke={accent} strokeWidth={4} strokeLinecap="round" fill="none" />
          <rect x={-23} y={110} width={8} height={12} rx={3} fill={lighten(accent, 0.4)} />
          <rect x={15} y={102} width={8} height={12} rx={3} fill={lighten(accent, 0.4)} />
          <path d="M -62 236 C -50 214, 50 214, 62 236 L 68 320 L -68 320 Z" fill={tShade} opacity={0.5} />
        </g>
      )}
      {outfit === "jacket" && (
        <g>
          <path d="M -38 6 C -48 44, -42 96, -24 170 L -10 168 C -22 100, -24 46, -12 14 Z" fill={tLight} />
          <path d="M 38 6 C 48 44, 42 96, 24 170 L 10 168 C 22 100, 24 46, 12 14 Z" fill={tLight} />
          <circle cx={-56} cy={120} r={3.5} fill={tShade} />
        </g>
      )}
      {outfit === "tee" && <path d="M -34 10 C -22 30, 22 30, 34 10 C 22 18, -22 18, -34 10 Z" fill={tShade} />}
      {outfit === "sweater" && (
        <g>
          <path d="M -42 8 C -28 34, 28 34, 42 8 C 30 20, -30 20, -42 8 Z" fill={accent} />
          <path d="M -104 120 C -40 136, 40 136, 104 120 L 106 146 C 40 162, -40 162, -106 146 Z" fill={accent} opacity={0.85} />
          <path d="M -106 160 C -40 176, 40 176, 106 160 L 106 168 C 40 184, -40 184, -106 168 Z" fill={lighten(accent, 0.3)} opacity={0.6} />
        </g>
      )}
    </g>
  );

  const eyeL = { x: -22 + fx + turn * 2, y: -134 };
  const eyeR = { x: 22 + fx + turn * 2, y: -134 };
  const sxL = 1 - Math.max(0, turn) * 0.28 + Math.max(0, -turn) * 0.05;
  const sxR = 1 - Math.max(0, -turn) * 0.28 + Math.max(0, turn) * 0.05;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {hairStyle === "long" && <g transform={`translate(0, ${headBob + 24})`}>{hairBack}</g>}
      <g transform={`translate(0, ${br * 0.35})`}>
        {outfitBack}
        <path d="M -17 -44 L 17 -44 L 19 12 C 8 18, -8 18, -19 12 Z" fill={sShade} />
        <path d="M -17 -14 C -6 -7, 6 -7, 17 -14 L 19 12 C 8 18, -8 18, -19 12 Z" fill={darken(sShade, 0.18)} opacity={0.45} />
        {outfitFront}
      </g>

      {renderArm(SL, hL, poleL, "L", pointL)}
      {renderArm(SR, hR, poleR, "R", pointR)}

      <g transform={`translate(0, ${headBob + 24}) rotate(${headTilt + Math.sin(frame * 0.03 + phase) * 1.2}, 0, -60)`}>
        {hairStyle === "bun" && hairBack}
        {turn > -0.6 && (
          <g transform={`translate(${-56 + turn * 4}, -124)`}>
            <ellipse cx={0} cy={0} rx={11} ry={16} fill={sShade} />
            <path d="M 2 -8 C -4 -4, -4 6, 2 9" stroke={darken(sShade, 0.25)} strokeWidth={2.6} strokeLinecap="round" fill="none" />
          </g>
        )}
        {turn < 0.6 && (
          <g transform={`translate(${56 + turn * 4}, -124)`}>
            <ellipse cx={0} cy={0} rx={11} ry={16} fill={skin} />
            <path d="M -2 -8 C 4 -4, 4 6, -2 9" stroke={sShade} strokeWidth={2.6} strokeLinecap="round" fill="none" />
          </g>
        )}
        <clipPath id={`${uid}-face`}>
          <path d={FACE_D} />
        </clipPath>
        <path d={FACE_D} fill={skin} />
        <g clipPath={`url(#${uid}-face)`}>
          <path d={FACE_SHADE_R} fill={sShade} opacity={0.5} transform={shadeFlip} />
          {screenGlow && <ellipse cx={fx + 24} cy={-84} rx={70} ry={58} fill={screenGlow} opacity={0.22} />}
          <ellipse cx={-34 + fx} cy={-106} rx={11} ry={6} fill={PALETTE.coral} opacity={0.22} />
          <ellipse cx={34 + fx} cy={-106} rx={11} ry={6} fill={PALETTE.coral} opacity={0.22} />
        </g>
        <path d={FACE_RIM_R} stroke={rim} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.55} transform={rimFlip} />

        {beard && (
          <path
            d="M -56 -112 C -52 -80, -30 -50, 0 -48 C 30 -50, 52 -80, 58 -112 C 50 -92, 34 -72, 20 -74 C 10 -84, -10 -84, -20 -74 C -34 -72, -50 -92, -56 -112 Z"
            fill={hair}
          />
        )}

        {renderEye(eyeL.x, eyeL.y, sxL, -1)}
        {renderEye(eyeR.x, eyeR.y, sxR, 1)}
        <g transform={`translate(${eyeL.x}, ${eyeL.y})`}>
          <path d={BROW_D} fill={hair} transform={browTransform(-1)} />
        </g>
        <g transform={`translate(${eyeR.x}, ${eyeR.y}) scale(-1,1)`}>
          <path d={BROW_D} fill={hair} transform={browTransform(1)} />
        </g>

        <path
          d="M 0 -134 C 7 -124, 9 -114, 2 -110 C -2 -109, -6 -110, -8 -113 C -2 -114, 2 -118, 0 -134 Z"
          fill={sShade}
          transform={`translate(${fx * 1.15}, 0)`}
        />
        <g transform={`translate(${fx}, -88)`}>{mouth}</g>

        {accessory === "glasses" && (
          <g fill="none" stroke={PALETTE.ink} strokeWidth={3}>
            <rect x={eyeL.x - 16} y={eyeL.y - 12} width={32} height={23} rx={9} fill="#FFFFFF" fillOpacity={0.1} />
            <rect x={eyeR.x - 16} y={eyeR.y - 12} width={32} height={23} rx={9} fill="#FFFFFF" fillOpacity={0.1} />
            <path d={`M ${eyeL.x + 16} ${eyeL.y - 3} Q ${(eyeL.x + eyeR.x) / 2} ${eyeL.y - 8} ${eyeR.x - 16} ${eyeR.y - 3}`} />
            <path d={`M ${eyeL.x - 10} ${eyeL.y - 8} L ${eyeL.x - 4} ${eyeL.y - 8}`} stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={2} />
          </g>
        )}

        {hairFront}

        {accessory === "hat" && (
          <g transform="translate(0, -12)">
            <path d="M -52 -176 C -54 -224, -30 -242, 0 -242 C 30 -242, 54 -224, 52 -176 Z" fill={PALETTE.straw} />
            <path d="M 14 -240 C 36 -234, 52 -214, 52 -176 L 30 -176 C 32 -206, 26 -228, 14 -240 Z" fill={darken(PALETTE.straw, 0.25)} opacity={0.7} />
            <path d="M -52 -190 C -20 -184, 20 -184, 52 -190 L 52 -176 C 20 -170, -20 -170, -52 -176 Z" fill={PALETTE.coral} />
            <path d="M -100 -172 C -100 -190, 100 -190, 100 -172 C 100 -158, -100 -158, -100 -172 Z" fill={lighten(PALETTE.straw, 0.12)} />
            <path d="M -100 -172 C -100 -162, 100 -162, 100 -172 C 80 -166, -80 -166, -100 -172 Z" fill={darken(PALETTE.straw, 0.35)} />
            <path d="M -60 -186 C -20 -192, 30 -192, 70 -184" stroke={rim} strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.6} />
          </g>
        )}
      </g>
    </g>
  );
};

/** Kciuk/palce nakładane NA telefon trzymany w dłoni (rysuj po telefonie). */
export const VectorThumb: React.FC<{ x: number; y: number; rotate?: number; scale?: number; skin?: string }> = ({
  x,
  y,
  rotate = 0,
  scale = 1,
  skin = PALETTE.skin,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}>
    <ellipse cx={0} cy={0} rx={10} ry={19} fill={skin} />
    <ellipse cx={3} cy={4} rx={6} ry={13} fill={mix(skin, "#7A3B2E", 0.3)} opacity={0.45} />
    <ellipse cx={-1} cy={-12} rx={5} ry={5} fill="#FFFFFF" opacity={0.18} />
  </g>
);

/* =====================================================================
 * SMARTFON — obudowa z głębią, przyciski, wyspa aparatu, przycinany ekran
 * ===================================================================== */
export const VectorSmartphone: React.FC<{
  x: number;
  y: number;
  width?: number;
  height?: number;
  rotate?: number;
  glowColor?: string;
  showLightCone?: boolean;
  body?: string;
  children?: React.ReactNode;
}> = ({ x, y, width = 240, height = 460, rotate = 0, glowColor = PALETTE.teal, showLightCone = false, body = "#1F3B63", children }) => {
  const id = useSvgId("scr");
  const r = width * 0.14;
  const sw = width - 24;
  const sh = height - 28;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate})`}>
      <ellipse cx={0} cy={0} rx={width * 0.95} ry={height * 0.62} fill={glowColor} opacity={0.12} />
      {showLightCone && (
        <polygon
          points={`${-width * 0.45},${-height * 0.42} ${-width * 2.5},${-height * 0.85} ${-width * 2.5},${height * 0.78} ${-width * 0.45},${height * 0.42}`}
          fill="url(#vec-phone-cone)"
          opacity={0.72}
        />
      )}
      <rect x={width / 2 - 2} y={-height * 0.26} width={6} height={height * 0.12} rx={3} fill={darken(body, 0.3)} />
      <rect x={width / 2 - 2} y={-height * 0.1} width={6} height={height * 0.08} rx={3} fill={darken(body, 0.3)} />
      <rect x={-width / 2 + 7} y={-height / 2 + 9} width={width} height={height} rx={r} fill={PALETTE.navyDeep} opacity={0.7} />
      <rect x={-width / 2} y={-height / 2} width={width} height={height} rx={r} fill={body} />
      <rect x={-width / 2 + 2} y={-height / 2 + 2} width={width - 4} height={height - 4} rx={r - 2} fill="none" stroke={lighten(body, 0.35)} strokeWidth={2.5} opacity={0.6} />
      <clipPath id={id}>
        <rect x={-sw / 2} y={-sh / 2} width={sw} height={sh} rx={r * 0.72} />
      </clipPath>
      <rect x={-sw / 2} y={-sh / 2} width={sw} height={sh} rx={r * 0.72} fill="url(#vec-screen)" />
      <g clipPath={`url(#${id})`}>{children}</g>
      <rect x={-width * 0.15} y={-height / 2 + 22} width={width * 0.3} height={width * 0.06} rx={width * 0.03} fill={PALETTE.navyDeep} />
      <polygon
        points={`${-sw / 2 + 4},${-sh / 2 + 4} ${sw * 0.05},${-sh / 2 + 4} ${-sw * 0.3},${sh / 2 - 4} ${-sw / 2 + 4},${sh / 2 - 4}`}
        fill="#FFFFFF"
        opacity={0.045}
      />
      <rect x={-width * 0.18} y={height / 2 - 24} width={width * 0.36} height={5} rx={2.5} fill={PALETTE.white} opacity={0.4} />
    </g>
  );
};

/* ---------------------------------------------------------------------
 * IKONKI SOCIAL MEDIA (wektorowe, ~24 px w skali 1)
 * ------------------------------------------------------------------- */
export const HEART_D =
  "M 0 8 C -6 4, -11 0, -11 -4.5 C -11 -8.5, -8 -11, -5 -11 C -2.6 -11, -0.8 -9.6, 0 -7.8 C 0.8 -9.6, 2.6 -11, 5 -11 C 8 -11, 11 -8.5, 11 -4.5 C 11 0, 6 4, 0 8 Z";

export const VectorHeartIcon: React.FC<{ x: number; y: number; s?: number; filled?: boolean; color?: string; opacity?: number }> = ({
  x,
  y,
  s = 1,
  filled = true,
  color = PALETTE.coral,
  opacity = 1,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${s})`} opacity={opacity}>
    <path d={HEART_D} fill={filled ? color : "none"} stroke={filled ? "none" : PALETTE.white} strokeWidth={2} />
    {filled && <ellipse cx={-5} cy={-6} rx={2.6} ry={1.8} fill="#FFFFFF" opacity={0.45} />}
  </g>
);

export const VectorCommentIcon: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = PALETTE.white }) => (
  <path
    transform={`translate(${x}, ${y}) scale(${s})`}
    d="M -9 -8 H 9 C 11 -8 12 -7 12 -5 V 3 C 12 5 11 6 9 6 H -2 L -7 10 V 6 H -9 C -11 6 -12 5 -12 3 V -5 C -12 -7 -11 -8 -9 -8 Z"
    fill="none"
    stroke={color}
    strokeWidth={2}
    strokeLinejoin="round"
  />
);

export const VectorShareIcon: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = PALETTE.white }) => (
  <path transform={`translate(${x}, ${y}) scale(${s})`} d="M -11 -2 L 11 -9 L 4 10 L 0 2 Z M 0 2 L 11 -9" fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" />
);

export const VectorBookmarkIcon: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = PALETTE.white }) => (
  <path transform={`translate(${x}, ${y}) scale(${s})`} d="M -6 -9 H 6 V 9 L 0 4 L -6 9 Z" fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" />
);

/* ---------------------------------------------------------------------
 * ŻYWY FEED W TELEFONIE (układ dla bazowego ekranu 240×460, skalowany do `width`)
 * ------------------------------------------------------------------- */
const MiniBeachPhoto: React.FC<{ w: number; h: number; frame: number }> = ({ w, h, frame }) => (
  <g>
    <rect x={0} y={0} width={w} height={h} fill="url(#vec-sky-dusk)" />
    <circle cx={w * 0.68} cy={h * 0.5} r={h * 0.2} fill={PALETTE.goldSoft} />
    <rect x={0} y={h * 0.58} width={w} height={h * 0.42} fill="#1C8FB0" />
    {[0, 1, 2].map((i) => (
      <rect key={i} x={((i * 70 + frame * 0.6) % (w + 60)) - 40} y={h * (0.66 + i * 0.1)} width={36} height={2.5} rx={1.2} fill="#FFFFFF" opacity={0.5} />
    ))}
    <path d={`M ${w * 0.18} ${h} C ${w * 0.2} ${h * 0.7}, ${w * 0.24} ${h * 0.5}, ${w * 0.3} ${h * 0.34}`} stroke="#2A1438" strokeWidth={4} fill="none" />
    <path d={`M ${w * 0.3} ${h * 0.34} q -22 -6 -34 8 M ${w * 0.3} ${h * 0.34} q 4 -18 26 -14 M ${w * 0.3} ${h * 0.34} q 24 2 30 18`} stroke="#2A1438" strokeWidth={6} strokeLinecap="round" fill="none" />
    <path d={`M 0 ${h * 0.12} Q ${w / 2} ${h * 0.32} ${w} ${h * 0.12}`} stroke={PALETTE.white} strokeWidth={1} fill="none" opacity={0.4} />
    {Array.from({ length: 7 }).map((_, i) => (
      <circle key={i} cx={(i + 0.5) * (w / 7)} cy={h * 0.12 + Math.sin(((i + 0.5) / 7) * Math.PI) * h * 0.1} r={2.4} fill={i % 2 ? PALETTE.goldSoft : PALETTE.coralLight} />
    ))}
  </g>
);

const MiniCityPhoto: React.FC<{ w: number; h: number }> = ({ w, h }) => (
  <g>
    <rect x={0} y={0} width={w} height={h} fill="#1A2F5C" />
    <circle cx={w * 0.25} cy={h * 0.3} r={h * 0.14} fill={PALETTE.goldSoft} opacity={0.9} />
    {[0.05, 0.2, 0.38, 0.55, 0.72, 0.86].map((px, i) => (
      <rect key={i} x={w * px} y={h * (0.45 - (i % 3) * 0.1)} width={w * 0.13} height={h} rx={3} fill={i % 2 ? "#24457A" : "#2F5A94"} />
    ))}
    {Array.from({ length: 14 }).map((_, i) => (
      <rect key={i} x={w * (0.08 + (i % 7) * 0.13)} y={h * (0.6 + Math.floor(i / 7) * 0.15)} width={4} height={5} rx={1} fill={PALETTE.goldSoft} opacity={0.8} />
    ))}
  </g>
);

export const VectorPhoneFeedContent: React.FC<{ width: number; frame: number; scroll?: number; accent?: string }> = ({
  width,
  frame,
  scroll = 0,
  accent = PALETTE.coral,
}) => {
  const k = width / 240;
  const stories = [
    { n: "Alex", s: PALETTE.coral, h: PALETTE.hairDark, st: "short" as AvatarHair },
    { n: "Maya", s: PALETTE.gold, h: PALETTE.hairAuburn, st: "long" as AvatarHair },
    { n: "Liam", s: PALETTE.mint, h: PALETTE.hairBrown, st: "curly" as AvatarHair },
    { n: "Zoe", s: PALETTE.teal, h: PALETTE.hairBlonde, st: "bun" as AvatarHair },
    { n: "Noah", s: PALETTE.coralLight, h: PALETTE.hairDark, st: "buzz" as AvatarHair },
  ];
  const postY = -78 - scroll;
  return (
    <g transform={`scale(${k})`} fontFamily={vectorHeadingFont.fontFamily}>
      <text x={-92} y={-192} fill={PALETTE.white} fontSize={12} fontWeight={700}>
        23:41
      </text>
      {[0, 1, 2].map((i) => (
        <rect key={i} x={62 + i * 6} y={-198 - i * 2} width={4} height={6 + i * 2} rx={1} fill={PALETTE.white} />
      ))}
      <rect x={84} y={-200} width={16} height={9} rx={2.5} fill="none" stroke={PALETTE.white} strokeWidth={1.5} />
      <rect x={86} y={-198} width={10} height={5} rx={1} fill={PALETTE.mint} />

      <g transform={`translate(0, ${postY + 78})`}>
        <text x={-96} y={-160} fill={PALETTE.white} fontSize={20} fontWeight={800}>
          Znajomi
        </text>
        <VectorHeartIcon x={62} y={-166} s={0.8} filled={false} />
        <VectorCommentIcon x={88} y={-166} s={0.8} />
        {stories.map((s, i) => (
          <g key={i}>
            <circle cx={-82 + i * 41} cy={-122} r={18} fill="none" stroke="url(#vec-story-ring)" strokeWidth={2.6} />
            <VectorAvatar x={-82 + i * 41} y={-122} r={14.5} shirt={s.s} hair={s.h} hairStyle={s.st} bg={PALETTE.slateLight} />
            <text x={-82 + i * 41} y={-94} fill={PALETTE.white} fontSize={7.5} fontWeight={600} textAnchor="middle" opacity={0.85}>
              {s.n}
            </text>
          </g>
        ))}
        <rect x={-108} y={-82} width={216} height={1} fill={PALETTE.white} opacity={0.12} />
      </g>

      <g transform={`translate(0, ${postY})`}>
        <VectorAvatar x={-88} y={8} r={12} shirt={PALETTE.coral} hair={PALETTE.hairDark} ring={accent} ringWidth={1.6} />
        <text x={-68} y={5} fill={PALETTE.white} fontSize={11.5} fontWeight={800}>
          Alex
        </text>
        <text x={-68} y={17} fill={PALETTE.muted} fontSize={8} fontWeight={600}>
          1,240 connections · 2h ago
        </text>
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={84 + i * 5} cy={8} r={1.6} fill={PALETTE.white} opacity={0.7} />
        ))}
        <g transform="translate(-104, 28)">
          <clipPath id="vec-feed-photo-a">
            <rect x={0} y={0} width={208} height={132} rx={10} />
          </clipPath>
          <g clipPath="url(#vec-feed-photo-a)">
            <MiniBeachPhoto w={208} h={132} frame={frame} />
          </g>
        </g>
        <VectorHeartIcon x={-92} y={180} s={0.85 + 0.08 * Math.max(0, Math.sin(frame * 0.12))} />
        <VectorCommentIcon x={-64} y={180} s={0.8} />
        <VectorShareIcon x={-38} y={180} s={0.8} />
        <VectorBookmarkIcon x={92} y={180} s={0.8} />
        <text x={-104} y={204} fill={PALETTE.white} fontSize={10} fontWeight={800}>
          Liked by 1,240 people
        </text>
        <text x={-104} y={218} fill={PALETTE.white} fontSize={9} fontWeight={600} opacity={0.75}>
          Shipping v2.0 with the team!
        </text>

        <g transform="translate(0, 236)">
          <VectorAvatar x={-88} y={8} r={12} shirt={PALETTE.gold} hair={PALETTE.hairAuburn} hairStyle="long" ring={PALETTE.gold} ringWidth={1.6} />
          <text x={-68} y={5} fill={PALETTE.white} fontSize={11.5} fontWeight={800}>
            Maya
          </text>
          <text x={-68} y={17} fill={PALETTE.muted} fontSize={8} fontWeight={600}>
            480 connections · 5h ago
          </text>
          <g transform="translate(-104, 28)">
            <clipPath id="vec-feed-photo-b">
              <rect x={0} y={0} width={208} height={132} rx={10} />
            </clipPath>
            <g clipPath="url(#vec-feed-photo-b)">
              <MiniCityPhoto w={208} h={132} />
            </g>
          </g>
          <VectorHeartIcon x={-92} y={180} s={0.85} />
          <VectorCommentIcon x={-64} y={180} s={0.8} />
          <text x={-104} y={204} fill={PALETTE.white} fontSize={10} fontWeight={800}>
            Liked by 480 people
          </text>
        </g>
      </g>
    </g>
  );
};

/* =====================================================================
 * KARTA PROFILU — awatar, imię, licznik, mini-stos znajomych
 * ===================================================================== */
export const VectorProfileCard: React.FC<{
  x: number;
  y: number;
  count: string;
  name?: string;
  label?: string;
  accent?: string;
  avatarShirt?: string;
  avatarHair?: string;
  avatarHairStyle?: AvatarHair;
  avatarSkin?: string;
  scale?: number;
  rotate?: number;
  opacity?: number;
  highlight?: boolean;
  friends?: number;
}> = ({
  x,
  y,
  count,
  name = "Profil",
  label = "ZNAJOMYCH",
  accent = PALETTE.coral,
  avatarShirt = PALETTE.coral,
  avatarHair = PALETTE.hairDark,
  avatarHairStyle = "short",
  avatarSkin = PALETTE.skin,
  scale = 1,
  rotate = 0,
  opacity = 1,
  highlight = false,
  friends = 3,
}) => (
  <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`} opacity={opacity}>
    <rect x={-140} y={-46} width={280} height={104} rx={26} fill={accent} opacity={highlight ? 0.3 : 0.14} filter="url(#vec-soft-blur)" />
    <rect x={-138} y={-52} width={276} height={104} rx={26} fill="url(#vec-glass-card)" />
    <rect x={-134} y={-48} width={268} height={36} rx={20} fill="#FFFFFF" opacity={0.045} />
    <rect x={-137} y={-51} width={274} height={102} rx={25} fill="none" stroke={accent} strokeWidth={highlight ? 3.5 : 2.2} opacity={highlight ? 0.95 : 0.65} />
    <VectorAvatar x={-94} y={0} r={30} shirt={avatarShirt} hair={avatarHair} hairStyle={avatarHairStyle} skin={avatarSkin} ring={accent} ringWidth={2.6} />
    <text x={-52} y={-17} fill={PALETTE.white} opacity={0.82} fontFamily={vectorHeadingFont.fontFamily} fontSize={15} fontWeight={700}>
      {name}
    </text>
    <text x={-53} y={17} fill={PALETTE.white} fontFamily={vectorHeadingFont.fontFamily} fontSize={33} fontWeight={800}>
      {count}
    </text>
    <text x={-52} y={36} fill={accent} fontFamily={vectorUiFont.fontFamily} fontSize={10.5} fontWeight={700} letterSpacing={1.4}>
      {label}
    </text>
    {Array.from({ length: friends }).map((_, i) => {
      const cols = [PALETTE.teal, PALETTE.gold, PALETTE.mint, PALETTE.coralLight];
      const hairs = [PALETTE.hairBrown, PALETTE.hairDark, PALETTE.hairBlonde, PALETTE.hairAuburn];
      const styles: AvatarHair[] = ["long", "short", "bun", "curly"];
      return (
        <VectorAvatar key={i} x={116 - (friends - 1 - i) * 15} y={26} r={10} shirt={cols[i % 4]} hair={hairs[i % 4]} hairStyle={styles[i % 4]} ring={PALETTE.navy} ringWidth={1.4} />
      );
    })}
    <circle cx={116} cy={-30} r={9} fill={accent} opacity={0.25} />
    <circle cx={116} cy={-30} r={4.5} fill={accent} />
  </g>
);

/* =====================================================================
 * WIRUS H1N1 — warstwowa cząsteczka (hemaglutynina + neuraminidaza, RNA)
 * ===================================================================== */
export const VectorVirusParticle: React.FC<{
  x: number;
  y: number;
  r?: number;
  frame: number;
  phase?: number;
  color?: string;
  shade?: string;
  opacity?: number;
}> = ({ x, y, r = 26, frame, phase = 0, color = PALETTE.coral, shade = PALETTE.coralDeep, opacity = 1 }) => {
  const rot = frame * 0.5 + phase * 40;
  const spikes = 16;
  const wob = 1 + 0.03 * Math.sin(frame * 0.12 + phase);
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rot}) scale(${wob})`} opacity={opacity}>
      <circle cx={0} cy={0} r={r * 2.1} fill={color} opacity={0.12} />
      <circle cx={0} cy={0} r={r * 1.55} fill={color} opacity={0.1} />
      {Array.from({ length: spikes }).map((_, i) => {
        const ang = (i * Math.PI * 2) / spikes;
        const c = Math.cos(ang);
        const s = Math.sin(ang);
        const len = i % 2 ? 1.36 : 1.3;
        return (
          <g key={i}>
            <line x1={c * r * 0.9} y1={s * r * 0.9} x2={c * r * len} y2={s * r * len} stroke={PALETTE.coralLight} strokeWidth={r * 0.1} strokeLinecap="round" />
            {i % 2 ? (
              <ellipse cx={c * r * len} cy={s * r * len} rx={r * 0.13} ry={r * 0.17} fill={PALETTE.goldSoft} transform={`rotate(${(ang * 180) / Math.PI} ${c * r * len} ${s * r * len})`} />
            ) : (
              <rect x={c * r * len - r * 0.11} y={s * r * len - r * 0.11} width={r * 0.22} height={r * 0.22} rx={r * 0.06} fill={PALETTE.mint} />
            )}
          </g>
        );
      })}
      <circle cx={0} cy={0} r={r} fill={color} />
      <path d={`M ${r * 0.2} ${-r * 0.98} A ${r} ${r} 0 0 1 ${-r * 0.2} ${r * 0.98} A ${r * 0.8} ${r * 0.95} 0 0 0 ${r * 0.2} ${-r * 0.98} Z`} fill={shade} opacity={0.55} />
      <circle cx={0} cy={0} r={r * 0.62} fill={lighten(color, 0.2)} opacity={0.35} />
      {[0, 1, 2, 3].map((i) => {
        const a = i * 1.6 + phase;
        return (
          <path
            key={i}
            d={`M ${Math.cos(a) * r * 0.42} ${Math.sin(a) * r * 0.42} q ${r * 0.14} ${-r * 0.18} ${r * 0.28} 0 t ${r * 0.28} 0`}
            stroke={shade}
            strokeWidth={r * 0.07}
            strokeLinecap="round"
            fill="none"
            opacity={0.75}
            transform={`rotate(${i * 50} 0 0)`}
          />
        );
      })}
      <ellipse cx={-r * 0.38} cy={-r * 0.42} rx={r * 0.24} ry={r * 0.14} fill="#FFFFFF" opacity={0.45} transform={`rotate(-35 ${-r * 0.38} ${-r * 0.42})`} />
    </g>
  );
};

/* =====================================================================
 * ROŚLINNOŚĆ I REKWIZYTY ŚRODOWISKOWE
 * ===================================================================== */

/** Jesienne drzewo — wielowarstwowa korona z organicznych plam (nie „kulka”!). */
export const VectorAutumnTree: React.FC<{
  x: number;
  y: number;
  s?: number;
  color?: string;
  frame?: number;
  phase?: number;
  seed?: number;
  shadow?: boolean;
}> = ({ x, y, s = 40, color = PALETTE.autumnLeaf1, frame = 0, phase = 0, seed = 1, shadow = true }) => {
  const dark = mix(color, "#8A2E1C", 0.42);
  const light = lighten(color, 0.34);
  const deep = mix(color, "#3A1A12", 0.5);
  const sway = Math.sin(frame * 0.035 + phase) * 2.2;
  const th = s * 1.0;
  return (
    <g transform={`translate(${x}, ${y})`}>
      {shadow && <ellipse cx={s * 0.35} cy={2} rx={s * 1.0} ry={s * 0.38} fill="rgba(5,12,26,0.38)" />}
      <path
        d={`M ${-s * 0.1} 0 C ${-s * 0.08} ${-th * 0.5}, ${-s * 0.1} ${-th * 0.8}, ${-s * 0.3} ${-th * 1.15} L ${-s * 0.2} ${-th * 1.22} C ${-s * 0.04} ${-th * 0.92}, ${s * 0.02} ${-th * 0.92}, ${s * 0.2} ${-th * 1.22} L ${s * 0.28} ${-th * 1.12} C ${s * 0.1} ${-th * 0.8}, ${s * 0.08} ${-th * 0.5}, ${s * 0.1} 0 Z`}
        fill="#4A2A1C"
      />
      <path d={`M ${s * 0.02} 0 C ${s * 0.03} ${-th * 0.5}, ${s * 0.04} ${-th * 0.8}, ${s * 0.2} ${-th * 1.18} L ${s * 0.28} ${-th * 1.12} C ${s * 0.1} ${-th * 0.8}, ${s * 0.08} ${-th * 0.5}, ${s * 0.1} 0 Z`} fill="#2C1912" opacity={0.7} />
      <g transform={`translate(0, ${-th * 1.38}) rotate(${sway})`}>
        <path d={blobPath(s * 0.14, s * 0.14, s * 1.0, s * 0.84, seed, 8, 0.14)} fill={deep} />
        <path d={blobPath(-s * 0.04, -s * 0.02, s * 0.93, s * 0.8, seed + 5, 8, 0.15)} fill={color} />
        <path d={blobPath(s * 0.36, s * 0.24, s * 0.42, s * 0.32, seed + 13, 6, 0.2)} fill={dark} opacity={0.75} />
        <path d={blobPath(-s * 0.3, -s * 0.3, s * 0.5, s * 0.4, seed + 9, 6, 0.18)} fill={light} opacity={0.92} />
        {Array.from({ length: 7 }).map((_, i) => (
          <ellipse
            key={i}
            cx={(seeded(seed + i * 2.3) - 0.5) * s * 1.3}
            cy={(seeded(seed + i * 4.1) - 0.5) * s * 1.0}
            rx={s * 0.08}
            ry={s * 0.05}
            fill={i % 2 ? light : dark}
            transform={`rotate(${seeded(seed + i) * 180})`}
            opacity={0.9}
          />
        ))}
      </g>
    </g>
  );
};

/** Palma — zakrzywiony pień z pierścieniami + pierzaste liście. `silhouette` = płaski kolor do dalekich planów. */
export const VectorPalmTree: React.FC<{
  x: number;
  y: number;
  h?: number;
  lean?: number;
  frame?: number;
  phase?: number;
  trunk?: string;
  leaf?: string;
  silhouette?: string;
  fronds?: number;
}> = ({ x, y, h = 200, lean = 0.25, frame = 0, phase = 0, trunk = "#7A5236", leaf = "#1B8A6B", silhouette, fronds = 7 }) => {
  const T = { x: lean * h, y: -h };
  const C = { x: lean * h * 0.1 - h * 0.06, y: -h * 0.5 };
  const q = (t: number) => ({
    x: (1 - t) * (1 - t) * 0 + 2 * (1 - t) * t * C.x + t * t * T.x,
    y: 2 * (1 - t) * t * C.y + t * t * T.y,
  });
  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const p = q(t);
    const dx = 2 * (1 - t) * C.x + 2 * t * (T.x - C.x);
    const dy = 2 * (1 - t) * C.y + 2 * t * (T.y - C.y);
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const w = lerp(h * 0.055, h * 0.03, t);
    left.push(`${(p.x + nx * w).toFixed(1)},${(p.y + ny * w).toFixed(1)}`);
    right.unshift(`${(p.x - nx * w).toFixed(1)},${(p.y - ny * w).toFixed(1)}`);
  }
  const trunkCol = silhouette ?? trunk;
  const leafCol = silhouette ?? leaf;
  const leafShade = silhouette ?? darken(leaf, 0.35);
  const sway = Math.sin(frame * 0.04 + phase) * 0.06;
  const frondPath = (ang: number, L: number, droop: number, width: number) => {
    const dir = { x: Math.cos(ang), y: Math.sin(ang) };
    const P1 = { x: T.x + dir.x * L * 0.5, y: T.y + dir.y * L * 0.5 - L * 0.3 };
    const P2 = { x: T.x + dir.x * L, y: T.y + dir.y * L + droop };
    const bz = (t: number) => ({
      x: (1 - t) * (1 - t) * T.x + 2 * (1 - t) * t * P1.x + t * t * P2.x,
      y: (1 - t) * (1 - t) * T.y + 2 * (1 - t) * t * P1.y + t * t * P2.y,
    });
    const N = 9;
    const sideA: string[] = [];
    const sideB: string[] = [];
    for (let i = 1; i <= N; i++) {
      const t = i / N;
      const p = bz(t);
      const pn = bz(Math.max(0, t - 0.5 / N));
      const tx = p.x - bz(Math.max(0, t - 0.05)).x;
      const ty = p.y - bz(Math.max(0, t - 0.05)).y;
      const tl = Math.hypot(tx, ty) || 1;
      const ux = tx / tl;
      const uy = ty / tl;
      const nx = -uy;
      const ny = ux;
      const w = width * Math.sin(Math.PI * Math.min(1, t * 1.1)) * (1 - t * 0.3);
      sideA.push(`${(pn.x + nx * w * 0.2).toFixed(1)},${(pn.y + ny * w * 0.2).toFixed(1)}`);
      sideA.push(`${(p.x + nx * w + ux * w * 0.5).toFixed(1)},${(p.y + ny * w + uy * w * 0.5).toFixed(1)}`);
      sideB.unshift(`${(p.x - nx * w + ux * w * 0.5).toFixed(1)},${(p.y - ny * w + uy * w * 0.5).toFixed(1)}`);
      sideB.unshift(`${(pn.x - nx * w * 0.2).toFixed(1)},${(pn.y - ny * w * 0.2).toFixed(1)}`);
    }
    return `M ${T.x},${T.y} L ${sideA.join(" L ")} L ${P2.x.toFixed(1)},${P2.y.toFixed(1)} L ${sideB.join(" L ")} Z`;
  };
  const angles = Array.from({ length: fronds }).map((_, i) => -Math.PI + (i / (fronds - 1)) * Math.PI + (i % 2 ? 0.12 : -0.08));
  return (
    <g transform={`translate(${x}, ${y})`}>
      <polygon points={`${left.join(" ")} ${right.join(" ")}`} fill={trunkCol} />
      {!silhouette &&
        Array.from({ length: 9 }).map((_, i) => {
          const p = q((i + 0.6) / 10);
          return <path key={i} d={`M ${p.x - h * 0.045} ${p.y} q ${h * 0.045} ${h * 0.02} ${h * 0.09} 0`} stroke={darken(trunk, 0.35)} strokeWidth={h * 0.012} fill="none" strokeLinecap="round" />;
        })}
      <g transform={`rotate(${sway * 57.3}, ${T.x}, ${T.y})`}>
        {angles.map((a, i) => (
          <path key={`b${i}`} d={frondPath(a + 0.06, h * 0.5, h * 0.22, h * 0.07)} fill={leafShade} />
        ))}
        {angles.map((a, i) => (
          <path key={`f${i}`} d={frondPath(a, h * (0.46 + seeded(i + 2) * 0.08), h * 0.18, h * 0.065)} fill={leafCol} />
        ))}
        {!silhouette && (
          <>
            <circle cx={T.x - h * 0.03} cy={T.y + h * 0.03} r={h * 0.035} fill="#5A3A22" />
            <circle cx={T.x + h * 0.03} cy={T.y + h * 0.035} r={h * 0.033} fill="#6B4528" />
          </>
        )}
      </g>
    </g>
  );
};

/** Monstera w doniczce (wnętrza mieszkań). Pozycja = środek dna doniczki. */
export const VectorMonstera: React.FC<{ x: number; y: number; s?: number; frame?: number; leaf?: string; pot?: string }> = ({
  x,
  y,
  s = 1,
  frame = 0,
  leaf = "#1F8A6E",
  pot = PALETTE.coralDeep,
}) => {
  const leaves = [
    { a: -62, l: 230, sz: 1.0 },
    { a: -28, l: 300, sz: 1.15 },
    { a: 4, l: 340, sz: 1.2 },
    { a: 34, l: 270, sz: 1.05 },
    { a: 62, l: 200, sz: 0.9 },
  ];
  const LEAF = "M 0 0 C -46 -8, -70 -62, -38 -100 C -22 -118, -4 -108, 0 -96 C 4 -108, 22 -118, 38 -100 C 70 -62, 46 -8, 0 0 Z";
  return (
    <g transform={`translate(${x}, ${y}) scale(${s})`}>
      {leaves.map((lf, i) => {
        const sway = Math.sin(frame * 0.03 + i * 1.3) * 2.5;
        const rad = ((lf.a + sway - 90) * Math.PI) / 180;
        const ex = Math.cos(rad) * lf.l;
        const ey = Math.sin(rad) * lf.l - 90;
        const col = i % 2 ? leaf : darken(leaf, 0.18);
        return (
          <g key={i}>
            <path d={`M 0 -90 Q ${ex * 0.3} ${ey * 0.6} ${ex} ${ey}`} stroke={darken(leaf, 0.3)} strokeWidth={7} fill="none" strokeLinecap="round" />
            <g transform={`translate(${ex}, ${ey}) rotate(${lf.a + sway}) scale(${lf.sz})`}>
              <path d={LEAF} fill={col} />
              <path d="M 0 -4 C -6 -40, -4 -70, 0 -96" stroke={lighten(leaf, 0.3)} strokeWidth={3} fill="none" opacity={0.7} />
              {[-1, 1].map((sd) =>
                [0, 1, 2].map((j) => (
                  <path
                    key={`${sd}-${j}`}
                    d={`M ${sd * 2} ${-22 - j * 24} L ${sd * (40 - j * 4)} ${-30 - j * 26}`}
                    stroke={PALETTE.navyMid}
                    strokeWidth={5}
                    strokeLinecap="round"
                    opacity={0.85}
                  />
                ))
              )}
              <path d="M 0 0 C 30 -10, 52 -50, 36 -94" stroke={PALETTE.teal} strokeWidth={2.5} fill="none" opacity={0.35} />
            </g>
          </g>
        );
      })}
      <path d="M -70 -96 L 70 -96 L 56 0 C 54 8, -54 8, -56 0 Z" fill={pot} />
      <path d="M 20 -96 L 70 -96 L 56 0 C 50 6, 30 7, 24 7 Z" fill={darken(pot, 0.3)} opacity={0.7} />
      <rect x={-78} y={-112} width={156} height={22} rx={8} fill={lighten(pot, 0.12)} />
    </g>
  );
};

/** Latarnia z ciepłą poświatą. (x,y) = podstawa słupa. */
export const VectorLampPost: React.FC<{ x: number; y: number; h?: number; frame?: number; phase?: number; color?: string }> = ({
  x,
  y,
  h = 60,
  frame = 0,
  phase = 0,
  color = PALETTE.goldSoft,
}) => {
  const flick = 0.85 + 0.15 * Math.sin(frame * 0.2 + phase);
  return (
    <g transform={`translate(${x}, ${y})`}>
      <ellipse cx={0} cy={0} rx={h * 0.5} ry={h * 0.22} fill={PALETTE.gold} opacity={0.18 * flick} />
      <rect x={-2} y={-h} width={4} height={h} rx={2} fill="#1A2A44" />
      <rect x={-5} y={-4} width={10} height={5} rx={2} fill="#1A2A44" />
      <circle cx={0} cy={-h - 4} r={h * 0.42} fill={PALETTE.gold} opacity={0.16 * flick} />
      <path d={`M -6 ${-h + 2} L 6 ${-h + 2} L 4 ${-h - 10} L -4 ${-h - 10} Z`} fill={color} opacity={0.95} />
      <rect x={-7} y={-h - 13} width={14} height={4} rx={2} fill="#1A2A44" />
    </g>
  );
};

/** Mała postać izometryczna (spacer po kampusie). (x,y) = punkt stóp w ekranie. */
export const VectorIsoPerson: React.FC<{
  x: number;
  y: number;
  frame: number;
  phase?: number;
  coat?: string;
  hair?: string;
  skin?: string;
  dir?: 1 | -1;
  walking?: boolean;
  aura?: number;
  scale?: number;
  bag?: string;
}> = ({ x, y, frame, phase = 0, coat = PALETTE.teal, hair = PALETTE.hairDark, skin = PALETTE.skin, dir = 1, walking = true, aura = 0, scale = 1, bag = PALETTE.goldDeep }) => {
  const step = walking ? Math.sin(frame * 0.32 + phase) : 0;
  const bob = walking ? Math.abs(Math.cos(frame * 0.32 + phase)) * 1.2 : 0;
  return (
    <g transform={`translate(${x}, ${y}) scale(${dir * scale}, ${scale})`}>
      {aura > 0.01 && (
        <>
          <ellipse cx={0} cy={0} rx={16 + aura * 6} ry={8 + aura * 3} fill={PALETTE.coral} opacity={0.25 * aura} />
          <circle cx={0} cy={-20} r={20} fill={PALETTE.coral} opacity={0.14 * aura} />
        </>
      )}
      <ellipse cx={2} cy={0} rx={9} ry={3.6} fill="rgba(5,12,26,0.45)" />
      <rect x={-4 + step * 2} y={-12} width={3.6} height={12} rx={1.8} fill={PALETTE.ink} />
      <rect x={1 - step * 2} y={-12} width={3.6} height={12} rx={1.8} fill="#1B2A45" />
      <g transform={`translate(0, ${-bob})`}>
        <rect x={-9} y={-24} width={7} height={11} rx={3} fill={bag} />
        <path d="M -6 -12 C -7 -22, -5 -28, 0 -28 C 5 -28, 7 -22, 6 -12 Z" fill={coat} />
        <path d="M 1 -28 C 5 -27, 7 -22, 6 -12 L 2 -12 Z" fill={darken(coat, 0.3)} opacity={0.7} />
        <circle cx={0.5} cy={-33} r={5} fill={skin} />
        <path d="M -4.5 -33 C -5 -38, -1 -39.5, 1 -39.5 C 4 -39.5, 6 -37, 5.5 -34 C 3 -36, -1 -36, -4.5 -33 Z" fill={hair} />
      </g>
    </g>
  );
};

/* =====================================================================
 * HUD — wektorowe etykiety (zawsze poza kamerą)
 * ===================================================================== */
export const VectorStatBadge: React.FC<{
  label: string;
  accent?: string;
  textColor?: string;
  bg?: string;
  fontSize?: number;
  style?: React.CSSProperties;
}> = ({ label, accent = PALETTE.teal, textColor = PALETTE.white, bg = "rgba(10, 25, 47, 0.88)", fontSize = 20, style }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 12,
      padding: "10px 24px",
      borderRadius: 999,
      background: bg,
      border: `2.5px solid ${accent}`,
      boxShadow: `0 10px 28px rgba(6, 16, 32, 0.55), 0 0 22px ${accent}33`,
      color: textColor,
      fontFamily: vectorUiFont.fontFamily,
      fontWeight: 700,
      fontSize,
      letterSpacing: 1.6,
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    <span
      style={{
        width: 10,
        height: 10,
        borderRadius: 999,
        backgroundColor: accent,
        boxShadow: `0 0 10px ${accent}`,
        display: "inline-block",
      }}
    />
    {label}
  </div>
);

/** Duży nagłówek HUD (czytelny na TV i telefonie, cień pod kontrast). */
export const VectorHeadline: React.FC<{ children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ children, size = 64, style }) => (
  <div
    style={{
      fontFamily: vectorHeadingFont.fontFamily,
      fontWeight: 800,
      fontSize: size,
      lineHeight: 1.02,
      letterSpacing: -1.2,
      color: PALETTE.white,
      textShadow: "0 6px 26px rgba(4, 10, 22, 0.88), 0 2px 6px rgba(4, 10, 22, 0.6)",
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </div>
);
