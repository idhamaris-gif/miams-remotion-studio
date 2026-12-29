import React from "react";
import { Composition } from "remotion";
import { MiamsTikTokVideo } from "./MiamsTikTokVideo";
import type { JenisAdegan, MiamsVideoProps } from "./types";
import demoJson from "../sample/demo-bm-spm.json";

const defaultDemoProps: MiamsVideoProps = {
  ...demoJson,
  adegan: demoJson.adegan.map((a) => ({
    ...a,
    jenis: a.jenis as JenisAdegan,
    durationInFrames: 180,
    captions: [
      {
        text: a.suaraLatar.split(/\s+/).slice(0, 4).join(" "),
        startFrame: 0,
        endFrame: 90,
      },
      {
        text: a.suaraLatar.split(/\s+/).slice(4, 8).join(" "),
        startFrame: 91,
        endFrame: 179,
      },
    ],
    revealFrame: a.jenis === "KUIZ" ? 105 : undefined,
  })),
  totalDurationInFrames: demoJson.adegan.length * 180,
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition<any, MiamsVideoProps>
        id="MiamsTikTokVideo"
        component={MiamsTikTokVideo}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={defaultDemoProps}
        calculateMetadata={({ props }) => {
          const total =
            props.totalDurationInFrames && props.totalDurationInFrames > 0
              ? props.totalDurationInFrames
              : (props.adegan || []).reduce(
                  (sum, s) => sum + Math.max(30, s.durationInFrames || 180),
                  0
                );
          return {
            durationInFrames: Math.max(90, total || 900),
          };
        }}
      />
    </>
  );
};
