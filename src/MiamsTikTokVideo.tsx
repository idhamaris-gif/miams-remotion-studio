import React from "react";
import {
  AbsoluteFill,
  Audio,
  Series,
  staticFile,
  useCurrentFrame,
} from "remotion";
import type { MiamsVideoProps } from "./types";
import { FONT_FAMILY, KATEGORI_LABEL, getTheme } from "./theme";
import { DynamicBackdrop } from "./components/DynamicBackdrop";
import { SceneRenderer } from "./components/SceneRenderer";
import { CaptionBar } from "./components/CaptionBar";
import { AudioWaveBadge } from "./components/AudioWaveBadge";

export const MiamsTikTokVideo: React.FC<MiamsVideoProps> = (props) => {
  const frame = useCurrentFrame();
  const theme = getTheme(props.temaWarna);

  const scenes = props.adegan || [];

  // Kenal pasti babak semasa & kemajuan lokal untuk bar Story/Reels bersegmen
  let acc = 0;
  let currentSceneIdx = 0;
  let localFrameInScene = 0;
  let currentSceneDur = 90;
  for (let i = 0; i < scenes.length; i++) {
    const d = Math.max(30, scenes[i].durationInFrames || 90);
    if (frame < acc + d) {
      currentSceneIdx = i;
      localFrameInScene = frame - acc;
      currentSceneDur = d;
      break;
    }
    acc += d;
    currentSceneIdx = i;
    localFrameInScene = d;
    currentSceneDur = d;
  }

  const activeScene = scenes[currentSceneIdx];
  const hasActiveCaption = Boolean(
    activeScene?.captions?.some(
      (c) => localFrameInScene >= c.startFrame && localFrameInScene <= c.endFrame
    )
  );

  const kategoriLabel =
    KATEGORI_LABEL[(props.kategori || "UMUM").toUpperCase()] ||
    String(props.kategori || "ILMU RINGKAS").replace(/_/g, " ");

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

      {/* Latar belakang studio dinamik V2 */}
      <DynamicBackdrop
        theme={theme}
        sceneIndex={currentSceneIdx}
        kategoriLabel={kategoriLabel}
        icon={activeScene?.ikon}
      />

      {/* Bar kemajuan bersegmen ala Story/Reels */}
      <div
        style={{
          position: "absolute",
          top: 52,
          left: 64,
          right: 64,
          display: "flex",
          gap: 10,
          zIndex: 40,
        }}
      >
        {scenes.map((sc, i) => {
          const pct =
            i < currentSceneIdx
              ? 100
              : i === currentSceneIdx
                ? Math.min(100, Math.max(0, (localFrameInScene / Math.max(1, currentSceneDur)) * 100))
                : 0;
          return (
            <div
              key={i}
              style={{
                flex: 1,
                height: 10,
                borderRadius: 999,
                background: "rgba(255,255,255,0.18)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${pct}%`,
                  height: "100%",
                  borderRadius: 999,
                  background: `linear-gradient(90deg, ${theme.accentSecondary}, ${theme.highlight})`,
                  boxShadow: pct > 0 ? `0 0 12px ${theme.accentSecondary}` : "none",
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Bar jenama & penunjuk adegan (glassmorphism) */}
      <div
        style={{
          position: "absolute",
          top: 82,
          left: 64,
          right: 88,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          zIndex: 40,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            padding: "8px 20px",
            borderRadius: 999,
            background: "rgba(6, 10, 26, 0.72)",
            border: `1.5px solid ${theme.cardBorder}`,
            color: "#f8fafc",
            fontSize: 23,
            fontWeight: 800,
            letterSpacing: "0.08em",
            boxShadow: "0 10px 26px rgba(0,0,0,0.32)",
          }}
        >
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              background: theme.highlight,
              display: "inline-block",
              boxShadow: `0 0 14px ${theme.highlight}`,
            }}
          />
          <span>{kategoriLabel}</span>
        </div>
        <div
          style={{
            padding: "8px 20px",
            borderRadius: 999,
            background: "rgba(6, 10, 26, 0.72)",
            border: `1.5px solid ${theme.badgeBorder}`,
            color: theme.highlight,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: "0.05em",
            boxShadow: "0 10px 26px rgba(0,0,0,0.32)",
          }}
        >
          {currentSceneIdx + 1} / {Math.max(1, scenes.length)}
        </div>
      </div>

      {/* Jujukan adegan, suara latar & sarikata */}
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

      {/* HUD bawah: Jenama + Equalizer Audio BM */}
      <AudioWaveBadge
        theme={theme}
        active={hasActiveCaption}
        jenama={props.jenama || "Cikgu MIA"}
        tandaAir={props.tandaAir || "MIA"}
      />
    </AbsoluteFill>
  );
};
