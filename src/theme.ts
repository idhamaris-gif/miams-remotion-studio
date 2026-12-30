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
  accentSecondary: string;
  accentSoft: string;
  accentText: string;
  highlight: string;
  cardBg: string;
  cardGradient: string;
  cardBorder: string;
  glowStrong: string;
  badgeBg: string;
  badgeBorder: string;
  pillBg: string;
  pillText: string;
}

export const THEMES: Record<TemaWarna, ThemePalette> = {
  indigo: {
    id: "indigo",
    bgGradient: "linear-gradient(155deg, #070b1e 0%, #141c44 45%, #0c1630 100%)",
    orbA: "rgba(99, 102, 241, 0.52)",
    orbB: "rgba(56, 189, 248, 0.42)",
    accent: "#6366f1",
    accentSecondary: "#38bdf8",
    accentSoft: "rgba(99, 102, 241, 0.24)",
    accentText: "#c7d2fe",
    highlight: "#fde047",
    cardBg: "rgba(17, 24, 52, 0.82)",
    cardGradient: "linear-gradient(155deg, rgba(30, 41, 88, 0.88) 0%, rgba(12, 18, 40, 0.94) 100%)",
    cardBorder: "rgba(165, 180, 252, 0.34)",
    glowStrong: "rgba(99, 102, 241, 0.55)",
    badgeBg: "rgba(99, 102, 241, 0.28)",
    badgeBorder: "rgba(165, 180, 252, 0.58)",
    pillBg: "#fde047",
    pillText: "#090d1f",
  },
  emerald: {
    id: "emerald",
    bgGradient: "linear-gradient(155deg, #031914 0%, #0a3c2f 45%, #05221a 100%)",
    orbA: "rgba(16, 185, 129, 0.50)",
    orbB: "rgba(250, 204, 21, 0.30)",
    accent: "#10b981",
    accentSecondary: "#facc15",
    accentSoft: "rgba(16, 185, 129, 0.24)",
    accentText: "#a7f3d0",
    highlight: "#fde047",
    cardBg: "rgba(6, 40, 31, 0.84)",
    cardGradient: "linear-gradient(155deg, rgba(11, 61, 47, 0.88) 0%, rgba(5, 27, 21, 0.94) 100%)",
    cardBorder: "rgba(110, 231, 183, 0.36)",
    glowStrong: "rgba(16, 185, 129, 0.52)",
    badgeBg: "rgba(16, 185, 129, 0.28)",
    badgeBorder: "rgba(110, 231, 183, 0.58)",
    pillBg: "#fde047",
    pillText: "#041c15",
  },
  crimson: {
    id: "crimson",
    bgGradient: "linear-gradient(155deg, #1a0610 0%, #420f24 46%, #1f0a14 100%)",
    orbA: "rgba(244, 63, 94, 0.52)",
    orbB: "rgba(251, 146, 60, 0.38)",
    accent: "#f43f5e",
    accentSecondary: "#fb923c",
    accentSoft: "rgba(244, 63, 94, 0.24)",
    accentText: "#fecdd3",
    highlight: "#fde047",
    cardBg: "rgba(44, 12, 24, 0.84)",
    cardGradient: "linear-gradient(155deg, rgba(70, 18, 39, 0.88) 0%, rgba(28, 8, 17, 0.94) 100%)",
    cardBorder: "rgba(253, 164, 175, 0.36)",
    glowStrong: "rgba(244, 63, 94, 0.54)",
    badgeBg: "rgba(244, 63, 94, 0.28)",
    badgeBorder: "rgba(253, 164, 175, 0.58)",
    pillBg: "#fde047",
    pillText: "#1f0711",
  },
  amber: {
    id: "amber",
    bgGradient: "linear-gradient(155deg, #191003 0%, #3d2707 46%, #1d1204 100%)",
    orbA: "rgba(245, 158, 11, 0.50)",
    orbB: "rgba(244, 63, 94, 0.32)",
    accent: "#f59e0b",
    accentSecondary: "#f43f5e",
    accentSoft: "rgba(245, 158, 11, 0.24)",
    accentText: "#fde68a",
    highlight: "#fef08a",
    cardBg: "rgba(38, 25, 6, 0.84)",
    cardGradient: "linear-gradient(155deg, rgba(64, 41, 10, 0.88) 0%, rgba(26, 17, 5, 0.94) 100%)",
    cardBorder: "rgba(252, 211, 77, 0.38)",
    glowStrong: "rgba(245, 158, 11, 0.52)",
    badgeBg: "rgba(245, 158, 11, 0.28)",
    badgeBorder: "rgba(252, 211, 77, 0.58)",
    pillBg: "#fef08a",
    pillText: "#1b1104",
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
  PENDIDIKAN: "PENDIDIKAN",
  WEB_GAME_TECH: "WEB APP & GAME AI",
  TEKNOLOGI_AI: "TEKNOLOGI & AI",
  MOTIVASI: "MOTIVASI & MINDA",
  KEWANGAN: "KEWANGAN BIJAK",
  GAYA_HIDUP: "GAYA HIDUP & TIP",
  UMUM: "KONTEN KREATIF",
};
