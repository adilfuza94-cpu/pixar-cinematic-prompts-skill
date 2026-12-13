// Barcha sozlamalar shu yerda: matn, vaqt, rang, ovoz fayli.
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const FPS = 30;

export type Pace = "slow" | "fast" | "cta";

export type Scene = {
  text: string; // ekrandagi katta sarlavha
  // pastdagi subtitr: har bir soʻz va u ovozda boshlanadigan vaqt (soniya).
  // Vaqtlar ElevenLabs bergan soʻz vaqtlaridan olingan.
  subtitle: { word: string; at: number }[];
  voiceDelay: number; // ovoz sahna boshidan necha soniya keyin boshlanadi
  seconds: number;
  pace: Pace;
  voice: string; // public/ ichidagi fayl
  gradient: [string, string, string];
};

export const SCENES: Scene[] = [
  {
    text: "Xatolarni barchasi yaxshi boʻladi",
    subtitle: [
      { word: "Xatolarni", at: 0.16 },
      { word: "barchasi", at: 1.52 },
      { word: "yaxshi", at: 2.8 },
      { word: "boʻladi", at: 3.2 },
    ],
    voiceDelay: 0.8,
    seconds: 6,
    pace: "slow",
    voice: "voice/01.mp3",
    gradient: ["#1a1446", "#5b2a86", "#c0398f"],
  },
  {
    text: "Vaqtini yoʻqotmang",
    subtitle: [
      { word: "Vaqtini", at: 0.2 },
      { word: "yoʻqotmang!", at: 0.52 },
    ],
    voiceDelay: 0.3,
    seconds: 4,
    pace: "fast",
    voice: "voice/02.mp3",
    gradient: ["#ff3d6e", "#ff7a3d", "#ffc23d"],
  },
  {
    text: "Bugun boshlang",
    subtitle: [
      { word: "Bugun", at: 0.29 },
      { word: "boshlang!", at: 0.64 },
    ],
    voiceDelay: 0.5,
    seconds: 5,
    pace: "cta",
    voice: "voice/03.mp3",
    gradient: ["#00b4a6", "#2563eb", "#7c3aed"],
  },
];

export const CTA_BUTTON = "Hoziroq boshlash →";

// Sahnalar orasidagi oʻtish (fade) uzunligi, kadrlarda
export const FADE_FRAMES = 10;

export const sceneFrames = (s: Scene) => Math.round(s.seconds * FPS);
export const TOTAL_FRAMES = SCENES.reduce((n, s) => n + sceneFrames(s), 0);
