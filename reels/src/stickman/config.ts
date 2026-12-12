// Stickman hayot-darsi: 30 s, 1080x1920, 30 fps
export const FPS = 30;
export const SECONDS = 30;
export const TOTAL = FPS * SECONDS; // 900 kadr

export const INK = "#111111"; // qora siyoh
export const PAPER = "#ffffff"; // oq fon
export const FIRE = ["#ffd23f", "#ff9f1c", "#ff5a1f"]; // yagona rang: olov/nur

export const GROUND = 1250; // yer chizigʻi (y)
export const ROCK_R = 150;

const s = (sec: number) => Math.round(sec * FPS);

// Sahna chegaralari (kadrlarda)
export const T = {
  lift: [0, s(5)], // 0–5 s: toshni koʻtarmoqchi
  doubt: [s(5), s(12)], // 5–12 s: toʻxtaydi, ikkilanadi
  step: [s(12), s(20)], // 12–20 s: birinchi qadam
  light: [s(20), s(26)], // 20–26 s: olov/nur
  final: [s(26), s(30)], // 26–30 s: yozuv + CTA
} as const;

// Oʻzbekcha subtitrlar: [boshlanish s, tugash s, matn]
export const SUBTITLES: [number, number, string][] = [
  [0.6, 4.8, "Har birimizning yelkamizda ogʻir tosh bor."],
  [5.4, 8.4, "Baʼzan toʻxtab qolamiz…"],
  [8.7, 11.8, "Ikkilanamiz. Qoʻrquv ushlab turadi."],
  [12.4, 15.6, "Ammo hammasi bitta qadamdan boshlanadi."],
  [16.0, 19.8, "Ogʻirlik sizni sindirmaydi — kuchli qiladi."],
  [20.6, 25.6, "Oʻsha tosh ichida esa nur yashiringan edi."],
];

export const FINAL_TITLE = ["Bir qadam —", "yangi dunyo"];
export const CTA = "Birinchi qadamni BUGUN qoʻying";
export const CTA_SUB = "Oʻzingiz va atrofingizdagilar uchun";
export const CTA_HINT = "Saqlang  •  Yaqiningizga yuboring";

// Audio (public/ ichida)
export const MUSIC = "stickman/music.mp3";
// at = ovoz fayli boshlanadigan kadr (tovushning oʻzi faylda ~0.5 s dan keyin boshlanadi)
export const SFX_THUD = { file: "stickman/thud.mp3", at: 110 }; // tosh 127-kadrda yerga tushadi
export const SFX_BURST = { file: "stickman/burst.mp3", at: 593 }; // yoriq 600-kadrda
