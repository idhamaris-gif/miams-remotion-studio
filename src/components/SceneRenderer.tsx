import React from "react";
import {
  Img,
  Loop,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { AdeganResolved } from "../types";
import { FONT_FAMILY, type ThemePalette } from "../theme";
import { AnimatedBadgeSvg, MotionOverlay, TapRipple } from "./MotionOverlay";

interface SceneRendererProps {
  scene: AdeganResolved;
  index: number;
  totalScenes: number;
  theme: ThemePalette;
}

const CONFETTI_ANGLES = [0, 24, 48, 72, 96, 120, 144, 168, 192, 216, 240, 264, 288, 312, 336];

// Koordinat sentuhan semula jadi untuk tangkap layar aplikasi jika tidak ditetapkan
const DEFAULT_TAP_POINTS: Array<[number, number]> = [
  [50, 56],
  [36, 48],
  [64, 42],
  [48, 52],
  [52, 34],
  [50, 74],
];

export const SceneRenderer: React.FC<SceneRendererProps> = ({
  scene,
  index,
  totalScenes,
  theme,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const dur = Math.max(30, scene.durationInFrames);
  const enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 175, mass: 0.78 },
  });
  const enterY = interpolate(enter, [0, 1], [40, 0]);

  // Transisi masuk kinetik (whip-slide lembut + scale settle)
  const transSp = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 210, mass: 0.7 },
  });
  const transDir = index % 2 === 0 ? 1 : -1;
  const sceneShiftX = interpolate(transSp, [0, 1], [index === 0 ? 0 : 48 * transDir, 0]);
  const sceneScaleIn = interpolate(transSp, [0, 1], [1.035, 1]);

  const fadeIn = interpolate(frame, [0, 7], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(frame, [dur - 7, dur], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sceneOpacity = Math.min(fadeIn, fadeOut);

  const videoSrc = scene.videoFile
    ? staticFile(scene.videoFile)
    : scene.videoUrl || "";

  const artSrc = scene.gambarFile
    ? staticFile(scene.gambarFile)
    : scene.gambarUrl || "";

  // Pergerakan kamera dinamik (Ken Burns + goyang 3D sangat halus)
  const kbScale = interpolate(frame, [0, dur], [1.03, 1.13], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const kbDir = index % 2 === 0 ? 1 : -1;
  const kbPanX = interpolate(frame, [0, dur], [-18 * kbDir, 18 * kbDir], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const kbPanY = interpolate(frame, [0, dur], [4, -22], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const renderVideoElement = (startFromFrame = 0) => {
    if (!videoSrc) return null;
    const clipDur = Math.max(30, scene.videoDurationInFrames || 150);
    const remainingClip = Math.max(30, clipDur - startFromFrame);
    const vid = (
      <OffthreadVideo
        src={videoSrc}
        muted
        startFrom={startFromFrame}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />
    );
    if (remainingClip < dur) {
      return <Loop durationInFrames={remainingClip}>{vid}</Loop>;
    }
    return vid;
  };

  const renderFullScreenArtwork = (scrimStrength: "light" | "medium" | "strong" = "medium") => {
    if (scene.jenis === "GRAFIK") return null;
    if (!videoSrc && !artSrc) return null;
    const midAlpha =
      scrimStrength === "light" ? 0.14 : scrimStrength === "strong" ? 0.56 : 0.34;
    const botAlpha =
      scrimStrength === "light" ? 0.88 : scrimStrength === "strong" ? 0.94 : 0.92;
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          overflow: "hidden",
          zIndex: 0,
        }}
      >
        {videoSrc ? (
          renderVideoElement(scene.videoStartFrame || 0)
        ) : (
          <Img
            src={artSrc}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 24%",
              transform: `scale(${kbScale}) translate(${kbPanX}px, ${kbPanY}px)`,
            }}
          />
        )}
        {/* Kecerunan gelap di bawah sahaja supaya video/ilustrasi utama di atas kekal jelas */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(180deg, rgba(6,10,24,0.16) 0%, rgba(6,10,24,0.02) 28%, rgba(6,10,24,${midAlpha}) 54%, rgba(6,10,24,${botAlpha}) 84%, rgba(4,7,18,0.97) 100%)`,
          }}
        />
      </div>
    );
  };

  const renderTag = (label?: string) => {
    const text = (label || scene.lencana || "").trim();
    if (!text) return null;
    const pop = spring({
      frame: Math.max(0, frame - 2),
      fps,
      config: { damping: 13, stiffness: 225 },
    });
    const iconBounce = Math.sin(frame * 0.16) * 2.5;
    return (
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          padding: "10px 22px",
          borderRadius: 999,
          background: "rgba(9, 14, 34, 0.74)",
          backdropFilter: "blur(10px)",
          border: `2px solid ${theme.highlight}`,
          color: theme.highlight,
          fontSize: 25,
          fontWeight: 900,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          transform: `scale(${interpolate(pop, [0, 1], [0.78, 1])})`,
          boxShadow: `0 10px 28px rgba(0,0,0,0.45), 0 0 18px ${theme.glowStrong}`,
          marginBottom: 18,
          alignSelf: "flex-start",
        }}
      >
        <span style={{ display: "inline-block", transform: `translateY(${iconBounce}px)` }}>
          {scene.ikon || "✨"}
        </span>
        <span>{text}</span>
      </div>
    );
  };

  const renderAnimatedUnderline = (width = 280, delay = 6) => {
    const strokeLen = width + 40;
    const drawOffset = interpolate(frame, [delay, delay + 16], [strokeLen, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const gradId = `v5-ul-${index}-${scene.jenis}`;
    return (
      <svg
        width={width}
        height="18"
        viewBox={`0 0 ${width} 18`}
        style={{ display: "block", marginTop: 10, overflow: "visible" }}
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={theme.highlight} />
            <stop offset="100%" stopColor={theme.accentSecondary} />
          </linearGradient>
        </defs>
        <path
          d={`M 4 12 Q ${width * 0.45} 3, ${width - 4} 10`}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={strokeLen}
          strokeDashoffset={drawOffset}
        />
      </svg>
    );
  };

  // Tipografi Kinetik V5: setiap patah perkataan tajuk muncul berentak dengan spring
  const renderHeadline = (size = 76, underline = 280, center = false) => {
    const words = (scene.tajukSkrin || "").trim().split(/\s+/).filter(Boolean);
    return (
      <div
        style={{
          textAlign: center ? "center" : "left",
          display: "flex",
          flexDirection: "column",
          alignItems: center ? "center" : "flex-start",
        }}
      >
        <h1
          style={{
            margin: 0,
            fontSize: size,
            fontWeight: 900,
            lineHeight: 1.08,
            letterSpacing: "-0.03em",
            color: "#ffffff",
            WebkitTextStroke: "2px rgba(4, 7, 18, 0.52)",
            paintOrder: "stroke fill",
            textShadow: "0 10px 36px rgba(0,0,0,0.85)",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: center ? "center" : "flex-start",
            columnGap: Math.round(size * 0.24),
            rowGap: 4,
          }}
        >
          {words.map((w, wi) => {
            const wSp = spring({
              frame: Math.max(0, frame - Math.round(wi * 2.2)),
              fps,
              config: { damping: 13, stiffness: 215, mass: 0.72 },
            });
            const isEmphasis = wi === words.length - 1 && words.length >= 3;
            return (
              <span
                key={wi}
                style={{
                  display: "inline-block",
                  opacity: wSp,
                  color: isEmphasis ? theme.highlight : "#ffffff",
                  transform: `translateY(${interpolate(wSp, [0, 1], [34, 0])}px) scale(${interpolate(wSp, [0, 1], [0.84, 1])})`,
                }}
              >
                {w}
              </span>
            );
          })}
        </h1>
        {underline > 0 ? renderAnimatedUnderline(underline) : null}
      </div>
    );
  };

  // 1. HOOK — Video AI/Ilustrasi penuh skrin + tajuk kinetik berirama di bahagian bawah
  const renderHook = () => {
    const subSp = spring({
      frame: Math.max(0, frame - 10),
      fps,
      config: { damping: 14, stiffness: 175 },
    });
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          alignItems: "center",
          textAlign: "center",
          height: "100%",
          paddingBottom: 295,
          paddingLeft: 56,
          paddingRight: 56,
          gap: 18,
        }}
      >
        <div style={{ display: "flex", justifyContent: "center" }}>
          {renderTag()}
        </div>
        {renderHeadline(86, 320, true)}
        {scene.subteks ? (
          <div
            style={{
              marginTop: 8,
              padding: "16px 34px",
              borderRadius: 999,
              background: "rgba(9, 14, 34, 0.74)",
              backdropFilter: "blur(12px)",
              border: "2px solid rgba(255,255,255,0.28)",
              color: "#f8fafc",
              fontSize: 38,
              fontWeight: 800,
              lineHeight: 1.25,
              boxShadow: "0 14px 40px rgba(0,0,0,0.5)",
              opacity: subSp,
              transform: `translateY(${interpolate(subSp, [0, 1], [26, 0])}px) scale(${interpolate(subSp, [0, 1], [0.94, 1])})`,
            }}
          >
            {scene.subteks}
          </div>
        ) : null}
      </div>
    );
  };

  // 2. BANDING — Kad SALAH vs BETUL dengan ikon SVG melukis sendiri & gerak 3D
  const renderBanding = () => {
    const salahSp = spring({
      frame: Math.max(0, frame - 6),
      fps,
      config: { damping: 13, stiffness: 175 },
    });
    const vsSp = spring({
      frame: Math.max(0, frame - 15),
      fps,
      config: { damping: 10, stiffness: 235 },
    });
    const betulSp = spring({
      frame: Math.max(0, frame - 22),
      fps,
      config: { damping: 13, stiffness: 175 },
    });
    const strikePct = interpolate(frame, [16, 32], [0, 100], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    const salahText = (scene.salah || "-").replace(/\s*[✗✘×❌]\s*$/g, "").trim();
    const betulText = (scene.betul || "-").replace(/\s*[✓✔✅]\s*$/g, "").trim();

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          height: "100%",
          paddingBottom: 295,
          paddingLeft: 56,
          paddingRight: 56,
          gap: 18,
        }}
      >
        <div>
          {renderTag()}
          {renderHeadline(64, 240, false)}
        </div>

        <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 26, marginTop: 10, perspective: 1200 }}>
          {/* SALAH */}
          <div
            style={{
              borderRadius: 30,
              padding: "28px 32px",
              background: "rgba(127, 29, 29, 0.86)",
              backdropFilter: "blur(14px)",
              border: "3px solid rgba(251, 113, 133, 0.88)",
              boxShadow: "0 20px 50px rgba(0,0,0,0.52)",
              opacity: salahSp,
              transform: `translateX(${interpolate(salahSp, [0, 1], [-58, 0])}px) rotateY(${interpolate(salahSp, [0, 1], [-10, 0])}deg)`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 23, fontWeight: 900, color: "#fecdd3", letterSpacing: "0.08em", marginBottom: 10 }}>
              <AnimatedBadgeSvg kind="cross" startFrame={8} size={34} />
              <span>ELAKKAN (SALAH)</span>
            </div>
            <div style={{ position: "relative", display: "inline-block" }}>
              <div style={{ fontSize: 44, fontWeight: 800, color: "#ffffff", lineHeight: 1.24 }}>
                {salahText}
              </div>
              <svg
                width="100%"
                height="12"
                viewBox="0 0 600 12"
                preserveAspectRatio="none"
                style={{ position: "absolute", left: 0, top: "52%", transform: "translateY(-50%)" }}
              >
                <line x1="0" y1="6" x2={6 * strikePct} y2="6" stroke="#fb7185" strokeWidth="8" strokeLinecap="round" />
              </svg>
            </div>
          </div>

          {/* VS berputar masuk */}
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              zIndex: 15,
              width: 82,
              height: 82,
              borderRadius: "50%",
              background: `linear-gradient(135deg, ${theme.highlight}, #fb923c)`,
              color: "#090d1f",
              border: "4px solid #090d1f",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 30,
              fontWeight: 900,
              boxShadow: "0 12px 34px rgba(253, 224, 71, 0.52)",
              transform: `translate(-50%, -50%) scale(${vsSp}) rotate(${interpolate(vsSp, [0, 1], [-180, 0])}deg)`,
            }}
          >
            VS
          </div>

          {/* BETUL */}
          <div
            style={{
              borderRadius: 30,
              padding: "28px 32px",
              background: "rgba(6, 78, 59, 0.90)",
              backdropFilter: "blur(14px)",
              border: "3.5px solid #34d399",
              boxShadow: "0 22px 54px rgba(16, 185, 129, 0.40)",
              opacity: betulSp,
              transform: `translateX(${interpolate(betulSp, [0, 1], [58, 0])}px) rotateY(${interpolate(betulSp, [0, 1], [10, 0])}deg)`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 23, fontWeight: 900, color: "#a7f3d0", letterSpacing: "0.08em", marginBottom: 10 }}>
              <AnimatedBadgeSvg kind="check" startFrame={24} size={34} />
              <span>GUNAKAN (BETUL)</span>
            </div>
            <div style={{ fontSize: 46, fontWeight: 800, color: "#ecfdf5", lineHeight: 1.24 }}>
              {betulText}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // 3. POIN — Kad bernombor dengan sorotan aktif berirama mengikut progres narasi
  const renderPoin = () => {
    const items = scene.isi && scene.isi.length > 0 ? scene.isi.slice(0, 4) : [];
    const staggerStep = Math.max(8, Math.min(18, Math.floor((dur * 0.42) / Math.max(1, items.length))));
    const activeIdx = Math.min(
      items.length - 1,
      Math.floor(interpolate(frame, [10, Math.max(20, dur - 14)], [0, items.length - 0.01], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      }))
    );

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          height: "100%",
          paddingBottom: 295,
          paddingLeft: 56,
          paddingRight: 56,
          gap: 18,
        }}
      >
        <div>
          {renderTag()}
          {renderHeadline(64, 240, false)}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 8 }}>
          {items.map((item, i) => {
            const sp = spring({
              frame: Math.max(0, frame - (8 + i * staggerStep)),
              fps,
              config: { damping: 14, stiffness: 180 },
            });
            const isActive = i === activeIdx && frame >= 10;
            return (
              <div
                key={i}
                style={{
                  position: "relative",
                  overflow: "hidden",
                  display: "flex",
                  alignItems: "center",
                  gap: 22,
                  padding: "24px 28px",
                  borderRadius: 28,
                  background: isActive ? "rgba(15, 23, 52, 0.90)" : "rgba(9, 14, 34, 0.78)",
                  backdropFilter: "blur(14px)",
                  border: isActive ? `2.5px solid ${theme.highlight}` : `2px solid ${theme.cardBorder}`,
                  boxShadow: isActive
                    ? `0 18px 46px rgba(0,0,0,0.52), 0 0 24px ${theme.glowStrong}`
                    : "0 16px 42px rgba(0,0,0,0.48)",
                  opacity: sp,
                  transform: `translateY(${interpolate(sp, [0, 1], [34, 0])}px) scale(${isActive ? 1.02 : 1})`,
                }}
              >
                <div
                  style={{
                    width: 68,
                    height: 68,
                    minWidth: 68,
                    borderRadius: 20,
                    background: isActive
                      ? `linear-gradient(135deg, ${theme.highlight}, #fb923c)`
                      : `linear-gradient(135deg, ${theme.accent}, ${theme.accentSecondary})`,
                    color: isActive ? "#090d1f" : "#ffffff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 30,
                    fontWeight: 900,
                    boxShadow: `0 8px 24px ${theme.glowStrong}`,
                  }}
                >
                  {String(i + 1).padStart(2, "0")}
                </div>
                <div style={{ fontSize: 35, fontWeight: 700, color: "#f8fafc", lineHeight: 1.28 }}>
                  {item}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // 4. KUIZ — Cincin undur masa SVG hidup + pecahan konfeti dramatik
  const renderKuiz = () => {
    const revealAt = scene.revealFrame ?? Math.floor(dur * 0.56);
    const revealed = frame >= revealAt;
    const timerFrac = interpolate(frame, [10, revealAt], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const secsLeft = Math.max(0, Math.ceil(((revealAt - frame) / fps)));
    const jawapanUpper = (scene.jawapan || "A").toString().trim().toUpperCase();
    const isACorrect = jawapanUpper.startsWith("A");
    const revealSp = spring({
      frame: Math.max(0, frame - revealAt),
      fps,
      config: { damping: 11, stiffness: 220 },
    });
    const burst = interpolate(frame, [revealAt, revealAt + 30], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    const ringRadius = 30;
    const ringCirc = 2 * Math.PI * ringRadius;

    const renderConfetti = () => {
      if (!revealed || burst >= 1) return null;
      return (
        <svg
          width="280"
          height="280"
          viewBox="-140 -140 280 280"
          style={{ position: "absolute", right: -30, top: -55, pointerEvents: "none", zIndex: 25 }}
        >
          {CONFETTI_ANGLES.map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const dist = 24 + burst * 112;
            const colors = [theme.highlight, "#34d399", theme.accentSecondary, "#fb7185", "#ffffff"];
            return (
              <rect
                key={deg}
                x={Math.cos(rad) * dist - 6}
                y={Math.sin(rad) * dist - 6}
                width={12 * (1 - burst * 0.45)}
                height={12 * (1 - burst * 0.45)}
                rx={3}
                fill={colors[idx % colors.length]}
                opacity={1 - burst}
                transform={`rotate(${deg + burst * 180} ${Math.cos(rad) * dist} ${Math.sin(rad) * dist})`}
              />
            );
          })}
        </svg>
      );
    };

    const renderOption = (label: string, text: string, isCorrect: boolean, delay: number) => {
      const sp = spring({
        frame: Math.max(0, frame - delay),
        fps,
        config: { damping: 14, stiffness: 175 },
      });
      const win = revealed && isCorrect;
      const lose = revealed && !isCorrect;
      return (
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            gap: 22,
            padding: "26px 30px",
            borderRadius: 28,
            background: win ? "rgba(6, 95, 70, 0.94)" : "rgba(9, 14, 34, 0.82)",
            backdropFilter: "blur(14px)",
            border: win ? "4px solid #34d399" : `2.5px solid ${theme.cardBorder}`,
            boxShadow: win ? "0 22px 56px rgba(16, 185, 129, 0.54)" : "0 16px 38px rgba(0,0,0,0.48)",
            opacity: lose ? 0.34 : sp,
            transform: win
              ? `scale(${interpolate(revealSp, [0, 1], [1, 1.045])})`
              : `translateY(${interpolate(sp, [0, 1], [26, 0])}px)`,
          }}
        >
          {win ? renderConfetti() : null}
          <div
            style={{
              width: 68,
              height: 68,
              minWidth: 68,
              borderRadius: 20,
              background: win
                ? "linear-gradient(135deg, #10b981, #34d399)"
                : `linear-gradient(135deg, ${theme.accent}, ${theme.accentSecondary})`,
              color: "#ffffff",
              fontSize: 34,
              fontWeight: 900,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {win ? "✓" : label}
          </div>
          <div style={{ fontSize: 38, fontWeight: 800, color: "#ffffff", lineHeight: 1.24, flex: 1 }}>
            {text}
          </div>
        </div>
      );
    };

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          height: "100%",
          paddingBottom: 295,
          paddingLeft: 56,
          paddingRight: 56,
          gap: 18,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 18 }}>
          <div style={{ flex: 1 }}>
            {renderTag()}
            {renderHeadline(60, 230, false)}
          </div>
          {/* Cincin undur masa SVG hidup */}
          <div style={{ position: "relative", width: 82, height: 82, flexShrink: 0, marginBottom: 10 }}>
            <svg width="82" height="82" viewBox="0 0 82 82" style={{ transform: "rotate(-90deg)" }}>
              <circle cx="41" cy="41" r={ringRadius} fill="rgba(9,14,34,0.75)" stroke="rgba(255,255,255,0.22)" strokeWidth="7" />
              <circle
                cx="41"
                cy="41"
                r={ringRadius}
                fill="none"
                stroke={revealed ? "#34d399" : theme.highlight}
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={ringCirc}
                strokeDashoffset={revealed ? 0 : ringCirc * (1 - timerFrac)}
              />
            </svg>
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 28,
                fontWeight: 900,
                color: revealed ? "#34d399" : "#ffffff",
              }}
            >
              {revealed ? "✓" : secsLeft}
            </div>
          </div>
        </div>

        <div
          style={{
            width: "100%",
            height: 14,
            borderRadius: 999,
            background: "rgba(255,255,255,0.20)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${revealed ? 100 : timerFrac * 100}%`,
              height: "100%",
              borderRadius: 999,
              background: revealed
                ? "#34d399"
                : `linear-gradient(90deg, ${theme.accentSecondary}, ${theme.highlight})`,
            }}
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {renderOption("A", scene.pilihanA || "Pilihan A", isACorrect, 8)}
          {renderOption("B", scene.pilihanB || "Pilihan B", !isACorrect, 15)}
        </div>
      </div>
    );
  };

  // 5. GRAFIK V5 — Video MP4 bergerak penuh skrin ATAU tangkap layar telefon 3D beranimasi + TapRipple interaktif!
  const renderGrafik = () => {
    if (!videoSrc && !artSrc) {
      return scene.isi && scene.isi.length > 0 ? renderPoin() : renderHook();
    }

    const isLandscape = Boolean(
      !videoSrc && scene.gambarWidth && scene.gambarHeight && scene.gambarWidth > scene.gambarHeight * 1.08
    );

    if (videoSrc || !isLandscape) {
      // POTRET (Rakaman Skrin MP4 / Grok Video / Tangkap Layar Telefon): Penuh skrin 1080x1920 + animasi hidup!
      const portraitZoom = interpolate(frame, [0, dur], [1.02, 1.085], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const portraitPanY = interpolate(frame, [0, dur], [10, -24], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const tiltY = Math.sin((frame / fps) * 0.9 + index) * 2.2;
      const tiltX = Math.cos((frame / fps) * 0.7 + index) * 1.2;

      const defaultTap = DEFAULT_TAP_POINTS[index % DEFAULT_TAP_POINTS.length];
      const tapX = typeof scene.tapX === "number" ? scene.tapX : defaultTap[0];
      const tapY = typeof scene.tapY === "number" ? scene.tapY : defaultTap[1];
      const barSweep = interpolate(frame, [4, 26], [0, 100], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

      return (
        <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", perspective: 1400 }}>
          {videoSrc ? (
            <div style={{ position: "absolute", inset: 0 }}>
              {renderVideoElement(scene.videoStartFrame || 0)}
            </div>
          ) : (
            <Img
              src={artSrc}
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "50% 45%",
                transform: `scale(${portraitZoom}) translateY(${portraitPanY}px) rotateY(${tiltY}deg) rotateX(${tiltX}deg)`,
              }}
            />
          )}

          {/* Animasi sentuhan jari bercahaya (TapRipple) pada tangkap layar statik supaya kelihatan hidup & interaktif */}
          {!videoSrc ? (
            <>
              <TapRipple xPct={tapX} yPct={tapY} startFrame={16} color={theme.highlight} />
              {dur > 105 ? (
                <TapRipple
                  xPct={Math.min(80, Math.max(20, tapX + (index % 2 === 0 ? 12 : -12)))}
                  yPct={Math.min(68, Math.max(28, tapY - 8))}
                  startFrame={Math.floor(dur * 0.54)}
                  color={theme.accentSecondary}
                />
              ) : null}
            </>
          ) : null}

          {/* Kecerunan gelap halus hanya di zon bawah untuk tajuk & sarikata supaya 80% skrin kekal tajam */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(6,10,24,0.18) 0%, rgba(6,10,24,0.0) 14%, rgba(6,10,24,0.0) 62%, rgba(6,10,24,0.80) 82%, rgba(4,7,18,0.96) 100%)",
              pointerEvents: "none",
            }}
          />

          <div
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              alignItems: "center",
              textAlign: "center",
              height: "100%",
              paddingBottom: 272,
              paddingLeft: 52,
              paddingRight: 52,
              gap: 10,
              zIndex: 10,
            }}
          >
            {scene.tajukSkrin ? (
              <div
                style={{
                  position: "relative",
                  overflow: "hidden",
                  display: "inline-flex",
                  flexDirection: "column",
                  alignItems: "center",
                  padding: "18px 34px 16px 34px",
                  borderRadius: 28,
                  background: "rgba(6, 10, 26, 0.78)",
                  backdropFilter: "blur(14px)",
                  border: "1.5px solid rgba(255,255,255,0.24)",
                  boxShadow: "0 18px 46px rgba(0,0,0,0.54)",
                  transform: `translateY(${enterY}px) scale(${interpolate(enter, [0, 1], [0.92, 1])})`,
                }}
              >
                {/* Jalur aksen bercahaya meluncur di sisi atas kad */}
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    height: 4,
                    width: `${barSweep}%`,
                    background: `linear-gradient(90deg, ${theme.accentSecondary}, ${theme.highlight})`,
                  }}
                />
                <div
                  style={{
                    fontSize: 44,
                    fontWeight: 900,
                    lineHeight: 1.14,
                    letterSpacing: "-0.02em",
                    color: "#ffffff",
                  }}
                >
                  {scene.tajukSkrin}
                </div>
                {totalScenes > 2 ? (
                  <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                    {Array.from({ length: Math.min(totalScenes, 8) }).map((_, dotIdx) => {
                      const active = dotIdx === index;
                      return (
                        <div
                          key={dotIdx}
                          style={{
                            width: active ? 26 : 8,
                            height: 8,
                            borderRadius: 999,
                            background: active ? theme.highlight : "rgba(255,255,255,0.32)",
                          }}
                        />
                      );
                    })}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      );
    }

    // LANDSKAP (Google Slides 16:9 / PDF mendatar): Latar kabur penuh + kad slaid lebar 3D
    const cardSp = spring({
      frame: Math.max(0, frame - 4),
      fps,
      config: { damping: 14, stiffness: 155, mass: 0.9 },
    });
    const slideTilt = Math.sin((frame / fps) * 0.8 + index) * 1.8;
    return (
      <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
        <Img
          src={artSrc}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "blur(22px) brightness(0.45) saturate(1.2)",
            transform: `scale(${kbScale + 0.08})`,
          }}
        />
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            height: "100%",
            paddingTop: 140,
            paddingBottom: 260,
            paddingLeft: 32,
            paddingRight: 32,
            gap: 24,
            zIndex: 10,
            perspective: 1400,
          }}
        >
          <div style={{ paddingLeft: 16, paddingRight: 16 }}>
            {scene.tajukSkrin ? renderHeadline(56, 220, false) : null}
          </div>
          <div
            style={{
              width: "100%",
              height: 620,
              borderRadius: 28,
              overflow: "hidden",
              border: `2.5px solid ${theme.badgeBorder}`,
              boxShadow: "0 28px 72px rgba(0,0,0,0.62)",
              background: "#090d1c",
              opacity: cardSp,
              transform: `scale(${interpolate(cardSp, [0, 1], [0.92, 1])}) rotateY(${slideTilt}deg)`,
            }}
          >
            <Img
              src={artSrc}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: `scale(${kbScale}) translateX(${kbPanX * 0.45}px)`,
              }}
            />
          </div>
        </div>
      </div>
    );
  };

  // 6. CTA / PENUTUP ELEGAN — Tanpa butang klise "Simpan & Kongsi" / "Pautan di Bio"
  const renderCta = () => {
    const subSp = spring({
      frame: Math.max(0, frame - 9),
      fps,
      config: { damping: 14, stiffness: 175 },
    });
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          alignItems: "center",
          textAlign: "center",
          height: "100%",
          paddingBottom: 300,
          paddingLeft: 56,
          paddingRight: 56,
          gap: 18,
        }}
      >
        <div style={{ display: "flex", justifyContent: "center" }}>
          {renderTag(scene.lencana || "RUMUSAN")}
        </div>
        {renderHeadline(74, 280, true)}
        {scene.subteks ? (
          <div
            style={{
              marginTop: 6,
              padding: "18px 34px",
              borderRadius: 28,
              background: "rgba(9, 14, 34, 0.76)",
              backdropFilter: "blur(12px)",
              border: "1.5px solid rgba(255,255,255,0.24)",
              fontSize: 34,
              fontWeight: 700,
              lineHeight: 1.34,
              color: "#f1f5f9",
              maxWidth: 920,
              opacity: subSp,
              transform: `translateY(${interpolate(subSp, [0, 1], [24, 0])}px)`,
            }}
          >
            {scene.subteks}
          </div>
        ) : null}
      </div>
    );
  };

  const scrimLevel =
    scene.jenis === "HOOK" || scene.jenis === "CTA"
      ? "light"
      : scene.jenis === "POIN" || scene.jenis === "KUIZ"
        ? "strong"
        : "medium";

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        fontFamily: FONT_FAMILY,
        opacity: sceneOpacity,
        transform: `translateX(${sceneShiftX}px) scale(${sceneScaleIn})`,
        zIndex: 10,
      }}
    >
      {renderFullScreenArtwork(scrimLevel)}
      <MotionOverlay
        theme={theme}
        sceneIndex={index}
        durationInFrames={dur}
        subtle={scene.jenis === "GRAFIK"}
      />
      <div style={{ position: "relative", width: "100%", height: "100%", zIndex: 10 }}>
        {scene.jenis === "HOOK" && renderHook()}
        {scene.jenis === "BANDING" && renderBanding()}
        {scene.jenis === "POIN" && renderPoin()}
        {scene.jenis === "KUIZ" && renderKuiz()}
        {scene.jenis === "GRAFIK" && renderGrafik()}
        {scene.jenis === "CTA" && renderCta()}
      </div>
    </div>
  );
};
