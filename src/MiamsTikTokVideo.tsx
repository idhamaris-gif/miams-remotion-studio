import React from "react";
import {
  AbsoluteFill,
  Audio,
  Series,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { MiamsVideoProps } from "./types";
import { FONT_FAMILY, KATEGORI_LABEL, getTheme } from "./theme";
import { SceneRenderer } from "./components/SceneRenderer";
import { CaptionBar } from "./components/CaptionBar";

export const MiamsTikTokVideo: React.FC<MiamsVideoProps> = (props) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const theme = getTheme(props.temaWarna);

  const scenes = props.adegan || [];
  const total = Math.max(1, durationInFrames);
  const progressPct = Math.min(100, Math.max(0, (frame / total) * 100));

  // Kenal pasti nombor babak semasa untuk penunjuk di atas
  let acc = 0;
  let currentSceneIdx = 0;
  for (let i = 0; i < scenes.length; i++) {
    const d = Math.max(30, scenes[i].durationInFrames || 90);
    if (frame < acc + d) {
      currentSceneIdx = i;
      break;
    }
    acc += d;
    currentSceneIdx = i;
  }

  const orb1X = Math.sin(frame / 42) * 55;
  const orb1Y = Math.cos(frame / 50) * 40;
  const orb2X = Math.cos(frame / 38) * 50;
  const orb2Y = Math.sin(frame / 46) * 48;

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

      {/* Orb bercahaya lembut bergerak */}
      <div
        style={{
          position: "absolute",
          top: -120 + orb1Y,
          left: -140 + orb1X,
          width: 680,
          height: 680,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${theme.orbA} 0%, transparent 70%)`,
          filter: "blur(24px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 120 + orb2Y,
          right: -180 + orb2X,
          width: 720,
          height: 720,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${theme.orbB} 0%, transparent 70%)`,
          filter: "blur(28px)",
        }}
      />

      {/* Grid halus latar */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          opacity: 0.65,
        }}
      />

      {/* Bar kemajuan atas */}
      <div
        style={{
          position: "absolute",
          top: 56,
          left: 72,
          right: 72,
          height: 10,
          borderRadius: 999,
          background: "rgba(255,255,255,0.16)",
          overflow: "hidden",
          zIndex: 40,
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: "100%",
            borderRadius: 999,
            background: `linear-gradient(90deg, ${theme.accent}, ${theme.highlight})`,
          }}
        />
      </div>

      {/* Bar jenama & penunjuk adegan */}
      <div
        style={{
          position: "absolute",
          top: 84,
          left: 72,
          right: 120,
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
            gap: 10,
            color: "#e2e8f0",
            fontSize: 24,
            fontWeight: 800,
            letterSpacing: "0.08em",
          }}
        >
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              background: theme.highlight,
              display: "inline-block",
              boxShadow: `0 0 12px ${theme.highlight}`,
            }}
          />
          <span>{kategoriLabel}</span>
        </div>
        <div
          style={{
            padding: "6px 16px",
            borderRadius: 999,
            background: "rgba(15, 23, 42, 0.55)",
            border: "1px solid rgba(255,255,255,0.18)",
            color: "#f1f5f9",
            fontSize: 22,
            fontWeight: 700,
          }}
        >
          {currentSceneIdx + 1}/{Math.max(1, scenes.length)}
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

      {/* Tanda air kecil MIA di sudut bawah kiri */}
      <div
        style={{
          position: "absolute",
          left: 72,
          bottom: 118,
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          padding: "10px 20px",
          borderRadius: 999,
          background: "rgba(5, 8, 20, 0.52)",
          border: "1px solid rgba(255,255,255,0.16)",
          zIndex: 40,
        }}
      >
        <span
          style={{
            fontSize: 24,
            fontWeight: 800,
            letterSpacing: "0.14em",
            color: "rgba(255,255,255,0.88)",
          }}
        >
          {props.tandaAir || "MIA"}
        </span>
        <span style={{ color: "rgba(255,255,255,0.45)", fontSize: 20 }}>•</span>
        <span
          style={{
            fontSize: 22,
            fontWeight: 600,
            color: "rgba(255,255,255,0.72)",
          }}
        >
          {props.jenama || "Cikgu MIA"}
        </span>
      </div>
    </AbsoluteFill>
  );
};
