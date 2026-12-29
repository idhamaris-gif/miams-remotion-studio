import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";
import type { TemaWarna } from "./types";

const loaded = loadFont("normal", {
  weights: ["400", "600", "700", "800"],
  subsets: ["latin"],
});

export const FONT_FAMILY = `${loaded.fontFamily}, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;

export interface ThemePalette {
  id: TemaWarna;
  bgGradient: string;
  orbA: string;
  orbB: string;
  accent: string;
  accentSoft: string;
  accentText: string;
  highlight: string;
  cardBg: string;
  cardBorder: string;
  badgeBg: string;
  badgeBorder: string;
}

export const THEMES: Record<TemaWarna, ThemePalette> = {
  indigo: {
    id: "indigo",
    bgGradient: "linear-gradient(160deg, #0b1026 0%, #151b3d 48%, #0d1329 100%)",
    orbA: "rgba(99, 102, 241, 0.36)",
    orbB: "rgba(56, 189, 248, 0.28)",
    accent: "#6366f1",
    accentSoft: "rgba(99, 102, 241, 0.20)",
    accentText: "#a5b4fc",
    highlight: "#fde047",
    cardBg: "rgba(17, 24, 52, 0.78)",
    cardBorder: "rgba(165, 180, 252, 0.24)",
    badgeBg: "rgba(99, 102, 241, 0.24)",
    badgeBorder: "rgba(165, 180, 252, 0.45)",
  },
  emerald: {
    id: "emerald",
    bgGradient: "linear-gradient(160deg, #041d17 0%, #093529 50%, #051c16 100%)",
    orbA: "rgba(16, 185, 129, 0.34)",
    orbB: "rgba(45, 212, 191, 0.26)",
    accent: "#10b981",
    accentSoft: "rgba(16, 185, 129, 0.20)",
    accentText: "#6ee7b7",
    highlight: "#fde047",
    cardBg: "rgba(6, 40, 31, 0.80)",
    cardBorder: "rgba(110, 231, 183, 0.26)",
    badgeBg: "rgba(16, 185, 129, 0.24)",
    badgeBorder: "rgba(110, 231, 183, 0.45)",
  },
  crimson: {
    id: "crimson",
    bgGradient: "linear-gradient(160deg, #1f0711 0%, #3b0d20 50%, #17060d 100%)",
    orbA: "rgba(244, 63, 94, 0.36)",
    orbB: "rgba(251, 146, 60, 0.24)",
    accent: "#f43f5e",
    accentSoft: "rgba(244, 63, 94, 0.20)",
    accentText: "#fda4af",
    highlight: "#fde047",
    cardBg: "rgba(44, 12, 24, 0.80)",
    cardBorder: "rgba(253, 164, 175, 0.26)",
    badgeBg: "rgba(244, 63, 94, 0.24)",
    badgeBorder: "rgba(253, 164, 175, 0.45)",
  },
  amber: {
    id: "amber",
    bgGradient: "linear-gradient(160deg, #1b1104 0%, #332106 50%, #140d03 100%)",
    orbA: "rgba(245, 158, 11, 0.34)",
    orbB: "rgba(251, 191, 36, 0.22)",
    accent: "#f59e0b",
    accentSoft: "rgba(245, 158, 11, 0.20)",
    accentText: "#fcd34d",
    highlight: "#fef08a",
    cardBg: "rgba(38, 25, 6, 0.82)",
    cardBorder: "rgba(252, 211, 77, 0.28)",
    badgeBg: "rgba(245, 158, 11, 0.24)",
    badgeBorder: "rgba(252, 211, 77, 0.45)",
  },
};

export function getTheme(tema?: string): ThemePalette {
  const key = (tema || "indigo").toLowerCase() as TemaWarna;
  return THEMES[key] || THEMES.indigo;
}

export const KATEGORI_LABEL: Record<string, string> = {
  BM_SPM: "BAHASA MELAYU SPM",
  SEJARAH: "SEJARAH KSSM",
  PJPK: "PJPK & KESIHATAN",
  WEB_GAME_TECH: "WEB APP & GAME AI",
  UMUM: "ILMU RINGKAS",
};
