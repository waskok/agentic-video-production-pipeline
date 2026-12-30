import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  PALETTE,
  VectorBokeh,
  VectorDefs,
  VectorFiberArcs,
  VectorGlowParticles,
  VectorHeadline,
  VectorSkylineLayer,
  VectorStage,
  VectorStatBadge,
  VectorStreetTraffic,
  camEase,
  clampInterp,
  vectorUiFont,
} from "../themes/vectorTheme";

/**
 * Starter 16:9 Landscape Demo Composition (5s @ 30fps = 150 frames)
 * Demonstrates the reusable deterministic flat-vector design system (`vectorTheme.tsx`):
 *   - 3 motion layers: Primary (network & isometric nodes) + Secondary (camera ease, card pop) + Ambient (skyline, traffic, bokeh)
 *   - Zero Math.random() — 100% deterministic f(frame) -> SVG
 *   - Caption safe zone reserved at y >= 940
 */
export const PIPELINE_DEMO_FRAMES = 150;

const DEMO_ARCS = [
  { x1: 220, y1: 770, x2: 640, y2: 620, lift: 185, color: PALETTE.teal, width: 3.8, phase: 0.0 },
  { x1: 640, y1: 620, x2: 1060, y2: 540, lift: 210, color: PALETTE.gold, width: 4.2, phase: 0.25 },
  { x1: 1060, y1: 540, x2: 1520, y2: 640, lift: 195, color: PALETTE.coral, width: 4.4, phase: 0.5 },
  { x1: 420, y1: 810, x2: 1060, y2: 540, lift: 290, color: PALETTE.mint, width: 3.2, phase: 0.15 },
  { x1: 1060, y1: 540, x2: 1700, y2: 760, lift: 240, color: PALETTE.teal, width: 3.4, phase: 0.65 },
];

export const PipelineDemo16x9: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const camZoom = clampInterp(frame, [0, 150], [0.98, 1.04], camEase);
  const arcProgress = clampInterp(frame, [10, 95], [0, 1], camEase);
  const badgePop = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 16, stiffness: 160 } });
  const cardPop = spring({ frame: Math.max(0, frame - 24), fps, config: { damping: 15, stiffness: 140 } });

  return (
    <VectorStage
      bgTop={PALETTE.navyDeep}
      bgBottom={PALETTE.depth}
      zoom={camZoom}
      glowLeftColor="rgba(34, 211, 238, 0.16)"
      glowRightColor="rgba(255, 92, 119, 0.15)"
      overlay={
        <div style={{ position: "absolute", left: 96, top: 72, maxWidth: 1100 }}>
          <div style={{ transform: `scale(${badgePop})`, transformOrigin: "left center", display: "inline-block" }}>
            <VectorStatBadge label="AGENTIC VIDEO PRODUCTION PIPELINE · 30 FPS" accent={PALETTE.teal} />
          </div>
          <div style={{ marginTop: 22, opacity: clampInterp(frame, [10, 26], [0, 1]) }}>
            <VectorHeadline size={68}>
              Video as <span style={{ color: PALETTE.gold }}>Deterministic</span> Code
            </VectorHeadline>
            <div
              style={{
                marginTop: 14,
                fontFamily: vectorUiFont.fontFamily,
                fontSize: 28,
                fontWeight: 500,
                color: PALETTE.mint,
              }}
            >
              Multi-agent orchestration · React &amp; SVG · Automated Visual QA
            </div>
          </div>
        </div>
      }
    >
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <VectorDefs />
        <VectorBokeh frame={frame} count={14} seed={42} />
        <VectorGlowParticles frame={frame} count={26} seed={7} />

        {/* Subtle glowing moon */}
        <circle cx={1520} cy={210} r={96} fill={PALETTE.gold} opacity={0.1} filter="url(#vec-soft-blur)" />
        <circle cx={1520} cy={210} r={46} fill={PALETTE.goldSoft} />

        {/* Parallax city skyline & fiber-optic network */}
        <VectorSkylineLayer frame={frame} baseY={970} parallaxOffset={camZoom * 20} />
        <VectorFiberArcs arcs={DEMO_ARCS} progress={arcProgress} frame={frame} />
        <VectorStreetTraffic frame={frame} y={995} />

        {/* Pulsing network hub nodes */}
        {[
          { cx: 640, cy: 620, r: 10, color: PALETTE.gold },
          { cx: 1060, cy: 540, r: 14, color: PALETTE.coral },
          { cx: 1520, cy: 640, r: 10, color: PALETTE.teal },
        ].map((n, i) => (
          <g key={i} opacity={cardPop}>
            <circle cx={n.cx} cy={n.cy} r={n.r * 2.5} fill={n.color} opacity={0.22 + 0.08 * Math.sin(frame * 0.1 + i)} />
            <circle cx={n.cx} cy={n.cy} r={n.r} fill={n.color} />
            <circle cx={n.cx} cy={n.cy} r={n.r * 0.42} fill={PALETTE.white} />
          </g>
        ))}
      </svg>
    </VectorStage>
  );
};

/**
 * Starter Native 9:16 Vertical Composition (1080x1920, 5s @ 30fps = 150 frames)
 * Dedicated mobile framing — never center-cropped from 16:9.
 * Caption safe zone reserved at y = 1480..1660 above mobile Shorts UI.
 */
export const PipelineDemo9x16: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const arcProgress = clampInterp(frame, [8, 90], [0, 1], camEase);
  const badgePop = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 16, stiffness: 160 } });
  const nodePop = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 15, stiffness: 140 } });

  const verticalArcs = [
    { x1: 110, y1: 1240, x2: 540, y2: 920, lift: 210, color: PALETTE.teal, width: 4, phase: 0.0 },
    { x1: 540, y1: 920, x2: 960, y2: 1210, lift: 210, color: PALETTE.coral, width: 4.2, phase: 0.35 },
    { x1: 210, y1: 1320, x2: 860, y2: 1290, lift: 250, color: PALETTE.gold, width: 3.6, phase: 0.65 },
  ];

  return (
    <VectorStage
      bgTop={PALETTE.navyDeep}
      bgBottom={PALETTE.depth}
      glowLeftColor="rgba(34, 211, 238, 0.16)"
      glowRightColor="rgba(255, 92, 119, 0.18)"
      overlay={
        <div style={{ position: "absolute", left: 72, right: 72, top: 180, textAlign: "center" }}>
          <div style={{ transform: `scale(${badgePop})`, display: "inline-block" }}>
            <VectorStatBadge label="NATIVE 9:16 SHORTS · ZERO CROPPING" accent={PALETTE.coral} />
          </div>
          <div style={{ marginTop: 28, opacity: clampInterp(frame, [10, 26], [0, 1]) }}>
            <VectorHeadline size={72} style={{ textAlign: "center" }}>
              AI-Orchestrated <span style={{ color: PALETTE.gold }}>Motion</span>
            </VectorHeadline>
            <div
              style={{
                marginTop: 18,
                fontFamily: vectorUiFont.fontFamily,
                fontSize: 30,
                fontWeight: 500,
                color: PALETTE.mint,
              }}
            >
              Built in TypeScript, React &amp; Remotion
            </div>
          </div>
        </div>
      }
    >
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <VectorDefs />
        <VectorBokeh frame={frame} count={12} seed={11} width={1080} height={1920} />
        <VectorGlowParticles frame={frame} count={24} seed={23} width={1080} height={1920} />
        <circle cx={840} cy={560} r={88} fill={PALETTE.gold} opacity={0.12} filter="url(#vec-soft-blur)" />
        <circle cx={840} cy={560} r={42} fill={PALETTE.goldSoft} />
        <VectorSkylineLayer frame={frame} baseY={1440} />
        <VectorFiberArcs arcs={verticalArcs} progress={arcProgress} frame={frame} />
        <g opacity={nodePop}>
          <circle cx={540} cy={920} r={34} fill={PALETTE.coral} opacity={0.25 + 0.08 * Math.sin(frame * 0.12)} />
          <circle cx={540} cy={920} r={14} fill={PALETTE.coral} />
          <circle cx={540} cy={920} r={6} fill={PALETTE.white} />
        </g>
        <VectorStreetTraffic frame={frame} y={1760} x0={-80} x1={1160} />
      </svg>
    </VectorStage>
  );
};
