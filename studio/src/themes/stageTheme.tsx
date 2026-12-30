import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { loadFont as loadSpaceGrotesk } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadRubik } from "@remotion/google-fonts/Rubik";

export const stageHeadingFont = loadRubik("normal", {
  weights: ["600", "700", "800"],
  subsets: ["latin", "latin-ext"],
});

export const stageUiFont = loadSpaceGrotesk("normal", {
  weights: ["500", "700"],
  subsets: ["latin", "latin-ext"],
});

/**
 * Dark high-contrast studio palette for explainer scenes
 * (deep plum-indigo + coral pink + electric yellow + clean editorial contrast)
 */
export const STAGE = {
  bgDeep: "#120B24",
  bgMid: "#1E1138",
  bgLight: "#2C1750",
  outline: "#0E061A",
  accentPink: "#F38BA0",
  accentPinkLight: "#FFB6C6",
  accentPinkShadow: "#C85A76",
  accentBurgundy: "#7A2340",
  yellow: "#FFD600",
  yellowDeep: "#F59E0B",
  teal: "#22D3EE",
  tealDeep: "#0E7490",
  coral: "#FB7185",
  coralDeep: "#BE123C",
  chalk: "#F8F5FF",
  muted: "#B8A9D4",
} as const;

export interface StageCanvasProps {
  children: React.ReactNode;
  cameraX?: number;
  cameraY?: number;
  zoom?: number;
  rotate?: number;
  /** Optional radial ambient glow color */
  glowColor?: string;
  /** Optional dim overlay strength for dramatic beats (0..1) */
  dimOverlay?: number;
}

const PARTICLES = [
  { x: 140, y: 180, r: 4, speed: 0.45, color: STAGE.yellow, phase: 0 },
  { x: 380, y: 840, r: 6, speed: 0.35, color: STAGE.accentPink, phase: 1.2 },
  { x: 640, y: 240, r: 3.5, speed: 0.55, color: STAGE.teal, phase: 2.4 },
  { x: 920, y: 920, r: 5, speed: 0.4, color: STAGE.yellow, phase: 3.1 },
  { x: 1240, y: 170, r: 5.5, speed: 0.5, color: STAGE.accentPink, phase: 0.7 },
  { x: 1520, y: 780, r: 4, speed: 0.42, color: STAGE.teal, phase: 4.0 },
  { x: 1760, y: 290, r: 6, speed: 0.38, color: STAGE.yellow, phase: 1.9 },
  { x: 1680, y: 940, r: 3.5, speed: 0.48, color: STAGE.accentPink, phase: 5.1 },
  { x: 250, y: 520, r: 3, speed: 0.52, color: STAGE.chalk, phase: 2.8 },
  { x: 1410, y: 490, r: 4.5, speed: 0.36, color: STAGE.chalk, phase: 0.4 },
];

/**
 * Reusable dark motion stage with 3 animation layers:
 * - Ambient layer (pulsing radial glow, subtle backdrop pattern, drifting particles)
 * - Camera layer (smooth pan / zoom / rotate transforms)
 */
export const StageCanvas: React.FC<StageCanvasProps> = ({
  children,
  cameraX = 0,
  cameraY = 0,
  zoom = 1,
  rotate = 0,
  glowColor = "rgba(243, 139, 160, 0.16)",
  dimOverlay = 0,
}) => {
  const frame = useCurrentFrame();
  const driftX = Math.sin(frame * 0.012) * 18;
  const driftY = Math.cos(frame * 0.01) * 14;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 45%, ${STAGE.bgLight} 0%, ${STAGE.bgMid} 48%, ${STAGE.bgDeep} 100%)`,
        overflow: "hidden",
      }}
    >
      {/* Ambient layer 1: subtle thematic radial glow */}
      <div
        style={{
          position: "absolute",
          inset: -120,
          background: `radial-gradient(circle at 50% 50%, ${glowColor} 0%, transparent 62%)`,
          transform: `translate3d(${driftX}px, ${driftY}px, 0)`,
        }}
      />

      {/* Ambient layer 2: subtle geometric backdrop pattern */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.08,
          transform: `translate3d(${driftX * 0.6}px, ${driftY * 0.6}px, 0)`,
        }}
      >
        <g fill="none" stroke={STAGE.accentPink} strokeWidth={5} strokeLinecap="round">
          <path d="M -40 160 C 160 80, 260 280, 440 190 C 600 110, 560 320, 780 260" />
          <path d="M 1180 120 C 1360 40, 1460 240, 1660 150 C 1800 90, 1840 240, 1960 210" />
          <path d="M -30 880 C 190 790, 320 980, 520 890 C 680 810, 740 990, 940 920" />
          <path d="M 1120 900 C 1280 810, 1440 990, 1620 880 C 1760 800, 1840 940, 1980 870" />
          <path d="M 120 420 C 60 540, 220 620, 140 740" />
          <path d="M 1790 380 C 1880 510, 1710 620, 1820 750" />
        </g>
      </svg>

      {/* Ambient layer 3: drifting ambient particles */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        {PARTICLES.map((p, idx) => {
          const y = (p.y - frame * p.speed + 1140) % 1140 - 30;
          const x = p.x + Math.sin(frame * 0.03 + p.phase) * 14;
          const opacity = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(frame * 0.06 + p.phase));
          return <circle key={idx} cx={x} cy={y} r={p.r} fill={p.color} opacity={opacity} />;
        })}
      </svg>

      {/* Primary camera-transformed stage layer */}
      <AbsoluteFill
        style={{
          transformOrigin: "center center",
          transform: `scale(${zoom}) rotate(${rotate}deg) translate3d(${-cameraX}px, ${-cameraY}px, 0)`,
        }}
      >
        {children}
      </AbsoluteFill>

      {/* Subtle cinematic edge vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(circle at 50% 50%, transparent 56%, rgba(8, 3, 18, 0.58) 100%)",
        }}
      />

      {dimOverlay > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            backgroundColor: `rgba(8, 3, 18, ${dimOverlay})`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
