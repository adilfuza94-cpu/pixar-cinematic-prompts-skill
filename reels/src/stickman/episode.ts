import { ROCK_STORY } from "./story";
import { StoryDef } from "./storyDef";

// Seriya uchun umumiy tur: har bir qism shu shaklda yoziladi.
// Stickman harakati (story.ts) bir xil, lekin fazalar uzunligi ovozga qarab choʻziladi.

export type Episode = {
  story?: StoryDef; // qaysi hikoya (standart: ROCK_STORY — "Ogʻir tosh")
  // 6 ta chegara (soniya): [boshlanish, ikkilanish, qadam, nur, final, tugash]
  phases: [number, number, number, number, number, number];
  subtitles: { from: number; to: number; text: string; note?: string }[];
  voices: { file: string; at: number }[]; // at = soniya
  music?: { file: string; volume: number };
  ambience?: { file: string; volume: number }; // fon tovushi (aylanib chalinadi)
  loops?: { file: string; from: number; to: number; volume: number }[]; // vaqt oraligʻida aylanib chalinadigan tovush (soniya)
  // storyFrame — stickman harakatiga bogʻlangan (choʻzilsa ham mos keladi), at — aniq soniya.
  // lead — fayl boshidagi jimlik (tovush faylning shu soniyasidan boshlanadi).
  sfx: { file: string; storyFrame?: number; at?: number; lead: number; volume: number }[];
  heartbeat?: { file: string; at: number; until?: number; volume: number; beats: number[] }; // ikkilanish pulsi (soniya)
  fx?: boolean; // qoʻshimcha effektlar: chang, silkinish, nafas, bulut, nihollar
  // final.arabic shriftining oʻlchami (px), standart 64
  final: {
    title?: string[]; // katta sarlavha qatorlari
    arabic?: string[]; // oyat/hadis arabcha matni (har bir element — alohida qator)
    arabicSize?: number; // arabcha shrift oʻlchami (standart 64)
    translation?: string; // oʻzbekcha maʼnosi
    source?: string; // manba
    cta: string;
    ctaSub: string;
    hint: string;
    chips?: { text: string; at: number }[]; // CTA ustidagi kichik yorliqlar (final boshidan soniya)
    ctaAt?: number; // final boshidan necha soniyada tugma chiqadi (standart 1.0)
    subAt?: number; // ostki matn (standart 1.7)
  };
};

export const storyOf = (ep: Episode) => ep.story ?? ROCK_STORY;

export const episodeFrames = (ep: Episode, fps: number) => Math.round(ep.phases[5] * fps);

// Haqiqiy kadr -> stickman hikoya kadri (fazalar boʻyicha chiziqli choʻzish)
export const toStory = (ep: Episode, fps: number, frame: number) => {
  const STORY_PHASES = storyOf(ep).phases;
  const b = ep.phases.map((s) => s * fps);
  for (let i = 0; i < 5; i++) {
    if (frame <= b[i + 1] || i === 4) {
      const t = Math.min(1, Math.max(0, (frame - b[i]) / (b[i + 1] - b[i])));
      return STORY_PHASES[i] + t * (STORY_PHASES[i + 1] - STORY_PHASES[i]);
    }
  }
  return STORY_PHASES[5];
};

// Hikoya kadri -> haqiqiy kadr (SFX ni harakatga moslash uchun)
export const fromStory = (ep: Episode, fps: number, storyFrame: number) => {
  const STORY_PHASES = storyOf(ep).phases;
  const b = ep.phases.map((s) => s * fps);
  for (let i = 0; i < 5; i++) {
    if (storyFrame <= STORY_PHASES[i + 1]) {
      const t = (storyFrame - STORY_PHASES[i]) / (STORY_PHASES[i + 1] - STORY_PHASES[i]);
      return b[i] + t * (b[i + 1] - b[i]);
    }
  }
  return b[5];
};
