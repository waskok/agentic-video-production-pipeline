import React from "react";
import { Composition } from "remotion";
import {
  PIPELINE_DEMO_FRAMES,
  PipelineDemo16x9,
  PipelineDemo9x16,
} from "./compositions/PipelineDemo";
import { VIDEO } from "./theme";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="PipelineDemo16x9"
        component={PipelineDemo16x9}
        durationInFrames={PIPELINE_DEMO_FRAMES}
        fps={VIDEO.fps}
        width={VIDEO.width}
        height={VIDEO.height}
      />
      <Composition
        id="PipelineDemo9x16"
        component={PipelineDemo9x16}
        durationInFrames={PIPELINE_DEMO_FRAMES}
        fps={VIDEO.fps}
        width={VIDEO.portraitWidth}
        height={VIDEO.portraitHeight}
      />
    </>
  );
};
