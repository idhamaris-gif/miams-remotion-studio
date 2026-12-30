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
    config: { damping: 14, stiffness: 280, mass: 0.55 },
  });

  const scale = interpolate(pop, [0, 1], [0.9, 1]);
  const translateY = interpolate(pop, [0, 1], [12, 0]);
  const opacity = interpolate(localFrame, [0, 3], [0.25, 1], {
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
        left: 52,
        right: 52,
        bottom: 138,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 40,
      }}
    >
      <div
        style={{
          fontFamily: FONT_FAMILY,
          transform: `translateY(${translateY}px) scale(${scale})`,
          opacity,
          maxWidth: "100%",
          textAlign: "center",
          lineHeight: 1.28,
        }}
      >
        {words.map((word, idx) => {
          const isCurrent = idx === activeWordIdx;
          return (
            <span
              key={`${active.startFrame}-${idx}`}
              style={{
                display: "inline-block",
                margin: "0 10px",
                fontSize: isCurrent ? 58 : 52,
                fontWeight: 900,
                letterSpacing: "-0.025em",
                color: isCurrent ? theme.highlight : "#ffffff",
                WebkitTextStroke: isCurrent
                  ? "3px rgba(6, 10, 26, 0.96)"
                  : "2.5px rgba(6, 10, 26, 0.92)",
                paintOrder: "stroke fill",
                textShadow: isCurrent
                  ? "0 6px 26px rgba(0, 0, 0, 0.92), 0 0 22px rgba(253, 224, 71, 0.50)"
                  : "0 5px 22px rgba(0, 0, 0, 0.95)",
                transform: isCurrent ? "translateY(-4px) scale(1.06)" : "scale(1)",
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
