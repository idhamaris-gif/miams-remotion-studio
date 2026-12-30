import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { FONT_FAMILY, type ThemePalette } from "../theme";

interface MiaWatermarkProps {
  label?: string;
  theme: ThemePalette;
}

/**
 * Tanda air (watermark) elegan "MIA" di bucu kiri atas (top: 72, left: 48).
 * Lokasi strategik 9:16: bebas daripada butang kanan TikTok/Reels,
 * bebas daripada sarikata & kapsyen bawah, serta tidak menutup wajah subjek utama.
 */
export const MiaWatermark: React.FC<MiaWatermarkProps> = ({
  label = "MIA",
  theme,
}) => {
  const frame = useCurrentFrame();
  const cleanLabel = (label || "").trim();
  if (!cleanLabel || cleanLabel.toUpperCase() === "NONE") return null;

  // Kilauan logam halus melintas perlahan setiap ~5 saat (150 bingkai)
  const shimmerCycle = frame % 150;
  const shimmerX = interpolate(shimmerCycle, [0, 42], [-120, 240], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shimmerOpacity = interpolate(shimmerCycle, [0, 12, 32, 45], [0, 0.45, 0.45, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        top: 72,
        left: 48,
        zIndex: 50,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "relative",
          display: "inline-flex",
          alignItems: "center",
          gap: 11,
          padding: "9px 20px 9px 12px",
          borderRadius: 999,
          background: "rgba(8, 12, 28, 0.44)",
          backdropFilter: "blur(12px)",
          border: "1.5px solid rgba(255, 255, 255, 0.28)",
          boxShadow:
            "0 8px 26px rgba(0, 0, 0, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.22)",
          overflow: "hidden",
        }}
      >
        {/* Sapuan cahaya halus merentas tanda air */}
        <div
          style={{
            position: "absolute",
            top: -10,
            bottom: -10,
            left: shimmerX,
            width: 44,
            background:
              "linear-gradient(90deg, transparent, rgba(255,255,255,0.65), transparent)",
            transform: "skewX(-24deg)",
            opacity: shimmerOpacity,
            pointerEvents: "none",
          }}
        />

        {/* Lambang monogram berlian geometri tersuai */}
        <svg
          width="32"
          height="32"
          viewBox="0 0 36 36"
          fill="none"
          style={{ flexShrink: 0 }}
        >
          <defs>
            <linearGradient id="miaCrestGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={theme.highlight} />
              <stop offset="55%" stopColor="#ffffff" />
              <stop offset="100%" stopColor={theme.accentSecondary} />
            </linearGradient>
          </defs>
          {/* Bingkai berlian bersudut lembut */}
          <path
            d="M18 2.5 L33.5 18 L18 33.5 L2.5 18 Z"
            fill="rgba(255, 255, 255, 0.08)"
            stroke="url(#miaCrestGrad)"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Monogram puncak 'M' minimalis */}
          <path
            d="M11 23 V13.5 L18 19.5 L25 13.5 V23"
            stroke="url(#miaCrestGrad)"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Titik kilauan halus di puncak */}
          <circle cx="18" cy="9.2" r="1.8" fill={theme.highlight} />
        </svg>

        {/* Teks monogram MIA berjarak elegan */}
        <span
          style={{
            fontFamily: FONT_FAMILY,
            fontSize: 23,
            fontWeight: 900,
            letterSpacing: "0.24em",
            lineHeight: 1,
            paddingLeft: 2,
            background: `linear-gradient(90deg, #ffffff 0%, ${theme.highlight} 100%)`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            filter: "drop-shadow(0 2px 6px rgba(0, 0, 0, 0.55))",
          }}
        >
          {cleanLabel.toUpperCase()}
        </span>
      </div>
    </div>
  );
};
