import React, { useMemo } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { evolvePath } from "@remotion/paths";
import rough from "roughjs";
import type { Drawable, Options } from "roughjs/bin/core";
import { BRAND } from "../theme";

const generator = rough.generator();

interface RenderedRoughProps {
  drawable: Drawable;
  progress: number;
}

const RenderedRough: React.FC<RenderedRoughProps> = ({ drawable, progress }) => {
  const paths = useMemo(() => generator.toPaths(drawable), [drawable]);
  if (progress <= 0) {
    return null;
  }

  return (
    <>
      {paths.map((p, idx) => {
        // Najpierw rysują się kontury lub wypełnienie w lekkiej kaskadzie
        const sliceStart = (idx / Math.max(1, paths.length)) * 0.35;
        const sliceEnd = Math.min(1, sliceStart + 0.65);
        const localProgress = interpolate(progress, [sliceStart, sliceEnd], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        if (localProgress <= 0) {
          return null;
        }

        // Jeżeli ścieżka ma wypełnienie solid zamiast hachure, płynnie ją odsłaniamy
        if (p.fill && p.fill !== "none" && (!p.stroke || p.stroke === "none")) {
          return (
            <path
              key={idx}
              d={p.d}
              fill={p.fill}
              opacity={localProgress}
            />
          );
        }

        const evolved = evolvePath(localProgress, p.d);
        return (
          <path
            key={idx}
            d={p.d}
            fill="none"
            stroke={p.stroke || BRAND.ink}
            strokeWidth={p.strokeWidth || 3}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={evolved.strokeDasharray}
            strokeDashoffset={evolved.strokeDashoffset}
          />
        );
      })}
    </>
  );
};

function useBoilSeed(baseSeed: number, boilStepFrames: number): number {
  const frame = useCurrentFrame();
  if (boilStepFrames <= 0) {
    return baseSeed;
  }
  return baseSeed + (Math.floor(frame / boilStepFrames) % 3);
}

export interface RoughBoxProps {
  x: number;
  y: number;
  width: number;
  height: number;
  startFrame?: number;
  durationFrames?: number;
  stroke?: string;
  fill?: string;
  fillStyle?: Options["fillStyle"];
  strokeWidth?: number;
  roughness?: number;
  seed?: number;
  boilStepFrames?: number;
}

export const RoughBox: React.FC<RoughBoxProps> = ({
  x,
  y,
  width,
  height,
  startFrame = 0,
  durationFrames = 24,
  stroke = BRAND.ink,
  fill,
  fillStyle = "hachure",
  strokeWidth = 3.5,
  roughness = 1.8,
  seed = 10,
  boilStepFrames = 4,
}) => {
  const frame = useCurrentFrame();
  const boilSeed = useBoilSeed(seed, boilStepFrames);
  const progress = interpolate(frame - startFrame, [0, durationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const drawable = useMemo(
    () =>
      generator.rectangle(x, y, width, height, {
        stroke,
        fill,
        fillStyle,
        fillWeight: 2.5,
        hachureGap: 8,
        strokeWidth,
        roughness,
        seed: boilSeed,
      }),
    [x, y, width, height, stroke, fill, fillStyle, strokeWidth, roughness, boilSeed]
  );

  return <RenderedRough drawable={drawable} progress={progress} />;
};

export interface RoughCircleProps {
  cx: number;
  cy: number;
  diameter: number;
  startFrame?: number;
  durationFrames?: number;
  stroke?: string;
  fill?: string;
  fillStyle?: Options["fillStyle"];
  strokeWidth?: number;
  roughness?: number;
  seed?: number;
  boilStepFrames?: number;
}

export const RoughCircle: React.FC<RoughCircleProps> = ({
  cx,
  cy,
  diameter,
  startFrame = 0,
  durationFrames = 22,
  stroke = BRAND.ink,
  fill,
  fillStyle = "hachure",
  strokeWidth = 3.5,
  roughness = 1.8,
  seed = 20,
  boilStepFrames = 4,
}) => {
  const frame = useCurrentFrame();
  const boilSeed = useBoilSeed(seed, boilStepFrames);
  const progress = interpolate(frame - startFrame, [0, durationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const drawable = useMemo(
    () =>
      generator.circle(cx, cy, diameter, {
        stroke,
        fill,
        fillStyle,
        fillWeight: 2.5,
        hachureGap: 7,
        strokeWidth,
        roughness,
        seed: boilSeed,
      }),
    [cx, cy, diameter, stroke, fill, fillStyle, strokeWidth, roughness, boilSeed]
  );

  return <RenderedRough drawable={drawable} progress={progress} />;
};

export interface RoughArrowProps {
  /** Punkty krzywej strzałki [[x1,y1], [x2,y2], ...] */
  points: [number, number][];
  startFrame?: number;
  durationFrames?: number;
  stroke?: string;
  strokeWidth?: number;
  headSize?: number;
  roughness?: number;
  seed?: number;
  boilStepFrames?: number;
}

/**
 * Rysująca się sama (bez ręki!) odręczna strzałka z grotem na końcu krzywej.
 */
export const RoughArrow: React.FC<RoughArrowProps> = ({
  points,
  startFrame = 0,
  durationFrames = 20,
  stroke = BRAND.ink,
  strokeWidth = 4,
  headSize = 22,
  roughness = 1.4,
  seed = 30,
  boilStepFrames = 4,
}) => {
  const frame = useCurrentFrame();
  const boilSeed = useBoilSeed(seed, boilStepFrames);
  const shaftProgress = interpolate(
    frame - startFrame,
    [0, durationFrames * 0.78],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const headProgress = interpolate(
    frame - startFrame,
    [durationFrames * 0.72, durationFrames],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const { shaft, head1, head2 } = useMemo(() => {
    const s = generator.curve(points, {
      stroke,
      strokeWidth,
      roughness,
      seed: boilSeed,
    });
    const last = points[points.length - 1];
    const prev = points[Math.max(0, points.length - 2)];
    const angle = Math.atan2(last[1] - prev[1], last[0] - prev[0]);
    const wingAngle = Math.PI / 6;

    const p1: [number, number] = [
      last[0] - headSize * Math.cos(angle - wingAngle),
      last[1] - headSize * Math.sin(angle - wingAngle),
    ];
    const p2: [number, number] = [
      last[0] - headSize * Math.cos(angle + wingAngle),
      last[1] - headSize * Math.sin(angle + wingAngle),
    ];

    return {
      shaft: s,
      head1: generator.line(last[0], last[1], p1[0], p1[1], {
        stroke,
        strokeWidth,
        roughness: roughness * 0.8,
        seed: boilSeed + 1,
      }),
      head2: generator.line(last[0], last[1], p2[0], p2[1], {
        stroke,
        strokeWidth,
        roughness: roughness * 0.8,
        seed: boilSeed + 2,
      }),
    };
  }, [points, stroke, strokeWidth, headSize, roughness, boilSeed]);

  return (
    <g>
      <RenderedRough drawable={shaft} progress={shaftProgress} />
      <RenderedRough drawable={head1} progress={headProgress} />
      <RenderedRough drawable={head2} progress={headProgress} />
    </g>
  );
};

export interface RoughHighlightProps {
  x: number;
  y: number;
  width: number;
  height?: number;
  color?: string;
  startFrame?: number;
  durationFrames?: number;
  opacity?: number;
}

/**
 * Kolorowe pociągnięcie zakreślaczem (np. żółte jak '?' z logo studio).
 */
export const RoughHighlight: React.FC<RoughHighlightProps> = ({
  x,
  y,
  width,
  height = 46,
  color = BRAND.accentYellow,
  startFrame = 0,
  durationFrames = 14,
  opacity = 0.72,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame - startFrame, [0, durationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (progress <= 0) {
    return null;
  }

  const d = `M ${x} ${y + height * 0.55} Q ${x + width * 0.5} ${y + height * 0.35} ${x + width} ${y + height * 0.52}`;
  const evolved = evolvePath(progress, d);

  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={height}
      strokeLinecap="round"
      opacity={opacity}
      strokeDasharray={evolved.strokeDasharray}
      strokeDashoffset={evolved.strokeDashoffset}
    />
  );
};

export interface DrawSvgPathProps {
  d: string;
  startFrame?: number;
  durationFrames?: number;
  stroke?: string;
  strokeWidth?: number;
  fill?: string;
  fillDelayFrames?: number;
  fillDurationFrames?: number;
  boil?: boolean;
}

/**
 * Rysuje dowolną ścieżkę SVG w locie (kontur -> potem płynnie pojawia się kolorowe wypełnienie).
 */
export const DrawSvgPath: React.FC<DrawSvgPathProps> = ({
  d,
  startFrame = 0,
  durationFrames = 24,
  stroke = BRAND.ink,
  strokeWidth = 5,
  fill = "none",
  fillDelayFrames = 14,
  fillDurationFrames = 12,
  boil = true,
}) => {
  const frame = useCurrentFrame();
  const strokeProgress = interpolate(frame - startFrame, [0, durationFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fillOpacity =
    fill === "none"
      ? 0
      : interpolate(
          frame - (startFrame + fillDelayFrames),
          [0, fillDurationFrames],
          [0, 1],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );

  if (strokeProgress <= 0 && fillOpacity <= 0) {
    return null;
  }

  const evolved = evolvePath(strokeProgress, d);

  return (
    <g filter={boil ? "url(#studio-line-boil)" : undefined}>
      {fill !== "none" && fillOpacity > 0 && (
        <path d={d} fill={fill} opacity={fillOpacity} />
      )}
      {strokeProgress > 0 && (
        <path
          d={d}
          fill="none"
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={evolved.strokeDasharray}
          strokeDashoffset={evolved.strokeDashoffset}
        />
      )}
    </g>
  );
};
