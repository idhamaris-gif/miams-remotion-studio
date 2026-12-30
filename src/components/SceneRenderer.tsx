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
    config: { damping: 14, stiffness: 160, mass: 0.8 },
  });
  const enterY = interpolate(enter, [0, 1], [44, 0]);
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
    config: { damping: 13, stiffness: 200 },
  });

  const renderBadge = () => (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 12,
        padding: "12px 24px",
        borderRadius: 999,
        background: theme.badgeBg,
        border: `2px solid ${theme.badgeBorder}`,
        color: theme.accentText,
        fontSize: 28,
        fontWeight: 800,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        transform: `scale(${interpolate(badgePop, [0, 1], [0.85, 1])})`,
        marginBottom: 28,
      }}
    >
      <span style={{ fontSize: 30 }}>{scene.ikon || "✨"}</span>
      <span>{scene.lencana || `BABAK ${index + 1}/${totalScenes}`}</span>
    </div>
  );

  const renderTitle = (size = 76) => (
    <h1
      style={{
        margin: 0,
        fontSize: size,
        fontWeight: 800,
        lineHeight: 1.12,
        letterSpacing: "-0.03em",
        color: "#ffffff",
        textShadow: "0 8px 30px rgba(0,0,0,0.4)",
        transform: `translateY(${enterY}px)`,
      }}
    >
      {scene.tajukSkrin}
    </h1>
  );

  const renderHook = () => {
    const iconFloat = Math.sin(frame / 14) * 10;
    const subSpring = spring({
      frame: Math.max(0, frame - 10),
      fps,
      config: { damping: 14, stiffness: 150 },
    });

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "center",
          height: "100%",
          gap: 20,
        }}
      >
        <div
          style={{
            width: 132,
            height: 132,
            borderRadius: 36,
            background: theme.accentSoft,
            border: `2px solid ${theme.badgeBorder}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 70,
            transform: `translateY(${iconFloat}px) scale(${enterScale})`,
            boxShadow: `0 18px 50px ${theme.orbA}`,
            marginBottom: 12,
          }}
        >
          {scene.ikon || "⚡"}
        </div>
        {renderBadge()}
        {renderTitle(82)}
        {scene.subteks ? (
          <div
            style={{
              marginTop: 14,
              padding: "22px 28px",
              borderRadius: 24,
              background: theme.cardBg,
              border: `2px solid ${theme.cardBorder}`,
              color: "#e2e8f0",
              fontSize: 38,
              fontWeight: 600,
              lineHeight: 1.35,
              maxWidth: "100%",
              opacity: subSpring,
              transform: `translateY(${interpolate(subSpring, [0, 1], [28, 0])}px)`,
            }}
          >
            {scene.subteks}
          </div>
        ) : null}
      </div>
    );
  };

  const renderBanding = () => {
    const salahSpring = spring({
      frame: Math.max(0, frame - 8),
      fps,
      config: { damping: 14, stiffness: 165 },
    });
    const betulSpring = spring({
      frame: Math.max(0, frame - 26),
      fps,
      config: { damping: 13, stiffness: 165 },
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
          {renderBadge()}
          {renderTitle(66)}
        </div>

        <div
          style={{
            marginTop: 12,
            borderRadius: 28,
            padding: "30px 32px",
            background: "rgba(127, 29, 29, 0.50)",
            border: "2.5px solid rgba(251, 113, 133, 0.65)",
            boxShadow: "0 18px 44px rgba(0, 0, 0, 0.35)",
            opacity: salahSpring,
            transform: `translateX(${interpolate(salahSpring, [0, 1], [-40, 0])}px)`,
          }}
        >
          <div
            style={{
              fontSize: 28,
              fontWeight: 800,
              color: "#fda4af",
              letterSpacing: "0.08em",
              marginBottom: 12,
            }}
          >
            ❌ ELAKKAN (SALAH)
          </div>
          <div
            style={{
              fontSize: 48,
              fontWeight: 800,
              color: "#ffffff",
              lineHeight: 1.24,
              textDecoration: "line-through",
              textDecorationColor: "#fb7185",
              textDecorationThickness: 4,
            }}
          >
            {scene.salah || "-"}
          </div>
        </div>

        <div
          style={{
            borderRadius: 28,
            padding: "30px 32px",
            background: "rgba(6, 78, 59, 0.58)",
            border: "2.5px solid rgba(52, 211, 153, 0.78)",
            boxShadow: "0 18px 44px rgba(16, 185, 129, 0.25)",
            opacity: betulSpring,
            transform: `translateX(${interpolate(betulSpring, [0, 1], [40, 0])}px) scale(${interpolate(betulSpring, [0, 1], [0.95, 1])})`,
          }}
        >
          <div
            style={{
              fontSize: 28,
              fontWeight: 800,
              color: "#6ee7b7",
              letterSpacing: "0.08em",
              marginBottom: 12,
            }}
          >
            ✅ GUNAKAN (BETUL)
          </div>
          <div
            style={{
              fontSize: 52,
              fontWeight: 800,
              color: "#ecfdf5",
              lineHeight: 1.24,
            }}
          >
            {scene.betul || "-"}
          </div>
        </div>
      </div>
    );
  };

  const renderPoin = () => {
    const items = (scene.isi && scene.isi.length > 0) ? scene.isi.slice(0, 4) : [];
    const staggerStep = Math.max(10, Math.min(22, Math.floor((dur * 0.45) / Math.max(1, items.length))));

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
          {renderBadge()}
          {renderTitle(66)}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20, marginTop: 10 }}>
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
                  display: "flex",
                  alignItems: "center",
                  gap: 24,
                  padding: "26px 28px",
                  borderRadius: 26,
                  background: theme.cardBg,
                  border: `2px solid ${theme.cardBorder}`,
                  boxShadow: "0 14px 36px rgba(0,0,0,0.3)",
                  opacity: sp,
                  transform: `translateY(${interpolate(sp, [0, 1], [32, 0])}px) scale(${interpolate(sp, [0, 1], [0.95, 1])})`,
                }}
              >
                <div
                  style={{
                    width: 66,
                    height: 66,
                    minWidth: 66,
                    borderRadius: 20,
                    background: theme.accent,
                    color: "#ffffff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 34,
                    fontWeight: 800,
                    boxShadow: `0 8px 24px ${theme.orbA}`,
                  }}
                >
                  {i + 1}
                </div>
                <div
                  style={{
                    fontSize: 38,
                    fontWeight: 700,
                    color: "#f8fafc",
                    lineHeight: 1.28,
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

    const jawapanUpper = (scene.jawapan || "A").toString().trim().toUpperCase();
    const isACorrect = jawapanUpper.startsWith("A");
    const revealSpring = spring({
      frame: Math.max(0, frame - revealAt),
      fps,
      config: { damping: 12, stiffness: 200 },
    });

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
            display: "flex",
            alignItems: "center",
            gap: 22,
            padding: "28px 30px",
            borderRadius: 26,
            background: highlightCorrect
              ? "rgba(6, 78, 59, 0.80)"
              : theme.cardBg,
            border: highlightCorrect
              ? "3.5px solid #34d399"
              : `2px solid ${theme.cardBorder}`,
            boxShadow: highlightCorrect
              ? "0 20px 50px rgba(16, 185, 129, 0.42)"
              : "0 12px 30px rgba(0,0,0,0.28)",
            opacity: dimWrong ? 0.42 : sp,
            transform: highlightCorrect
              ? `scale(${interpolate(revealSpring, [0, 1], [1, 1.04])})`
              : `translateY(${interpolate(sp, [0, 1], [26, 0])}px)`,
          }}
        >
          <div
            style={{
              width: 68,
              height: 68,
              minWidth: 68,
              borderRadius: 20,
              background: highlightCorrect ? "#10b981" : theme.badgeBg,
              border: `2px solid ${highlightCorrect ? "#6ee7b7" : theme.badgeBorder}`,
              color: "#ffffff",
              fontSize: 36,
              fontWeight: 800,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {highlightCorrect ? "✓" : label}
          </div>
          <div
            style={{
              fontSize: 44,
              fontWeight: 800,
              color: highlightCorrect ? "#ecfdf5" : "#ffffff",
              lineHeight: 1.22,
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
          gap: 24,
        }}
      >
        <div>
          {renderBadge()}
          {renderTitle(66)}
        </div>

        {/* Bar pemasa kuiz */}
        <div
          style={{
            width: "100%",
            height: 16,
            borderRadius: 999,
            background: "rgba(255,255,255,0.12)",
            overflow: "hidden",
            marginTop: 4,
          }}
        >
          <div
            style={{
              width: `${timerProgress}%`,
              height: "100%",
              borderRadius: 999,
              background: revealed
                ? "#10b981"
                : `linear-gradient(90deg, ${theme.accent}, ${theme.highlight})`,
            }}
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20, marginTop: 4 }}>
          {renderOption("A", scene.pilihanA || "Pilihan A", isACorrect, 8)}
          {renderOption("B", scene.pilihanB || "Pilihan B", !isACorrect, 15)}
        </div>

        <div
          style={{
            minHeight: 60,
            fontSize: 34,
            fontWeight: 800,
            color: revealed ? "#6ee7b7" : theme.highlight,
            letterSpacing: "0.02em",
          }}
        >
          {revealed
            ? `✅ Jawapan tepat ialah ${isACorrect ? "A" : "B"}!`
            : "⏱️ Fikir dahulu sebelum masa tamat..."}
        </div>
      </div>
    );
  };

  const renderCta = () => {
    const pulse = 1 + Math.sin(frame / 10) * 0.03;
    const cardSp = spring({
      frame: Math.max(0, frame - 6),
      fps,
      config: { damping: 13, stiffness: 160 },
    });

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          height: "100%",
          gap: 28,
        }}
      >
        {renderBadge()}
        <div
          style={{
            width: "100%",
            padding: "48px 40px",
            borderRadius: 36,
            background: theme.cardBg,
            border: `2.5px solid ${theme.badgeBorder}`,
            boxShadow: `0 24px 64px ${theme.orbA}`,
            transform: `scale(${interpolate(cardSp, [0, 1], [0.9, 1])})`,
          }}
        >
          <div style={{ fontSize: 78, marginBottom: 18 }}>{scene.ikon || "🚀"}</div>
          <h1
            style={{
              margin: 0,
              fontSize: 66,
              fontWeight: 800,
              lineHeight: 1.15,
              color: "#ffffff",
            }}
          >
            {scene.tajukSkrin}
          </h1>
          {scene.subteks ? (
            <p
              style={{
                margin: "22px 0 0 0",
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
              marginTop: 36,
              display: "inline-flex",
              alignItems: "center",
              gap: 14,
              padding: "20px 38px",
              borderRadius: 999,
              background: theme.accent,
              color: "#ffffff",
              fontSize: 34,
              fontWeight: 800,
              transform: `scale(${pulse})`,
              boxShadow: `0 14px 36px ${theme.orbA}`,
            }}
          >
            <span>Simpan &amp; Kongsi</span>
            <span>→</span>
          </div>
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
    const subSpring = spring({
      frame: Math.max(0, frame - 12),
      fps,
      config: { damping: 14, stiffness: 160 },
    });

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          height: "100%",
          gap: 22,
        }}
      >
        <div>
          {renderBadge()}
          {scene.tajukSkrin ? renderTitle(56) : null}
        </div>

        <div
          style={{
            position: "relative",
            width: "100%",
            height: 620,
            borderRadius: 32,
            overflow: "hidden",
            background: "rgba(15, 23, 42, 0.88)",
            border: `3px solid ${theme.badgeBorder}`,
            boxShadow: `0 24px 64px ${theme.orbA}, 0 18px 40px rgba(0, 0, 0, 0.55)`,
            opacity: cardSp,
            transform: `translateY(${interpolate(cardSp, [0, 1], [34, 0])}px) scale(${interpolate(cardSp, [0, 1], [0.95, 1])})`,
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
          {scene.halamanPdf ? (
            <div
              style={{
                position: "absolute",
                top: 18,
                right: 18,
                padding: "8px 18px",
                borderRadius: 999,
                background: "rgba(2, 6, 23, 0.82)",
                border: `1.5px solid ${theme.badgeBorder}`,
                color: theme.accentText,
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: "0.04em",
              }}
            >
              SLAID {scene.halamanPdf}
            </div>
          ) : null}
        </div>

        {scene.subteks ? (
          <div
            style={{
              padding: "20px 26px",
              borderRadius: 24,
              background: theme.cardBg,
              border: `2px solid ${theme.cardBorder}`,
              color: "#f1f5f9",
              fontSize: 34,
              fontWeight: 600,
              lineHeight: 1.32,
              opacity: subSpring,
              transform: `translateY(${interpolate(subSpring, [0, 1], [22, 0])}px)`,
            }}
          >
            {scene.subteks}
          </div>
        ) : null}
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
        paddingTop: 140,
        paddingRight: 120,
        paddingLeft: 72,
        paddingBottom: 380,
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
