import React from "react";
import { useCurrentFrame } from "remotion";
import { FONT_FAMILY, type ThemePalette } from "../theme";

interface DynamicBackdropProps {
  theme: ThemePalette;
  sceneIndex: number;
  kategoriLabel: string;
  icon?: string;
}

export const DynamicBackdrop: React.FC<DynamicBackdropProps> = ({
  theme,
  sceneIndex,
  kategoriLabel,
}) => {
  const frame = useCurrentFrame();

  const orb1X = Math.sin(frame / 36) * 70;
  const orb1Y = Math.cos(frame / 44) * 52;
  const orb2X = Math.cos(frame / 34) * 65;
  const orb2Y = Math.sin(frame / 40) * 58;
  const orb3X = Math.sin(frame / 48 + 1.2) * 55;
  const orb3Y = Math.cos(frame / 39 + 0.8) * 48;

  const wmNum = String(sceneIndex + 1).padStart(2, "0");
  const wmDriftY = Math.sin(frame / 55) * 18;
  const wmShift = sceneIndex % 2 === 0;

  const ringRot = frame * 0.35;
  const floatA = Math.sin(frame / 22) * 14;
  const floatB = Math.cos(frame / 26) * 16;
  const floatC = Math.sin(frame / 19 + 1.6) * 12;
  const beamX = -15 + Math.sin(frame / 60) * 12;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        background: theme.bgGradient,
        pointerEvents: "none",
        zIndex: 0,
      }}
    >
      {/* Pancaran cahaya studio pepenjuru */}
      <div
        style={{
          position: "absolute",
          inset: "-20%",
          background: `linear-gradient(125deg, transparent 28%, ${theme.accentSoft} 47%, rgba(255,255,255,0.04) 52%, transparent 66%)`,
          transform: `translateX(${beamX}%)`,
        }}
      />

      {/* 3 Orb bercahaya terang bergerak */}
      <div
        style={{
          position: "absolute",
          top: -150 + orb1Y,
          left: -130 + orb1X,
          width: 780,
          height: 780,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${theme.orbA} 0%, transparent 68%)`,
          filter: "blur(32px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 520 + orb2Y,
          right: -210 + orb2X,
          width: 760,
          height: 760,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${theme.orbB} 0%, transparent 68%)`,
          filter: "blur(34px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -160 + orb3Y,
          left: 80 + orb3X,
          width: 680,
          height: 680,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${theme.glowStrong} 0%, transparent 72%)`,
          filter: "blur(44px)",
          opacity: 0.48,
        }}
      />

      {/* Corak titik matriks moden (dot-matrix) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.09) 1.5px, transparent 1.5px)",
          backgroundSize: "44px 44px",
          opacity: 0.72,
        }}
      />

      {/* Jalur tipografi halus latar belakang */}
      <div
        style={{
          position: "absolute",
          top: 190,
          left: -40,
          right: -40,
          fontFamily: FONT_FAMILY,
          fontSize: 120,
          fontWeight: 900,
          letterSpacing: "0.14em",
          color: "rgba(255,255,255,0.018)",
          whiteSpace: "nowrap",
          textTransform: "uppercase",
          transform: `translateX(${-(frame * 0.4) % 420}px)`,
        }}
      >
        {`${kategoriLabel}  •  ${kategoriLabel}  •  ${kategoriLabel}`}
      </div>

      {/* Nombor editorial gergasi (watermark babak) */}
      <div
        style={{
          position: "absolute",
          fontFamily: FONT_FAMILY,
          fontSize: 440,
          fontWeight: 900,
          lineHeight: 0.85,
          letterSpacing: "-0.06em",
          color: "rgba(255,255,255,0.038)",
          top: wmShift ? 120 + wmDriftY : undefined,
          right: wmShift ? 34 : undefined,
          bottom: !wmShift ? 220 + wmDriftY : undefined,
          left: !wmShift ? 34 : undefined,
          userSelect: "none",
        }}
      >
        {wmNum}
      </div>

      {/* 5 Aksen geometri SVG terapung */}
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0 }}
      >
        {/* 1. Gelang bulat berongga di kanan atas */}
        <g transform={`translate(930, ${280 + floatA}) rotate(${ringRot})`}>
          <circle
            cx="0"
            cy="0"
            r="56"
            fill="none"
            stroke={theme.accentSecondary}
            strokeWidth="3"
            strokeDasharray="24 14"
            opacity="0.32"
          />
        </g>

        {/* 2. Bintang kilauan 4 bucu di kiri atas */}
        <g transform={`translate(115, ${340 + floatB}) scale(${1 + Math.sin(frame / 16) * 0.12})`}>
          <path
            d="M0 -24 L6 -6 L24 0 L6 6 L0 24 L-6 6 L-24 0 L-6 -6 Z"
            fill={theme.highlight}
            opacity="0.36"
          />
        </g>

        {/* 3. Tanda tambah kecil di kanan tengah */}
        <g transform={`translate(980, ${920 + floatC}) rotate(${-ringRot * 0.8})`}>
          <rect x="-4" y="-22" width="8" height="44" rx="4" fill={theme.accentText} opacity="0.28" />
          <rect x="-22" y="-4" width="44" height="8" rx="4" fill={theme.accentText} opacity="0.28" />
        </g>

        {/* 4. Chevron bersudut di kiri bawah */}
        <g transform={`translate(92, ${1420 - floatA}) rotate(-18)`}>
          <path
            d="M-24 -16 L4 0 L-24 16 M-2 -16 L26 0 L-2 16"
            fill="none"
            stroke={theme.accentSecondary}
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.26"
          />
        </g>

        {/* 5. Lengkok bertitik di kanan bawah */}
        <g transform={`translate(940, ${1480 + floatB}) rotate(${ringRot * 0.5})`}>
          <path
            d="M -70 0 A 70 70 0 0 1 70 0"
            fill="none"
            stroke={theme.highlight}
            strokeWidth="4"
            strokeDasharray="6 14"
            strokeLinecap="round"
            opacity="0.30"
          />
        </g>
      </svg>

      {/* Vignet lembut di tepi skrin */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 45%, transparent 48%, rgba(2, 6, 20, 0.56) 100%)",
        }}
      />
    </div>
  );
};
