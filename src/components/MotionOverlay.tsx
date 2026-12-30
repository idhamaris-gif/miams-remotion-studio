import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { ThemePalette } from "../theme";

interface MotionOverlayProps {
  theme: ThemePalette;
  sceneIndex: number;
  durationInFrames: number;
  subtle?: boolean;
}

const PARTICLES = [
  { x: 10, y0: 92, size: 8, speed: 0.55, phase: 0.2, accent: true },
  { x: 22, y0: 78, size: 12, speed: 0.42, phase: 1.4, accent: false },
  { x: 35, y0: 88, size: 6, speed: 0.72, phase: 2.3, accent: true },
  { x: 48, y0: 95, size: 10, speed: 0.48, phase: 0.8, accent: false },
  { x: 64, y0: 82, size: 14, speed: 0.38, phase: 3.1, accent: true },
  { x: 77, y0: 90, size: 7, speed: 0.65, phase: 1.9, accent: false },
  { x: 89, y0: 75, size: 11, speed: 0.5, phase: 4.2, accent: true },
  { x: 15, y0: 54, size: 9, speed: 0.46, phase: 2.8, accent: false },
  { x: 84, y0: 46, size: 8, speed: 0.58, phase: 0.6, accent: true },
  { x: 54, y0: 62, size: 6, speed: 0.68, phase: 3.9, accent: false },
  { x: 28, y0: 36, size: 7, speed: 0.44, phase: 5.1, accent: true },
  { x: 71, y0: 32, size: 9, speed: 0.52, phase: 1.1, accent: false },
];

/**
 * Lapisan animasi hidup V5: zarah bokeh terapung, sapuan cahaya transisi,
 * dan aura nadi berirama supaya bingkai sentiasa bergerak (tidak statik).
 */
export const MotionOverlay: React.FC<MotionOverlayProps> = ({
  theme,
  sceneIndex,
  durationInFrames,
  subtle = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 1. Sapuan cahaya pepenjuru yang lancar setiap kali adegan baharu masuk
  const sweepProgress = interpolate(frame, [0, 18], [-0.35, 1.35], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sweepOpacity = interpolate(frame, [0, 6, 18], [0, subtle ? 0.24 : 0.38, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 2. Nadi aura lembut berirama 110 BPM
  const beat = Math.sin((frame / fps) * Math.PI * (110 / 60) + sceneIndex * 1.1);
  const pulseAlpha = (subtle ? 0.08 : 0.16) + 0.05 * beat;

  // 3. Cincin orbit halus berputar perlahan di latar atas
  const orbitDeg = frame * 0.55 + sceneIndex * 45;
  const fadeEdge = Math.min(
    interpolate(frame, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        overflow: "hidden",
        zIndex: 6,
        opacity: fadeEdge,
      }}
    >
      {/* Aura nadi lembut di sudut atas kanan & bawah kiri */}
      <div
        style={{
          position: "absolute",
          top: -180,
          right: -160,
          width: 640,
          height: 640,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${theme.accentSecondary}, transparent 68%)`,
          opacity: pulseAlpha,
          transform: `scale(${1 + beat * 0.07})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 180,
          left: -200,
          width: 560,
          height: 560,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${theme.highlight}, transparent 70%)`,
          opacity: pulseAlpha * 0.72,
          transform: `scale(${1 - beat * 0.06})`,
        }}
      />

      {/* Cincin orbit SVG berputar halus (lebih jelas pada adegan topik) */}
      {!subtle ? (
        <svg
          width="520"
          height="520"
          viewBox="0 0 520 520"
          style={{
            position: "absolute",
            top: 90,
            right: -150,
            opacity: 0.22,
            transform: `rotate(${orbitDeg}deg)`,
          }}
        >
          <circle
            cx="260"
            cy="260"
            r="220"
            fill="none"
            stroke={theme.highlight}
            strokeWidth="2.5"
            strokeDasharray="16 20"
          />
          <circle
            cx="260"
            cy="260"
            r="165"
            fill="none"
            stroke={theme.accentSecondary}
            strokeWidth="2"
            strokeDasharray="8 14"
          />
        </svg>
      ) : null}

      {/* Zarah bokeh bercahaya terapung ke atas */}
      {PARTICLES.map((p, i) => {
        const y = ((p.y0 - frame * p.speed * 0.35 + 120) % 120) - 10;
        const x = p.x + Math.sin(frame * 0.045 + p.phase + sceneIndex) * 2.4;
        const twinkle = 0.45 + 0.55 * Math.sin(frame * 0.1 + p.phase * 2);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${x}%`,
              top: `${y}%`,
              width: p.size,
              height: p.size,
              borderRadius: "50%",
              background: p.accent ? theme.highlight : "#ffffff",
              boxShadow: `0 0 ${p.size * 2.2}px ${p.accent ? theme.highlight : theme.accentSecondary}`,
              opacity: (subtle ? 0.32 : 0.58) * twinkle,
            }}
          />
        );
      })}

      {/* Sapuan cahaya transisi (kinetic light sweep) */}
      {sweepOpacity > 0.005 ? (
        <div
          style={{
            position: "absolute",
            top: "-25%",
            left: `${sweepProgress * 100}%`,
            width: "36%",
            height: "150%",
            transform: "skewX(-22deg)",
            background:
              "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.65) 50%, rgba(255,255,255,0) 100%)",
            opacity: sweepOpacity,
          }}
        />
      ) : null}
    </div>
  );
};

interface TapRippleProps {
  xPct: number;
  yPct: number;
  startFrame: number;
  color: string;
}

/**
 * Penunjuk sentuhan interaktif beranimasi (gaya demo aplikasi Apple/SaaS)
 * yang meluncur masuk dan menghasilkan riak sentuhan bercahaya.
 */
export const TapRipple: React.FC<TapRippleProps> = ({ xPct, yPct, startFrame, color }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const local = frame - startFrame;
  if (local < 0 || local > 46) return null;

  const enter = spring({
    frame: local,
    fps,
    config: { damping: 14, stiffness: 190 },
  });

  // Gerakan meluncur masuk -> tekan (scale mengecil seketika) -> riak membesar
  const glideX = interpolate(enter, [0, 1], [68, 0]);
  const glideY = interpolate(enter, [0, 1], [54, 0]);
  const pressScale =
    local >= 10 && local <= 18
      ? interpolate(local, [10, 14, 18], [1, 0.78, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  const ripple1 = interpolate(local, [12, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ripple2 = interpolate(local, [17, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitAlpha = interpolate(local, [34, 46], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: `${xPct}%`,
        top: `${yPct}%`,
        transform: `translate(-50%, -50%) translate(${glideX}px, ${glideY}px)`,
        pointerEvents: "none",
        zIndex: 18,
        opacity: Math.min(enter, exitAlpha),
      }}
    >
      {/* Riak gelombang 1 */}
      {ripple1 > 0 && ripple1 < 1 ? (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: 110,
            height: 110,
            borderRadius: "50%",
            border: `4px solid ${color}`,
            transform: `translate(-50%, -50%) scale(${0.45 + ripple1 * 1.9})`,
            opacity: (1 - ripple1) * 0.92,
            boxShadow: `0 0 26px ${color}`,
          }}
        />
      ) : null}

      {/* Riak gelombang 2 */}
      {ripple2 > 0 && ripple2 < 1 ? (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: 110,
            height: 110,
            borderRadius: "50%",
            border: "3px solid #ffffff",
            transform: `translate(-50%, -50%) scale(${0.35 + ripple2 * 1.55})`,
            opacity: (1 - ripple2) * 0.78,
          }}
        />
      ) : null}

      {/* Titik sentuhan kaca berkilau */}
      <div
        style={{
          width: 58,
          height: 58,
          borderRadius: "50%",
          background: "rgba(255, 255, 255, 0.32)",
          backdropFilter: "blur(6px)",
          border: `3.5px solid ${color}`,
          boxShadow: `0 0 24px ${color}, 0 8px 22px rgba(0,0,0,0.45)`,
          transform: `scale(${pressScale})`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: 20,
            height: 20,
            borderRadius: "50%",
            background: "#ffffff",
            boxShadow: `0 0 12px ${color}`,
          }}
        />
      </div>
    </div>
  );
};

interface AnimatedBadgeSvgProps {
  kind: "check" | "cross";
  startFrame: number;
  size?: number;
}

/**
 * Ikon SVG yang melukis garisan sendiri secara langsung (strokeDashoffset) untuk kad BANDING.
 */
export const AnimatedBadgeSvg: React.FC<AnimatedBadgeSvgProps> = ({
  kind,
  startFrame,
  size = 38,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [startFrame, startFrame + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (kind === "check") {
    const len = 48;
    return (
      <svg width={size} height={size} viewBox="0 0 40 40" style={{ display: "block" }}>
        <circle cx="20" cy="20" r="18" fill="rgba(16, 185, 129, 0.25)" stroke="#34d399" strokeWidth="2.5" />
        <path
          d="M 11 20.5 L 17.5 27 L 29.5 13.5"
          fill="none"
          stroke="#6ee7b7"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={len}
          strokeDashoffset={len * (1 - progress)}
        />
      </svg>
    );
  }

  const len = 34;
  const p1 = Math.min(1, progress * 2);
  const p2 = Math.max(0, (progress - 0.5) * 2);
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ display: "block" }}>
      <circle cx="20" cy="20" r="18" fill="rgba(244, 63, 94, 0.25)" stroke="#fb7185" strokeWidth="2.5" />
      <line
        x1="13"
        y1="13"
        x2="27"
        y2="27"
        stroke="#fda4af"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - p1)}
      />
      <line
        x1="27"
        y1="13"
        x2="13"
        y2="27"
        stroke="#fda4af"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - p2)}
      />
    </svg>
  );
};
