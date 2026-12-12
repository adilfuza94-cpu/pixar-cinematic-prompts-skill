import { Episode } from "./episode";

// ── 0-qism: "Bir qadam — yangi dunyo" (motivatsion, musiqa bilan, ovozsiz) ──
export const LESSON: Episode = {
  phases: [0, 5, 12, 20, 26, 30],
  subtitles: [
    { from: 0.6, to: 4.8, text: "Har birimizning yelkamizda ogʻir tosh bor." },
    { from: 5.4, to: 8.4, text: "Baʼzan toʻxtab qolamiz…" },
    { from: 8.7, to: 11.8, text: "Ikkilanamiz. Qoʻrquv ushlab turadi." },
    { from: 12.4, to: 15.6, text: "Ammo hammasi bitta qadamdan boshlanadi." },
    { from: 16.0, to: 19.8, text: "Ogʻirlik sizni sindirmaydi — kuchli qiladi." },
    { from: 20.6, to: 25.6, text: "Oʻsha tosh ichida esa nur yashiringan edi." },
  ],
  voices: [],
  music: { file: "stickman/music.mp3", volume: 0.9 },
  sfx: [
    { file: "stickman/thud.mp3", storyFrame: 127, lead: 0.56, volume: 0.85 },
    { file: "stickman/burst.mp3", storyFrame: 600, lead: 0.25, volume: 0.8 },
  ],
  final: {
    title: ["Bir qadam —", "yangi dunyo"],
    cta: "Birinchi qadamni BUGUN qoʻying",
    ctaSub: "Oʻzingiz va atrofingizdagilar uchun",
    hint: "Saqlang  •  Yaqiningizga yuboring",
  },
};

// ── Islomiy seriya, 1-qism: "Qiyinchilik bilan birga osonlik bor" ──
// Ovoz: ElevenLabs "Farrukh" (oʻzbekcha). Musiqa yoʻq — faqat shamol ambienti va SFX.
// Subtitr vaqtlari ElevenLabs bergan soʻz vaqtlaridan olingan.
export const ISLOM_01: Episode = {
  phases: [0, 8.6, 15.2, 23.0, 29.4, 39.5],
  voices: [
    { file: "islom/ep01/v1.mp3", at: 0.5 },
    { file: "islom/ep01/v2.mp3", at: 9.0 },
    { file: "islom/ep01/v3.mp3", at: 15.6 },
    { file: "islom/ep01/v4.mp3", at: 23.5 },
    { file: "islom/ep01/v5.mp3", at: 30.4 },
  ],
  subtitles: [
    { from: 0.8, to: 3.7, text: "Har birimizning yelkamizda ogʻir tosh bor." },
    { from: 3.78, to: 8.0, text: "Qarz, kasallik… yoki yurakdagi gʻam." },
    { from: 9.16, to: 10.95, text: "Baʼzan toʻxtab qolamiz." },
    { from: 11.0, to: 12.2, text: "Ikkilanamiz." },
    { from: 12.24, to: 14.6, text: "«Men buni koʻtara olmayman», deymiz." },
    { from: 15.68, to: 19.8, text: "Lekin Alloh hech bir jonga toqatidan ortiq yuk yuklamaydi.", note: "Baqara surasi, 286-oyat" },
    { from: 19.84, to: 22.4, text: "Demak, bu yukni siz koʻtara olasiz." },
    { from: 23.66, to: 25.3, text: "Va Alloh vaʼda qilgan:" },
    { from: 25.42, to: 28.9, text: "albatta, qiyinchilik bilan birga osonlik bor." },
  ],
  ambience: { file: "islom/wind.mp3", volume: 0.35 },
  fx: true,
  sfx: [
    // qadamlar
    { file: "sfx/step.mp3", storyFrame: 35, lead: 0.9, volume: 0.5 },
    { file: "sfx/step.mp3", storyFrame: 62, lead: 0.9, volume: 0.5 },
    { file: "sfx/step.mp3", storyFrame: 178, lead: 0.9, volume: 0.45 },
    { file: "sfx/step.mp3", storyFrame: 465, lead: 0.9, volume: 0.5 },
    // toshni koʻtarish (1-urinish va 2-urinish)
    { file: "sfx/scrape.mp3", storyFrame: 88, lead: 0.92, volume: 0.45 },
    { file: "sfx/scrape.mp3", storyFrame: 506, lead: 0.92, volume: 0.5 },
    { file: "stickman/thud.mp3", storyFrame: 127, lead: 0.56, volume: 0.7 },
    // birinchi qadam — kuchli zarb
    { file: "sfx/impact.mp3", storyFrame: 430, lead: 0.09, volume: 0.85 },
    // yorilish va nur
    { file: "stickman/burst.mp3", storyFrame: 600, lead: 0.25, volume: 0.55 },
    // oyat chiqishi va CTA tugmasi
    { file: "sfx/shimmer.mp3", at: 29.55, lead: 0.17, volume: 0.5 },
    { file: "sfx/pop.mp3", at: 30.5, lead: 0, volume: 0.6 },
  ],
  heartbeat: { file: "sfx/heartbeat.mp3", at: 9.3, volume: 0.55, beats: [0.01, 0.89, 1.9, 2.86, 3.57, 4.42] },
  final: {
    arabic: ["فَإِنَّ مَعَ ٱلْعُسْرِ يُسْرًا ﴿٥﴾", "إِنَّ مَعَ ٱلْعُسْرِ يُسْرًا ﴿٦﴾"],
    translation: "Bas, albatta, qiyinchilik bilan birga osonlik bor. Albatta, qiyinchilik bilan birga osonlik bor.",
    source: "Sharh surasi, 5–6-oyatlar",
    cta: "Bismilloh — bugun boshlang",
    ctaSub: "Yuki ogʻir bir yaqiningizga yuboring",
    hint: "Saqlang  •  Ulashing",
    ctaAt: 1.1, // ovoz "Bismilloh" deganda
    subAt: 4.3, // "Bu videoni ... yuboring"
  },
};
