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
  totalScenes,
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
  const enterY = interpolate(enter, [0, 1], [42, 0]);
  const enterScale = interpolate(enter, [0, 1], [0.94, 1]);

  const fadeIn = interpolate(frame, [0, 7], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(frame, [dur - 8, dur], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sceneOpacity = Math.min(fadeIn, fadeOut);

  const badgePop = spring({
    frame: Math.max(0, frame - 2),
    fps,
    config: { damping: 13, stiffness: 210 },
  });

  const renderAnimatedUnderline = (width = 320, delay = 6) => {
    const strokeLen = width + 40;
    const drawOffset = interpolate(frame, [delay, delay + 20], [strokeLen, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const gradId = `ul-grad-${index}-${scene.jenis}`;
    return (
      <svg
        width={width}
        height="22"
        viewBox={`0 0 ${width} 22`}
        style={{ display: "block", marginTop: 10, overflow: "visible" }}
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={theme.accentSecondary} />
            <stop offset="55%" stopColor={theme.accent} />
            <stop offset="100%" stopColor={theme.highlight} />
          </linearGradient>
        </defs>
        <path
          d={`M 4 14 Q ${width * 0.45} 3, ${width - 4} 12`}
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

  const renderHighlighterSweep = (text: string, delay = 10) => {
    const sweepPct = interpolate(frame, [delay, delay + 18], [0, 100], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <div
        style={{
          position: "relative",
          padding: "24px 30px 24px 34px",
          borderRadius: 24,
          background: "rgba(9, 14, 34, 0.72)",
          border: `2px solid ${theme.cardBorder}`,
          overflow: "hidden",
        }}
      >
        {/* Jalur neon kiri */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: 8,
            background: `linear-gradient(180deg, ${theme.highlight}, ${theme.accentSecondary})`,
          }}
        />
        {/* Sapuan penanda (highlighter) lembut */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            width: `${sweepPct}%`,
            background: `linear-gradient(90deg, ${theme.accentSoft}, rgba(253,224,71,0.10))`,
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "relative",
            color: "#f8fafc",
            fontSize: 38,
            fontWeight: 700,
            lineHeight: 1.35,
          }}
        >
          {text}
        </div>
      </div>
    );
  };

  const renderBadge = (extraTag?: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", marginBottom: 20 }}>
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 12,
          padding: "11px 24px",
          borderRadius: 999,
          background: theme.badgeBg,
          border: `2px solid ${theme.badgeBorder}`,
          color: theme.accentText,
          fontSize: 26,
          fontWeight: 800,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          transform: `scale(${interpolate(badgePop, [0, 1], [0.84, 1])})`,
          boxShadow: `0 8px 24px ${theme.orbA}`,
        }}
      >
        <span style={{ fontSize: 28 }}>{scene.ikon || "✨"}</span>
        <span>{scene.lencana || `BABAK ${index + 1}/${totalScenes}`}</span>
      </div>
      {extraTag ? (
        <div
          style={{
            padding: "9px 18px",
            borderRadius: 999,
            background: "rgba(255,255,255,0.08)",
            border: "1.5px solid rgba(255,255,255,0.20)",
            color: theme.highlight,
            fontSize: 21,
            fontWeight: 800,
            letterSpacing: "0.05em",
            textTransform: "uppercase",
            opacity: badgePop,
          }}
        >
          {extraTag}
        </div>
      ) : null}
    </div>
  );

  const renderTitle = (size = 74, underlineWidth = 280) => (
    <div>
      <h1
        style={{
          margin: 0,
          fontSize: size,
          fontWeight: 800,
          lineHeight: 1.1,
          letterSpacing: "-0.03em",
          color: "#ffffff",
          textShadow: "0 10px 34px rgba(0,0,0,0.45)",
          transform: `translateY(${enterY}px)`,
        }}
      >
        {scene.tajukSkrin}
      </h1>
      {underlineWidth > 0 ? renderAnimatedUnderline(underlineWidth) : null}
    </div>
  );

  const renderHook = () => {
    const iconFloat = Math.sin(frame / 13) * 8;
    const pulseRing = 1 + Math.sin(frame / 12) * 0.08;
    const orbitAngle = (frame * 3.2 * Math.PI) / 180;
    const orbitX = Math.cos(orbitAngle) * 88;
    const orbitY = Math.sin(orbitAngle) * 88;

    const bentoItems = [
      { icon: "⚡", label: "Padat" },
      { icon: "🎯", label: "Tepat DBP" },
      { icon: "📌", label: "Simpan" },
    ];

    return (
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          height: "100%",
          borderRadius: 42,
          padding: "54px 48px 46px 48px",
          background: theme.cardGradient,
          border: `2.5px solid ${theme.cardBorder}`,
          boxShadow: `0 30px 80px rgba(0,0,0,0.52), 0 0 60px ${theme.orbA}`,
          overflow: "hidden",
          transform: `scale(${enterScale})`,
        }}
      >
        {/* Jalur neon atas */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 10,
            background: `linear-gradient(90deg, ${theme.accent}, ${theme.accentSecondary}, ${theme.highlight})`,
          }}
        />
        {/* Kilauan bucu dalam */}
        <div
          style={{
            position: "absolute",
            top: -90,
            right: -90,
            width: 340,
            height: 340,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${theme.orbB} 0%, transparent 70%)`,
            opacity: 0.45,
            pointerEvents: "none",
          }}
        />

        {/* Bahagian atas: Medallion ikon berorbit */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ position: "relative", width: 168, height: 168, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: "50%",
                border: `2.5px dashed ${theme.accentSecondary}`,
                opacity: 0.55,
                transform: `scale(${pulseRing}) rotate(${frame * 0.7}deg)`,
              }}
            />
            <div
              style={{
                position: "absolute",
                width: 18,
                height: 18,
                borderRadius: "50%",
                background: theme.highlight,
                boxShadow: `0 0 18px ${theme.highlight}`,
                transform: `translate(${orbitX}px, ${orbitY}px)`,
              }}
            />
            <div
              style={{
                width: 142,
                height: 142,
                borderRadius: 40,
                background: `linear-gradient(135deg, ${theme.accent}, ${theme.accentSecondary})`,
                border: `3px solid rgba(255,255,255,0.45)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 74,
                transform: `translateY(${iconFloat}px)`,
                boxShadow: `0 20px 52px ${theme.glowStrong}`,
              }}
            >
              {scene.ikon || "⚡"}
            </div>
          </div>

          <div
            style={{
              textAlign: "right",
              padding: "16px 24px",
              borderRadius: 24,
              background: "rgba(255,255,255,0.06)",
              border: "1.5px solid rgba(255,255,255,0.16)",
            }}
          >
            <div style={{ fontSize: 20, fontWeight: 700, color: theme.accentText, letterSpacing: "0.08em" }}>
              MODUL PANTAS
            </div>
            <div style={{ fontSize: 40, fontWeight: 900, color: theme.highlight, marginTop: 4 }}>
              &lt; 60 SAAT
            </div>
          </div>
        </div>

        {/* Bahagian tengah: Lencana, tajuk besar, garis marker & subteks */}
        <div style={{ display: "flex", flexDirection: "column", gap: 26, margin: "24px 0" }}>
          {renderBadge("FOKUS < 60 SAAT")}
          {renderTitle(78, 340)}
          {scene.subteks ? renderHighlighterSweep(scene.subteks, 12) : null}
        </div>

        {/* Baris 3-cip Bento bawah */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
          {bentoItems.map((chip, ci) => {
            const sp = spring({
              frame: Math.max(0, frame - (14 + ci * 6)),
              fps,
              config: { damping: 14, stiffness: 180 },
            });
            return (
              <div
                key={chip.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 10,
                  padding: "20px 16px",
                  borderRadius: 22,
                  background: "rgba(255,255,255,0.07)",
                  border: `1.5px solid ${theme.cardBorder}`,
                  fontSize: 28,
                  fontWeight: 800,
                  color: "#f8fafc",
                  opacity: sp,
                  transform: `translateY(${interpolate(sp, [0, 1], [24, 0])}px)`,
                }}
              >
                <span style={{ fontSize: 30 }}>{chip.icon}</span>
                <span>{chip.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderBanding = () => {
    const salahSpring = spring({
      frame: Math.max(0, frame - 6),
      fps,
      config: { damping: 14, stiffness: 165 },
    });
    const vsSpring = spring({
      frame: Math.max(0, frame - 16),
      fps,
      config: { damping: 11, stiffness: 220 },
    });
    const betulSpring = spring({
      frame: Math.max(0, frame - 24),
      fps,
      config: { damping: 13, stiffness: 165 },
    });
    const strikePct = interpolate(frame, [18, 34], [0, 100], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const betulGlow = 0.28 + Math.sin(frame / 10) * 0.1;

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          height: "100%",
          gap: 18,
        }}
      >
        <div>
          {renderBadge("BANDING & BEZA")}
          {renderTitle(66, 300)}
        </div>

        <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 36, flex: 1, justifyContent: "center" }}>
          {/* Kad SALAH */}
          <div
            style={{
              position: "relative",
              borderRadius: 34,
              padding: "38px 36px",
              background: "linear-gradient(145deg, rgba(136, 19, 55, 0.72) 0%, rgba(69, 10, 20, 0.86) 100%)",
              border: "3px solid rgba(251, 113, 133, 0.78)",
              boxShadow: "0 22px 54px rgba(244, 63, 94, 0.24)",
              opacity: salahSpring,
              transform: `translateX(${interpolate(salahSpring, [0, 1], [-46, 0])}px)`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "8px 20px",
                  borderRadius: 999,
                  background: "rgba(244, 63, 94, 0.28)",
                  border: "1.5px solid #fb7185",
                  fontSize: 24,
                  fontWeight: 800,
                  color: "#fecdd3",
                  letterSpacing: "0.06em",
                }}
              >
                ❌ ELAKKAN (SALAH)
              </div>
              <span style={{ fontSize: 42 }}>🚫</span>
            </div>

            <div style={{ position: "relative", display: "inline-block", width: "100%" }}>
              <div
                style={{
                  fontSize: 48,
                  fontWeight: 800,
                  color: "#fff1f2",
                  lineHeight: 1.28,
                }}
              >
                {scene.salah || "-"}
              </div>
              {/* Bar pangkah/garisan potong merah beranimasi */}
              <svg
                width="100%"
                height="12"
                viewBox="0 0 600 12"
                preserveAspectRatio="none"
                style={{
                  position: "absolute",
                  left: 0,
                  top: "52%",
                  transform: "translateY(-50%)",
                  pointerEvents: "none",
                }}
              >
                <line
                  x1="0"
                  y1="6"
                  x2={6 * strikePct}
                  y2="6"
                  stroke="#fb7185"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          {/* Lencana VS tengah */}
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              zIndex: 15,
              width: 98,
              height: 98,
              borderRadius: "50%",
              background: `linear-gradient(135deg, ${theme.highlight}, #fb923c)`,
              color: "#090d1f",
              border: "5px solid #0b1026",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 34,
              fontWeight: 900,
              letterSpacing: "0.04em",
              boxShadow: `0 12px 36px rgba(253, 224, 71, 0.55)`,
              transform: `translate(-50%, -50%) scale(${vsSpring}) rotate(${interpolate(vsSpring, [0, 1], [-20, 0])}deg)`,
            }}
          >
            VS
          </div>

          {/* Kad BETUL */}
          <div
            style={{
              position: "relative",
              borderRadius: 34,
              padding: "38px 36px",
              background: "linear-gradient(145deg, rgba(6, 95, 70, 0.78) 0%, rgba(4, 47, 46, 0.90) 100%)",
              border: "3.5px solid rgba(52, 211, 153, 0.92)",
              boxShadow: `0 24px 60px rgba(16, 185, 129, ${betulGlow}), 0 0 32px rgba(52, 211, 153, 0.25)`,
              opacity: betulSpring,
              transform: `translateX(${interpolate(betulSpring, [0, 1], [46, 0])}px) scale(${interpolate(betulSpring, [0, 1], [0.95, 1])})`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "8px 20px",
                  borderRadius: 999,
                  background: "rgba(16, 185, 129, 0.34)",
                  border: "1.5px solid #6ee7b7",
                  fontSize: 24,
                  fontWeight: 800,
                  color: "#d1fae5",
                  letterSpacing: "0.06em",
                }}
              >
                ✅ GUNAKAN (BETUL)
              </div>
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: "50%",
                  background: "#10b981",
                  color: "#ffffff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 34,
                  fontWeight: 900,
                  boxShadow: "0 0 24px rgba(52, 211, 153, 0.65)",
                }}
              >
                ✓
              </div>
            </div>
            <div
              style={{
                fontSize: 52,
                fontWeight: 800,
                color: "#ecfdf5",
                lineHeight: 1.26,
              }}
            >
              {scene.betul || "-"}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderPoin = () => {
    const items = scene.isi && scene.isi.length > 0 ? scene.isi.slice(0, 4) : [];
    const staggerStep = Math.max(9, Math.min(20, Math.floor((dur * 0.44) / Math.max(1, items.length))));
    const lineHeightPct = interpolate(frame, [6, 14 + items.length * staggerStep], [0, 100], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          height: "100%",
          gap: 28,
        }}
      >
        <div>
          {renderBadge(`${items.length} POIN UTAMA`)}
          {renderTitle(66, 300)}
        </div>

        <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 24, marginTop: 10 }}>
          {/* Garisan garis masa menegak bercahaya */}
          {items.length > 1 ? (
            <div
              style={{
                position: "absolute",
                left: 44,
                top: 44,
                bottom: 44,
                width: 6,
                borderRadius: 999,
                background: "rgba(255,255,255,0.10)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: `${lineHeightPct}%`,
                  borderRadius: 999,
                  background: `linear-gradient(180deg, ${theme.accentSecondary}, ${theme.accent}, ${theme.highlight})`,
                  boxShadow: `0 0 14px ${theme.accentSecondary}`,
                }}
              />
            </div>
          ) : null}

          {items.map((item, i) => {
            const sp = spring({
              frame: Math.max(0, frame - (8 + i * staggerStep)),
              fps,
              config: { damping: 14, stiffness: 165 },
            });
            return (
              <div
                key={i}
                style={{
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  gap: 26,
                  padding: "30px 30px 30px 24px",
                  borderRadius: 30,
                  background: theme.cardGradient,
                  border: `2px solid ${theme.cardBorder}`,
                  boxShadow: `0 18px 44px rgba(0,0,0,0.42)`,
                  overflow: "hidden",
                  opacity: sp,
                  transform: `translateY(${interpolate(sp, [0, 1], [34, 0])}px) scale(${interpolate(sp, [0, 1], [0.95, 1])})`,
                }}
              >
                {/* Jalur aksen kiri kad */}
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 18,
                    bottom: 18,
                    width: 6,
                    borderRadius: 999,
                    background: i % 2 === 0 ? theme.accentSecondary : theme.highlight,
                  }}
                />
                <div
                  style={{
                    width: 78,
                    height: 78,
                    minWidth: 78,
                    borderRadius: 24,
                    background: `linear-gradient(135deg, ${theme.accent}, ${theme.accentSecondary})`,
                    color: "#ffffff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 32,
                    fontWeight: 900,
                    letterSpacing: "-0.02em",
                    boxShadow: `0 10px 28px ${theme.glowStrong}`,
                    zIndex: 2,
                  }}
                >
                  {String(i + 1).padStart(2, "0")}
                </div>
                <div
                  style={{
                    fontSize: 38,
                    fontWeight: 700,
                    color: "#f8fafc",
                    lineHeight: 1.3,
                  }}
                >
                  {item}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderKuiz = () => {
    const revealAt = scene.revealFrame ?? Math.floor(dur * 0.56);
    const revealed = frame >= revealAt;
    const timerProgress = interpolate(frame, [10, revealAt], [100, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    const remainFrames = Math.max(0, revealAt - frame);
    const countdownSec = Math.min(3, Math.max(1, Math.ceil((remainFrames / Math.max(1, revealAt - 10)) * 3)));

    const jawapanUpper = (scene.jawapan || "A").toString().trim().toUpperCase();
    const isACorrect = jawapanUpper.startsWith("A");
    const revealSpring = spring({
      frame: Math.max(0, frame - revealAt),
      fps,
      config: { damping: 12, stiffness: 210 },
    });
    const burstProgress = interpolate(frame, [revealAt, revealAt + 28], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    const renderConfetti = () => {
      if (!revealed || burstProgress >= 1) return null;
      return (
        <svg
          width="260"
          height="260"
          viewBox="-130 -130 260 260"
          style={{
            position: "absolute",
            right: -30,
            top: -50,
            pointerEvents: "none",
            zIndex: 25,
          }}
        >
          {CONFETTI_ANGLES.map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const dist = 26 + burstProgress * 92;
            const cx = Math.cos(rad) * dist;
            const cy = Math.sin(rad) * dist;
            const colors = [theme.highlight, "#34d399", theme.accentSecondary, "#fb7185", "#ffffff"];
            return (
              <circle
                key={deg}
                cx={cx}
                cy={cy}
                r={8 * (1 - burstProgress * 0.6)}
                fill={colors[idx % colors.length]}
                opacity={1 - burstProgress}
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
      const highlightCorrect = revealed && isCorrect;
      const dimWrong = revealed && !isCorrect;

      return (
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            gap: 24,
            padding: "32px 32px",
            borderRadius: 30,
            background: highlightCorrect
              ? "linear-gradient(145deg, rgba(6, 95, 70, 0.90) 0%, rgba(4, 47, 46, 0.94) 100%)"
              : theme.cardGradient,
            border: highlightCorrect
              ? "4px solid #34d399"
              : `2.5px solid ${theme.cardBorder}`,
            boxShadow: highlightCorrect
              ? "0 24px 58px rgba(16, 185, 129, 0.52), 0 0 36px rgba(52, 211, 153, 0.36)"
              : "0 16px 38px rgba(0,0,0,0.38)",
            opacity: dimWrong ? 0.38 : sp,
            transform: highlightCorrect
              ? `scale(${interpolate(revealSpring, [0, 1], [1, 1.04])})`
              : `translateY(${interpolate(sp, [0, 1], [28, 0])}px)`,
          }}
        >
          {highlightCorrect ? renderConfetti() : null}
          <div
            style={{
              width: 78,
              height: 78,
              minWidth: 78,
              borderRadius: 24,
              background: highlightCorrect
                ? "linear-gradient(135deg, #10b981, #34d399)"
                : `linear-gradient(135deg, ${theme.accent}, ${theme.accentSecondary})`,
              border: `2px solid ${highlightCorrect ? "#a7f3d0" : theme.badgeBorder}`,
              color: "#ffffff",
              fontSize: 38,
              fontWeight: 900,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: highlightCorrect ? "0 0 24px rgba(52,211,153,0.65)" : `0 8px 20px ${theme.orbA}`,
            }}
          >
            {highlightCorrect ? "✓" : label}
          </div>
          <div
            style={{
              fontSize: 42,
              fontWeight: 800,
              color: highlightCorrect ? "#ecfdf5" : "#ffffff",
              lineHeight: 1.24,
              flex: 1,
            }}
          >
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
          justifyContent: "center",
          height: "100%",
          gap: 26,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
          {renderBadge("UJI MINDA PANTAS")}
          <div
            style={{
              marginBottom: 20,
              padding: "10px 24px",
              borderRadius: 999,
              background: revealed ? "#10b981" : theme.pillBg,
              color: revealed ? "#ffffff" : theme.pillText,
              fontSize: 28,
              fontWeight: 900,
              letterSpacing: "0.04em",
              boxShadow: revealed
                ? "0 0 26px rgba(16,185,129,0.55)"
                : `0 0 26px rgba(253,224,71,0.45)`,
            }}
          >
            {revealed ? "JAWAPAN!" : `⏱ ${countdownSec}`}
          </div>
        </div>

        {/* Bingkai soalan menonjol */}
        <div
          style={{
            borderRadius: 34,
            padding: "36px 38px",
            background: theme.cardGradient,
            border: `2.5px solid ${theme.badgeBorder}`,
            boxShadow: `0 22px 54px rgba(0,0,0,0.44), 0 0 40px ${theme.orbA}`,
          }}
        >
          {renderTitle(60, 260)}
        </div>

        {/* Bar pemasa kuiz */}
        <div
          style={{
            width: "100%",
            height: 20,
            borderRadius: 999,
            background: "rgba(255,255,255,0.12)",
            overflow: "hidden",
            border: "1.5px solid rgba(255,255,255,0.15)",
          }}
        >
          <div
            style={{
              width: `${revealed ? 100 : timerProgress}%`,
              height: "100%",
              borderRadius: 999,
              background: revealed
                ? "linear-gradient(90deg, #10b981, #34d399)"
                : `linear-gradient(90deg, ${theme.accentSecondary}, ${theme.accent}, ${theme.highlight})`,
              boxShadow: revealed ? "0 0 18px #34d399" : `0 0 16px ${theme.highlight}`,
            }}
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {renderOption("A", scene.pilihanA || "Pilihan A", isACorrect, 8)}
          {renderOption("B", scene.pilihanB || "Pilihan B", !isACorrect, 15)}
        </div>

        <div
          style={{
            textAlign: "center",
            padding: "16px 24px",
            borderRadius: 20,
            background: revealed ? "rgba(6, 78, 59, 0.55)" : "rgba(255,255,255,0.06)",
            border: revealed ? "1.5px solid #34d399" : "1.5px solid rgba(255,255,255,0.12)",
            fontSize: 32,
            fontWeight: 800,
            color: revealed ? "#a7f3d0" : theme.highlight,
          }}
        >
          {revealed
            ? `✅ Jawapan tepat ialah ${isACorrect ? "A" : "B"}!`
            : "🤔 Pilih jawapan anda sebelum masa tamat..."}
        </div>
      </div>
    );
  };

  const renderGrafik = () => {
    const imgSrc = scene.gambarFile
      ? staticFile(scene.gambarFile)
      : scene.gambarUrl || "";

    if (!imgSrc) {
      return scene.isi && scene.isi.length > 0 ? renderPoin() : renderHook();
    }

    const cardSp = spring({
      frame: Math.max(0, frame - 4),
      fps,
      config: { damping: 14, stiffness: 150, mass: 0.9 },
    });
    const kbScale = interpolate(frame, [0, dur], [1.0, 1.07], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const kbDirection = index % 2 === 0 ? 1 : -1;
    const kbPanX = interpolate(frame, [0, dur], [-8 * kbDirection, 8 * kbDirection], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const glossX = interpolate(frame, [0, dur], [-40, 140], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          height: "100%",
          gap: 24,
        }}
      >
        <div>
          {renderBadge("VISUAL SLAID")}
          {scene.tajukSkrin ? renderTitle(54, 240) : null}
        </div>

        {/* Bingkai tetingkap studio */}
        <div
          style={{
            borderRadius: 34,
            overflow: "hidden",
            background: theme.cardGradient,
            border: `3px solid ${theme.badgeBorder}`,
            boxShadow: `0 28px 72px rgba(0,0,0,0.56), 0 0 48px ${theme.orbA}`,
            opacity: cardSp,
            transform: `translateY(${interpolate(cardSp, [0, 1], [34, 0])}px) scale(${interpolate(cardSp, [0, 1], [0.95, 1])})`,
          }}
        >
          {/* Bar atas tetingkap */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "16px 24px",
              background: "rgba(6, 10, 26, 0.85)",
              borderBottom: `1.5px solid ${theme.cardBorder}`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ width: 15, height: 15, borderRadius: "50%", background: "#fb7185" }} />
              <span style={{ width: 15, height: 15, borderRadius: "50%", background: "#facc15" }} />
              <span style={{ width: 15, height: 15, borderRadius: "50%", background: "#34d399" }} />
              <span style={{ marginLeft: 12, fontSize: 21, fontWeight: 800, color: theme.accentText, letterSpacing: "0.08em" }}>
                PAPARAN GRAFIK
              </span>
            </div>
            {scene.halamanPdf ? (
              <div
                style={{
                  padding: "6px 18px",
                  borderRadius: 999,
                  background: theme.badgeBg,
                  border: `1.5px solid ${theme.badgeBorder}`,
                  color: theme.highlight,
                  fontSize: 20,
                  fontWeight: 800,
                }}
              >
                SLAID {scene.halamanPdf}
              </div>
            ) : null}
          </div>

          {/* Kawasan gambar 680px dengan Ken Burns & kilauan pepenjuru */}
          <div
            style={{
              position: "relative",
              width: "100%",
              height: 680,
              overflow: "hidden",
              background: "rgba(9, 13, 28, 0.94)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Img
              src={imgSrc}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
                transform: `scale(${kbScale}) translateX(${kbPanX}px)`,
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: `linear-gradient(115deg, transparent 35%, rgba(255,255,255,0.08) 50%, transparent 65%)`,
                transform: `translateX(${glossX}%)`,
                pointerEvents: "none",
              }}
            />
          </div>
        </div>

        {scene.subteks ? renderHighlighterSweep(scene.subteks, 12) : null}
      </div>
    );
  };

  const renderCta = () => {
    const pulse = 1 + Math.sin(frame / 10) * 0.035;
    const cardSp = spring({
      frame: Math.max(0, frame - 5),
      fps,
      config: { damping: 13, stiffness: 160 },
    });
    const actions = [
      { icon: "❤️", label: "Suka" },
      { icon: "🔖", label: "Simpan" },
      { icon: "📤", label: "Kongsi" },
    ];

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          height: "100%",
          gap: 30,
        }}
      >
        {renderBadge("LANGKAH SETERUSNYA")}
        {/* Bingkai bergradien bercahaya */}
        <div
          style={{
            width: "100%",
            padding: 4,
            borderRadius: 42,
            background: `linear-gradient(135deg, ${theme.accent}, ${theme.accentSecondary}, ${theme.highlight})`,
            boxShadow: `0 28px 80px ${theme.glowStrong}`,
            transform: `scale(${interpolate(cardSp, [0, 1], [0.9, 1])})`,
          }}
        >
          <div
            style={{
              width: "100%",
              padding: "56px 44px",
              borderRadius: 38,
              background: theme.cardGradient,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <div
              style={{
                width: 146,
                height: 146,
                borderRadius: "50%",
                background: `linear-gradient(135deg, ${theme.accent}, ${theme.accentSecondary})`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 74,
                marginBottom: 28,
                transform: `translateY(${Math.sin(frame / 12) * 8}px)`,
                boxShadow: `0 20px 54px ${theme.glowStrong}`,
              }}
            >
              {scene.ikon || "🚀"}
            </div>
            <h1
              style={{
                margin: 0,
                fontSize: 70,
                fontWeight: 900,
                lineHeight: 1.12,
                letterSpacing: "-0.03em",
                color: "#ffffff",
              }}
            >
              {scene.tajukSkrin}
            </h1>
            {renderAnimatedUnderline(280, 10)}
            {scene.subteks ? (
              <p
                style={{
                  margin: "24px 0 0 0",
                  fontSize: 36,
                  fontWeight: 600,
                  lineHeight: 1.38,
                  color: "#e2e8f0",
                }}
              >
                {scene.subteks}
              </p>
            ) : null}
            <div
              style={{
                marginTop: 40,
                display: "inline-flex",
                alignItems: "center",
                gap: 16,
                padding: "24px 48px",
                borderRadius: 999,
                background: `linear-gradient(90deg, ${theme.accent}, ${theme.accentSecondary})`,
                color: "#ffffff",
                fontSize: 36,
                fontWeight: 900,
                transform: `scale(${pulse})`,
                boxShadow: `0 16px 44px ${theme.glowStrong}`,
              }}
            >
              <span>Simpan &amp; Kongsi</span>
              <span>→</span>
            </div>
          </div>
        </div>

        {/* 3 Pil tindakan TikTok */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 18, width: "100%" }}>
          {actions.map((act, ai) => {
            const sp = spring({
              frame: Math.max(0, frame - (14 + ai * 7)),
              fps,
              config: { damping: 13, stiffness: 190 },
            });
            return (
              <div
                key={act.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 12,
                  padding: "22px 18px",
                  borderRadius: 24,
                  background: "rgba(9, 14, 34, 0.80)",
                  border: `2px solid ${theme.cardBorder}`,
                  fontSize: 30,
                  fontWeight: 800,
                  color: "#f8fafc",
                  opacity: sp,
                  transform: `translateY(${interpolate(sp, [0, 1], [24, 0])}px)`,
                }}
              >
                <span style={{ fontSize: 32 }}>{act.icon}</span>
                <span>{act.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        fontFamily: FONT_FAMILY,
        opacity: sceneOpacity,
        paddingTop: 150,
        paddingRight: 88,
        paddingLeft: 64,
        paddingBottom: 375,
        display: "flex",
        flexDirection: "column",
        zIndex: 10,
      }}
    >
      {scene.jenis === "HOOK" && renderHook()}
      {scene.jenis === "BANDING" && renderBanding()}
      {scene.jenis === "POIN" && renderPoin()}
      {scene.jenis === "KUIZ" && renderKuiz()}
      {scene.jenis === "GRAFIK" && renderGrafik()}
      {scene.jenis === "CTA" && renderCta()}
    </div>
  );
};
