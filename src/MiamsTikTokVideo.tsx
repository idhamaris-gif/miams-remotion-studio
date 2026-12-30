import React from "react";
import { AbsoluteFill, Audio, Series, staticFile } from "remotion";
import type { MiamsVideoProps } from "./types";
import { FONT_FAMILY, getTheme } from "./theme";
import { DynamicBackdrop } from "./components/DynamicBackdrop";
import { SceneRenderer } from "./components/SceneRenderer";
import { CaptionBar } from "./components/CaptionBar";
import { MiaWatermark } from "./components/MiaWatermark";

export const MiamsTikTokVideo: React.FC<MiamsVideoProps> = (props) => {
  const theme = getTheme(props.temaWarna);
  const scenes = props.adegan || [];

  // Semak sama ada babak mempunyai klip video bergerak atau ilustrasi penuh skrin
  const hasFullArt = scenes.some((s) =>
    Boolean(s.videoFile || s.videoUrl || s.gambarFile || s.gambarUrl)
  );

  return (
    <AbsoluteFill
      style={{
        background: theme.bgGradient,
        fontFamily: FONT_FAMILY,
        overflow: "hidden",
      }}
    >
      {/* Muzik latar lembut instrumental */}
      {props.bgmFile ? (
        <Audio src={staticFile(props.bgmFile)} volume={0.07} loop />
      ) : null}

      {/* Latar belakang sandaran sahaja jika tiada ilustrasi AI / slaid */}
      {!hasFullArt ? (
        <DynamicBackdrop theme={theme} sceneIndex={0} kategoriLabel="" />
      ) : null}

      {/* Tanda air MIA elegan di sudut kiri atas (zon selamat TikTok/Reels) */}
      <MiaWatermark label={props.tandaAir || "MIA"} theme={theme} />

      {/* Jujukan adegan penuh skrin 1080x1920, suara latar & sarikata bersih */}
      <Series>
        {scenes.map((scene, idx) => {
          const dur = Math.max(30, scene.durationInFrames || 90);
          return (
            <Series.Sequence key={idx} durationInFrames={dur}>
              {scene.audioFile ? (
                <Audio src={staticFile(scene.audioFile)} volume={1.0} />
              ) : null}
              <SceneRenderer
                scene={scene}
                index={idx}
                totalScenes={scenes.length}
                theme={theme}
              />
              <CaptionBar captions={scene.captions || []} theme={theme} />
            </Series.Sequence>
          );
        })}
      </Series>
    </AbsoluteFill>
  );
};
