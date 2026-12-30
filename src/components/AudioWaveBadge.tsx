import React from "react";
import { useCurrentFrame } from "remotion";
import { FONT_FAMILY, type ThemePalette } from "../theme";

interface AudioWaveBadgeProps {
  theme: ThemePalette;
  active: boolean;
  jenama: string;
  tandaAir: string;
}

const BAR_COUNT = 9;

export const AudioWaveBadge: React.FC<AudioWaveBadgeProps> = ({
  theme,
  active,
  jenama,
  tandaAir,
}) => {
  const frame = useCurrentFrame();

  return (
    <div
      style={{
        position: "absolute",
        left: 64,
        right: 96,
        bottom: 108,
        zIndex: 40,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        fontFamily: FONT_FAMILY,
        pointerEvents: "none",
      }}
    >
      {/* Pil jenama kiri */}
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 14,
          padding: "10px 22px 10px 12px",
          borderRadius: 999,
          background: "rgba(6, 10, 26, 0.78)",
          border: `1.5px solid ${theme.cardBorder}`,
          boxShadow: "0 12px 28px rgba(0,0,0,0.38)",
        }}
      >
        <div
          style={{
            width: 46,
            height: 46,
            borderRadius: "50%",
            background: `linear-gradient(135deg, ${theme.accent}, ${theme.accentSecondary})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 16,
            fontWeight: 900,
            letterSpacing: "0.06em",
            color: "#ffffff",
            boxShadow: `0 0 18px ${theme.glowStrong}`,
          }}
        >
          {(tandaAir || "MIA").slice(0, 3)}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              fontSize: 24,
              fontWeight: 800,
              color: "#f8fafc",
              letterSpacing: "-0.01em",
            }}
          >
            {jenama || "Cikgu MIA"}
          </span>
          <span
            style={{
              width: 22,
              height: 22,
              borderRadius: "50%",
              background: "#38bdf8",
              color: "#082f49",
              fontSize: 14,
              fontWeight: 900,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            ✓
          </span>
        </div>
      </div>

      {/* Pil equalizer audio kanan */}
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 14,
          padding: "12px 22px",
          borderRadius: 999,
          background: "rgba(6, 10, 26, 0.78)",
          border: `1.5px solid ${theme.badgeBorder}`,
          boxShadow: "0 12px 28px rgba(0,0,0,0.38)",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            height: 30,
          }}
        >
          {Array.from({ length: BAR_COUNT }).map((_, i) => {
            const phase = frame * 0.34 + i * 0.92;
            const wave = (Math.sin(phase) + 1) / 2;
            const wave2 = (Math.cos(frame * 0.21 + i * 1.4) + 1) / 2;
            const height = active
              ? Math.round(9 + (wave * 0.65 + wave2 * 0.35) * 21)
              : Math.round(6 + wave * 6);
            return (
              <div
                key={i}
                style={{
                  width: 5,
                  height,
                  borderRadius: 999,
                  background: i % 2 === 0 ? theme.highlight : theme.accentSecondary,
                  boxShadow: active ? `0 0 8px ${theme.orbB}` : "none",
                }}
              />
            );
          })}
        </div>
        <span
          style={{
            fontSize: 19,
            fontWeight: 800,
            letterSpacing: "0.08em",
            color: active ? theme.highlight : theme.accentText,
          }}
        >
          SUARA BM
        </span>
      </div>
    </div>
  );
};
