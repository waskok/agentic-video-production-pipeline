import React from "react";
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export interface SketchIllustrationProps {
  /** Ścieżka z staticFile(...) albo URL do kolorowego rysunku (Nano Banana / PNG) */
  src: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  startFrame?: number;
  /** 'wipe-down' | 'wipe-right' | 'pop' = organiczne pojawienie się bez dłoni i ołówka */
  reveal?: "wipe-down" | "wipe-right" | "pop";
  durationFrames?: number;
  /** Jeśli rysunek ma białe tło, multiply wtapia go bezszwowo w białą tablicę */
  blendMultiply?: boolean;
  /** Subtelny efekt line boil jak na ręcznie rysowanym obrazku */
  boil?: boolean;
  /** Delikatny obrót w stopniach dla naturalnego wyglądu szkicu */
  rotate?: number;
}

/**
 * Wyświetla kolorową ilustrację (np. z Nano Banana) na białej tablicy w stylu Golpo —
 * pojawia się płynnie bez ręki ani ołówka i delikatnie "oddycha" na ekranie.
 */
export const SketchIllustration: React.FC<SketchIllustrationProps> = ({
  src,
  x,
  y,
  width,
  height,
  startFrame = 0,
  reveal = "wipe-down",
  durationFrames = 20,
  blendMultiply = true,
  boil = true,
  rotate = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - startFrame;

  if (local < 0) {
    return null;
  }

  const popSpring = spring({
    frame: local,
    fps,
    config: { damping: 14, stiffness: 160, mass: 0.75 },
  });

  const wipePct = interpolate(local, [0, durationFrames], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  let clipPath: string | undefined;
  let scale = 1;
  let opacity = 1;

  if (reveal === "wipe-down") {
    clipPath = `inset(0% 0% ${100 - wipePct}% 0%)`;
    scale = interpolate(popSpring, [0, 1], [0.96, 1]);
  } else if (reveal === "wipe-right") {
    clipPath = `inset(0% ${100 - wipePct}% 0% 0%)`;
    scale = interpolate(popSpring, [0, 1], [0.96, 1]);
  } else {
    scale = interpolate(popSpring, [0, 1], [0.65, 1]);
    opacity = interpolate(popSpring, [0, 0.35], [0, 1], { extrapolateRight: "clamp" });
  }

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        height,
        transform: `scale(${scale}) rotate(${rotate}deg)`,
        transformOrigin: "center center",
        clipPath,
        opacity,
        mixBlendMode: blendMultiply ? "multiply" : "normal",
        filter: boil ? "url(#studio-line-boil)" : undefined,
      }}
    >
      <Img
        src={src}
        style={{
          width: "100%",
          height: height ? "100%" : "auto",
          objectFit: "contain",
          display: "block",
        }}
      />
    </div>
  );
};
