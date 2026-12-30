export type KategoriVideo =
  | "BM_SPM"
  | "SEJARAH"
  | "PJPK"
  | "PENDIDIKAN"
  | "WEB_GAME_TECH"
  | "TEKNOLOGI_AI"
  | "MOTIVASI"
  | "KEWANGAN"
  | "GAYA_HIDUP"
  | "UMUM";

export type TemaWarna = "indigo" | "emerald" | "crimson" | "amber";

export type JenisAdegan = "HOOK" | "BANDING" | "POIN" | "KUIZ" | "CTA" | "GRAFIK";

export interface CaptionChunk {
  text: string;
  startFrame: number;
  endFrame: number;
}

export interface AdeganInput {
  jenis: JenisAdegan;
  lencana: string;
  tajukSkrin: string;
  subteks?: string;
  salah?: string;
  betul?: string;
  isi?: string[];
  pilihanA?: string;
  pilihanB?: string;
  jawapan?: "A" | "B" | string;
  suaraLatar: string;
  ikon?: string;
  promptGambar?: string;
  gambarUrl?: string;
  gambarFile?: string;
  gambarWidth?: number;
  gambarHeight?: number;
  videoUrl?: string;
  videoFile?: string;
  videoStartFrame?: number;
  videoDurationInFrames?: number;
  tapX?: number;
  tapY?: number;
  halamanPdf?: number;
}

export interface AdeganResolved extends AdeganInput {
  durationInFrames: number;
  audioFile?: string;
  captions: CaptionChunk[];
  revealFrame?: number;
}

export interface MiamsVideoProps {
  [key: string]: unknown;
  jobId: string;
  tajuk: string;
  kategori: KategoriVideo | string;
  temaWarna: TemaWarna | string;
  suara: string;
  kadarSuara?: string;
  jenama: string;
  tandaAir: string;
  kapsyenTikTok?: string;
  sumberPdfUrl?: string;
  sumberTgFileId?: string;
  sumberMime?: string;
  adegan: AdeganResolved[];
  totalDurationInFrames: number;
  bgmFile?: string;
}
