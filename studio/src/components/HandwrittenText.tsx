import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadCaveat } from "@remotion/google-fonts/Caveat";
import { loadFont as loadPatrickHand } from "@remotion/google-fonts/PatrickHand";
import { BRAND } from "../theme";

const caveat = loadCaveat("normal", {
  weights: ["600", "700"],
  subsets: ["latin", "latin-ext"],
});

const patrickHand = loadPatrickHand("normal", {
  weights: ["400"],
  subsets: ["latin", "latin-ext"],
});

export type FontKind = "heading" | "body";

export interface HandwrittenTextProps {
  children: React.ReactNode;
  font?: FontKind;
  size?: number;
  color?: string;
  startFrame?: number;
  /** 'reveal' = smooth left-to-right clip reveal; 'pop' = spring entrance */
  mode?: "reveal" | "pop";
  durationFrames?: number;
  align?: "left" | "center" | "right";
  style?: React.CSSProperties;
}

export const HandwrittenText: React.FC<HandwrittenTextProps> = ({
  children,
  font = "heading",
  size = 76,
  color = BRAND.ink,
  startFrame = 0,
  mode = "reveal",
  durationFrames = 18,
  align = "left",
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - startFrame;

  const fontFamily = font === "heading" ? caveat.fontFamily : patrickHand.fontFamily;
  const fontWeight = font === "heading" ? 700 : 400;

  if (local < 0) {
    return null;
  }

  let animStyle: React.CSSProperties = {};
  if (mode === "reveal") {
    const p = interpolate(local, [0, durationFrames], [0, 100], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const yOffset = interpolate(local, [0, Math.min(12, durationFrames)], [10, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    animStyle = {
      clipPath: `inset(-15% ${100 - p}% -15% -5%)`,
      transform: `translateY(${yOffset}px)`,
    };
  } else {
    const s = spring({
      frame: local,
      fps,
      config: { damping: 14, stiffness: 180, mass: 0.7 },
    });
    animStyle = {
      transform: `scale(${interpolate(s, [0, 1], [0.75, 1])})`,
      opacity: interpolate(s, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }),
    };
  }

  return (
    <div
      style={{
        fontFamily,
        fontWeight,
        fontSize: size,
        lineHeight: 1.15,
        color,
        textAlign: align,
        ...animStyle,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
