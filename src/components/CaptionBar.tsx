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
        left: 64,
        right: 112,
        bottom: 235,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 30,
      }}
    >
      <div
        style={{
          fontFamily: FONT_FAMILY,
          background: "rgba(5, 8, 20, 0.84)",
          border: `2px solid ${theme.badgeBorder}`,
          borderRadius: 24,
          padding: "16px 30px",
          boxShadow: "0 18px 42px rgba(0, 0, 0, 0.55)",
          backdropFilter: "blur(10px)",
          transform: `translateY(${translateY}px) scale(${scale})`,
          opacity,
          maxWidth: "100%",
          textAlign: "center",
          lineHeight: 1.25,
        }}
      >
        {words.map((word, idx) => {
          const isCurrent = idx === activeWordIdx;
          return (
            <span
              key={`${active.startFrame}-${idx}`}
              style={{
                display: "inline-block",
                marginRight: idx < words.length - 1 ? 12 : 0,
                fontSize: 44,
                fontWeight: 800,
                letterSpacing: "-0.02em",
                color: isCurrent ? theme.highlight : "#ffffff",
                textShadow: isCurrent
                  ? "0 0 18px rgba(253, 224, 71, 0.45)"
                  : "0 2px 10px rgba(0, 0, 0, 0.5)",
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
