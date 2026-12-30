import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { AdeganResolved } from "../types";
import { FONT_FAMILY, type ThemePalette } from "../theme";

interface SceneRendererProps {
  scene: AdeganResolved;
  index: number;
  totalScenes: number;
  theme: ThemePalette;
}

const CONFETTI_ANGLES = [0, 36, 72, 108, 144, 180, 216, 252, 288, 324];

export const SceneRenderer: React.FC<SceneRendererProps> = ({
  scene,
  index,
  theme,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const dur = Math.max(30, scene.durationInFrames);
  const enter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 165, mass: 0.8 },
  });
  const enterY = interpolate(enter, [0, 1], [38, 0]);

  const fadeIn = interpolate(frame, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(frame, [dur - 8, dur], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sceneOpacity = Math.min(fadeIn, fadeOut);

  const artSrc = scene.gambarFile
    ? staticFile(scene.gambarFile)
    : scene.gambarUrl || "";

  // Animasi Ken Burns sinematik yang lembut pada gambar penuh skrin 1080x1920
  const kbScale = interpolate(frame, [0, dur], [1.02, 1.11], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const kbDir = index % 2 === 0 ? 1 : -1;
  const kbPanX = interpolate(frame, [0, dur], [-14 * kbDir, 14 * kbDir], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const kbPanY = interpolate(frame, [0, dur], [0, -18], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const renderFullScreenArtwork = (scrimStrength: "light" | "medium" | "strong" = "medium") => {
    if (!artSrc || scene.jenis === "GRAFIK") return null;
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
        {/* Vignet lembut & kecerunan gelap hanya di bahagian bawah supaya wajah/subjek di atas jelas 100% */}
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
      config: { damping: 14, stiffness: 210 },
    });
    return (
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          padding: "10px 22px",
          borderRadius: 999,
          background: "rgba(9, 14, 34, 0.72)",
          backdropFilter: "blur(10px)",
          border: `2px solid ${theme.highlight}`,
          color: theme.highlight,
          fontSize: 25,
          fontWeight: 900,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          transform: `scale(${interpolate(pop, [0, 1], [0.85, 1])})`,
          boxShadow: "0 10px 28px rgba(0,0,0,0.45)",
          marginBottom: 18,
          alignSelf: "flex-start",
        }}
      >
        <span>{scene.ikon || "✨"}</span>
        <span>{text}</span>
      </div>
    );
  };

  const renderAnimatedUnderline = (width = 280, delay = 6) => {
    const strokeLen = width + 40;
    const drawOffset = interpolate(frame, [delay, delay + 18], [strokeLen, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const gradId = `v4-ul-${index}-${scene.jenis}`;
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

  const renderHeadline = (size = 76, underline = 280, center = false) => (
    <div style={{ textAlign: center ? "center" : "left", display: "flex", flexDirection: "column", alignItems: center ? "center" : "flex-start" }}>
      <h1
        style={{
          margin: 0,
          fontSize: size,
          fontWeight: 900,
          lineHeight: 1.08,
          letterSpacing: "-0.03em",
          color: "#ffffff",
          WebkitTextStroke: "2px rgba(4, 7, 18, 0.5)",
          paintOrder: "stroke fill",
          textShadow: "0 10px 36px rgba(0,0,0,0.85)",
          transform: `translateY(${enterY}px)`,
        }}
      >
        {scene.tajukSkrin}
      </h1>
      {underline > 0 ? renderAnimatedUnderline(underline) : null}
    </div>
  );

  // 1. HOOK — Gambar AI penuh skrin, wajah/watak bebas halangan, tajuk bersih di sepertiga bawah
  const renderHook = () => {
    const subSp = spring({
      frame: Math.max(0, frame - 9),
      fps,
      config: { damping: 14, stiffness: 170 },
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
              background: "rgba(9, 14, 34, 0.72)",
              backdropFilter: "blur(12px)",
              border: "2px solid rgba(255,255,255,0.28)",
              color: "#f8fafc",
              fontSize: 38,
              fontWeight: 800,
              lineHeight: 1.25,
              boxShadow: "0 14px 40px rgba(0,0,0,0.5)",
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

  // 2. BANDING — Gambar penuh di atas, kad SALAH vs BETUL terapung kemas di bahagian bawah
  const renderBanding = () => {
    const salahSp = spring({
      frame: Math.max(0, frame - 6),
      fps,
      config: { damping: 14, stiffness: 165 },
    });
    const vsSp = spring({
      frame: Math.max(0, frame - 15),
      fps,
      config: { damping: 11, stiffness: 220 },
    });
    const betulSp = spring({
      frame: Math.max(0, frame - 22),
      fps,
      config: { damping: 13, stiffness: 165 },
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

        <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 26, marginTop: 10 }}>
          {/* SALAH */}
          <div
            style={{
              borderRadius: 30,
              padding: "28px 32px",
              background: "rgba(127, 29, 29, 0.84)",
              backdropFilter: "blur(14px)",
              border: "3px solid rgba(251, 113, 133, 0.88)",
              boxShadow: "0 20px 50px rgba(0,0,0,0.52)",
              opacity: salahSp,
              transform: `translateX(${interpolate(salahSp, [0, 1], [-44, 0])}px)`,
            }}
          >
            <div style={{ fontSize: 23, fontWeight: 900, color: "#fecdd3", letterSpacing: "0.08em", marginBottom: 10 }}>
              ❌ ELAKKAN (SALAH)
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

          {/* VS */}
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
              boxShadow: "0 12px 34px rgba(253, 224, 71, 0.5)",
              transform: `translate(-50%, -50%) scale(${vsSp})`,
            }}
          >
            VS
          </div>

          {/* BETUL */}
          <div
            style={{
              borderRadius: 30,
              padding: "28px 32px",
              background: "rgba(6, 78, 59, 0.88)",
              backdropFilter: "blur(14px)",
              border: "3.5px solid #34d399",
              boxShadow: "0 22px 54px rgba(16, 185, 129, 0.36)",
              opacity: betulSp,
              transform: `translateX(${interpolate(betulSp, [0, 1], [44, 0])}px)`,
            }}
          >
            <div style={{ fontSize: 23, fontWeight: 900, color: "#a7f3d0", letterSpacing: "0.08em", marginBottom: 10 }}>
              ✅ GUNAKAN (BETUL)
            </div>
            <div style={{ fontSize: 46, fontWeight: 800, color: "#ecfdf5", lineHeight: 1.24 }}>
              {betulText}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // 3. POIN — Gambar penuh di atas, kad kaca bernombor terapung kemas di bawah
  const renderPoin = () => {
    const items = scene.isi && scene.isi.length > 0 ? scene.isi.slice(0, 4) : [];
    const staggerStep = Math.max(8, Math.min(18, Math.floor((dur * 0.42) / Math.max(1, items.length))));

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
              config: { damping: 14, stiffness: 170 },
            });
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 22,
                  padding: "24px 28px",
                  borderRadius: 28,
                  background: "rgba(9, 14, 34, 0.80)",
                  backdropFilter: "blur(14px)",
                  border: `2px solid ${theme.cardBorder}`,
                  boxShadow: "0 16px 42px rgba(0,0,0,0.48)",
                  opacity: sp,
                  transform: `translateY(${interpolate(sp, [0, 1], [30, 0])}px)`,
                }}
              >
                <div
                  style={{
                    width: 68,
                    height: 68,
                    minWidth: 68,
                    borderRadius: 20,
                    background: `linear-gradient(135deg, ${theme.accent}, ${theme.accentSecondary})`,
                    color: "#ffffff",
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

  // 4. KUIZ — Pentas trofi penuh skrin di atas, soalan & pilihan A/B terapung di bawah
  const renderKuiz = () => {
    const revealAt = scene.revealFrame ?? Math.floor(dur * 0.56);
    const revealed = frame >= revealAt;
    const timerProgress = interpolate(frame, [10, revealAt], [100, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const jawapanUpper = (scene.jawapan || "A").toString().trim().toUpperCase();
    const isACorrect = jawapanUpper.startsWith("A");
    const revealSp = spring({
      frame: Math.max(0, frame - revealAt),
      fps,
      config: { damping: 12, stiffness: 210 },
    });
    const burst = interpolate(frame, [revealAt, revealAt + 28], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    const renderConfetti = () => {
      if (!revealed || burst >= 1) return null;
      return (
        <svg
          width="240"
          height="240"
          viewBox="-120 -120 240 240"
          style={{ position: "absolute", right: -20, top: -40, pointerEvents: "none", zIndex: 25 }}
        >
          {CONFETTI_ANGLES.map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const dist = 24 + burst * 88;
            const colors = [theme.highlight, "#34d399", theme.accentSecondary, "#fb7185", "#ffffff"];
            return (
              <circle
                key={deg}
                cx={Math.cos(rad) * dist}
                cy={Math.sin(rad) * dist}
                r={8 * (1 - burst * 0.6)}
                fill={colors[idx % colors.length]}
                opacity={1 - burst}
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
        config: { damping: 14, stiffness: 170 },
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
            background: win ? "rgba(6, 95, 70, 0.92)" : "rgba(9, 14, 34, 0.82)",
            backdropFilter: "blur(14px)",
            border: win ? "4px solid #34d399" : `2.5px solid ${theme.cardBorder}`,
            boxShadow: win ? "0 20px 52px rgba(16, 185, 129, 0.5)" : "0 16px 38px rgba(0,0,0,0.48)",
            opacity: lose ? 0.36 : sp,
            transform: win
              ? `scale(${interpolate(revealSp, [0, 1], [1, 1.04])})`
              : `translateY(${interpolate(sp, [0, 1], [24, 0])}px)`,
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
        <div>
          {renderTag()}
          {renderHeadline(62, 240, false)}
        </div>

        <div
          style={{
            width: "100%",
            height: 16,
            borderRadius: 999,
            background: "rgba(255,255,255,0.20)",
            overflow: "hidden",
            marginTop: 4,
          }}
        >
          <div
            style={{
              width: `${revealed ? 100 : timerProgress}%`,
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

  // 5. GRAFIK — Gambar potret/tangkap layar penuh skrin (edge-to-edge) atau slaid landskap lebar tanpa kotak kosong
  const renderGrafik = () => {
    if (!artSrc) {
      return scene.isi && scene.isi.length > 0 ? renderPoin() : renderHook();
    }

    const isLandscape = Boolean(
      scene.gambarWidth && scene.gambarHeight && scene.gambarWidth > scene.gambarHeight * 1.08
    );

    if (!isLandscape) {
      // POTRET (Tangkap layar telefon / infografik menegak): Penuh skrin 1080x1920!
      const portraitZoom = interpolate(frame, [0, dur], [1.0, 1.045], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const portraitPanY = interpolate(frame, [0, dur], [0, -14], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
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
              objectPosition: "50% 45%",
              transform: `scale(${portraitZoom}) translateY(${portraitPanY}px)`,
            }}
          />
          {/* Kecerunan gelap halus hanya di zon bawah untuk tajuk & sarikata supaya 80% skrin aplikasi tajam 100% */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(6,10,24,0.18) 0%, rgba(6,10,24,0.0) 14%, rgba(6,10,24,0.0) 64%, rgba(6,10,24,0.78) 82%, rgba(4,7,18,0.96) 100%)",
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
              paddingBottom: 275,
              paddingLeft: 52,
              paddingRight: 52,
              gap: 10,
              zIndex: 10,
            }}
          >
            {scene.tajukSkrin ? (
              <div
                style={{
                  display: "inline-flex",
                  flexDirection: "column",
                  alignItems: "center",
                  padding: "16px 32px",
                  borderRadius: 28,
                  background: "rgba(6, 10, 26, 0.72)",
                  backdropFilter: "blur(12px)",
                  border: "1.5px solid rgba(255,255,255,0.22)",
                  boxShadow: "0 16px 44px rgba(0,0,0,0.52)",
                  transform: `translateY(${enterY}px)`,
                }}
              >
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
              </div>
            ) : null}
          </div>
        </div>
      );
    }

    // LANDSKAP (Google Slides 16:9 / PDF mendatar): Latar kabur penuh + kad slaid lebar tajam
    const cardSp = spring({
      frame: Math.max(0, frame - 4),
      fps,
      config: { damping: 14, stiffness: 150, mass: 0.9 },
    });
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
              transform: `scale(${interpolate(cardSp, [0, 1], [0.95, 1])})`,
            }}
          >
            <Img
              src={artSrc}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: `scale(${kbScale}) translateX(${kbPanX * 0.4}px)`,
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
      frame: Math.max(0, frame - 8),
      fps,
      config: { damping: 14, stiffness: 170 },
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
              background: "rgba(9, 14, 34, 0.72)",
              backdropFilter: "blur(12px)",
              border: "1.5px solid rgba(255,255,255,0.22)",
              fontSize: 34,
              fontWeight: 700,
              lineHeight: 1.34,
              color: "#f1f5f9",
              maxWidth: 920,
              opacity: subSp,
              transform: `translateY(${interpolate(subSp, [0, 1], [20, 0])}px)`,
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
        zIndex: 10,
      }}
    >
      {renderFullScreenArtwork(scrimLevel)}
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
