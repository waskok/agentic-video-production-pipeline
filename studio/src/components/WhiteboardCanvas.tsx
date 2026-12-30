import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BRAND } from "../theme";

export interface WhiteboardCanvasProps {
  children: React.ReactNode;
  /** Przesunięcie kamery X w pikselach (infinite canvas) */
  cameraX?: number;
  /** Przesunięcie kamery Y w pikselach */
  cameraY?: number;
  /** Powiększenie kamery (1 = 100%) */
  zoom?: number;
  /** Lekki obrót kamery w stopniach */
  rotate?: number;
  /** Co ile klatek zmieniać seed filtra line boil (domyślnie 4) */
  boilStepFrames?: number;
  /** Intensywność drżenia konturu (domyślnie 1.6) */
  boilScale?: number;
}

/**
 * Czyste białe płótno tablicowe (styl Golpo) z obsługą kamery "infinite canvas"
 * oraz globalnym filtrem SVG #studio-line-boil nadającym rysunkom ręczne życie.
 */
export const WhiteboardCanvas: React.FC<WhiteboardCanvasProps> = ({
  children,
  cameraX = 0,
  cameraY = 0,
  zoom = 1,
  rotate = 0,
  boilStepFrames = 4,
  boilScale = 1.6,
}) => {
  const frame = useCurrentFrame();
  const boilSeed = Math.floor(frame / boilStepFrames) % 12;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BRAND.bgWhite,
        overflow: "hidden",
      }}
    >
      {/* Definicja deterministycznego filtra Line Boil (zero Math.random!) */}
      <svg
        width={0}
        height={0}
        style={{ position: "absolute", pointerEvents: "none" }}
        aria-hidden="true"
      >
        <defs>
          <filter id="studio-line-boil">
            <feTurbulence
              type="turbulence"
              baseFrequency="0.018"
              numOctaves={2}
              seed={boilSeed + 1}
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={boilScale}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Warstwa kamery */}
      <AbsoluteFill
        style={{
          transformOrigin: "center center",
          transform: `scale(${zoom}) rotate(${rotate}deg) translate3d(${-cameraX}px, ${-cameraY}px, 0)`,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
