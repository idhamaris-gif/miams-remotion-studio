import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { CaptionChunk } from "../types";
import { FONT_FAMILY, type ThemePalette } from "../theme";

interface CaptionBarProps {
  captions: CaptionChunk[];
  theme: ThemePalette;
}

export const CaptionBar: React.FC<CaptionBarProps> = ({ captions, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!captions || captions.length === 0) return null;

  const active = captions.find(
    (c) => frame >= c.startFrame && frame <= c.endFrame
  );
  if (!active || !active.text.trim()) return null;

  const localFrame = Math.max(0, frame - active.startFrame);
  const pop = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 260, mass: 0.6 },
  });

  const scale = interpolate(pop, [0, 1], [0.88, 1]);
  const translateY = interpolate(pop, [0, 1], [10, 0]);
  const opacity = interpolate(localFrame, [0, 3], [0.2, 1], {
    extrapolateRight: "clamp",
  });

  const words = active.text.trim().split(/\s+/);
  const chunkDur = Math.max(1, active.endFrame - active.startFrame);
  const activeWordIdx = Math.min(
    words.length - 1,
    Math.floor((localFrame / chunkDur) * words.length)
  );

  return (
    <div
      style={{
        position: "absolute",
        left: 56,
        right: 88,
        bottom: 218,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 35,
      }}
    >
      <div
        style={{
          fontFamily: FONT_FAMILY,
          background: "rgba(6, 10, 26, 0.88)",
          border: `2.5px solid ${theme.badgeBorder}`,
          borderRadius: 28,
          padding: "16px 26px",
          boxShadow: `0 20px 50px rgba(0, 0, 0, 0.62), 0 0 28px ${theme.orbA}`,
          backdropFilter: "blur(12px)",
          transform: `translateY(${translateY}px) scale(${scale})`,
          opacity,
          maxWidth: "100%",
          textAlign: "center",
          lineHeight: 1.38,
        }}
      >
        {words.map((word, idx) => {
          const isCurrent = idx === activeWordIdx;
          return (
            <span
              key={`${active.startFrame}-${idx}`}
              style={{
                display: "inline-block",
                margin: "2px 6px",
                padding: isCurrent ? "4px 14px" : "4px 6px",
                borderRadius: 14,
                fontSize: 44,
                fontWeight: 800,
                letterSpacing: "-0.02em",
                background: isCurrent ? theme.pillBg : "transparent",
                color: isCurrent ? theme.pillText : "#ffffff",
                transform: isCurrent ? "scale(1.06)" : "scale(1)",
                boxShadow: isCurrent ? `0 8px 24px ${theme.orbA}` : "none",
                textShadow: isCurrent
                  ? "none"
                  : "0 3px 12px rgba(0, 0, 0, 0.65)",
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
