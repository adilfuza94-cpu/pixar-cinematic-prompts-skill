import { Episode } from "./episode";
import { DROP_LANDS, DROP_STORY, SKY_DROP } from "./stories/drop";
import { NOTES, NOTIFY_AT, TIME_STORY } from "./stories/time";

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

// ── Islomiy seriya, 2-qism: "Doimiy amal" (hikoya: Tomchi toshni teshadi) ──
// Hadis: «أحب الأعمال إلى الله أدومها وإن قل» — Imom Buxoriy va Imom Muslim rivoyati.
export const ISLOM_02: Episode = {
  story: DROP_STORY,
  phases: [0, 8.6, 15.4, 23.6, 34.0, 45.5],
  voices: [
    { file: "islom/ep02/v1.mp3", at: 0.4 },
    { file: "islom/ep02/v2.mp3", at: 9.0 },
    { file: "islom/ep02/v3.mp3", at: 16.2 },
    { file: "islom/ep02/v4.mp3", at: 23.4 },
    { file: "islom/ep02/v5.mp3", at: 35.0 },
  ],
  subtitles: [
    { from: 0.48, to: 3.6, text: "Koʻpchilik hayotini bir kunda oʻzgartirmoqchi boʻladi." },
    { from: 3.64, to: 6.3, text: "Bor kuchini yigʻib… bir marta uradi." },
    { from: 9.08, to: 11.56, text: "Natija boʻlmasa — taslim boʻladi." },
    { from: 11.8, to: 14.6, text: "Ammo qarang… bitta kichkina tomchi." },
    { from: 16.28, to: 17.72, text: "Tomchi kuchsiz." },
    { from: 17.76, to: 19.48, text: "Lekin u har kuni tushadi." },
    { from: 19.6, to: 22.7, text: "Bugun ham, ertaga ham… toʻxtamasdan." },
    { from: 23.48, to: 25.8, text: "Va bir kun tomchi toshni teshadi." },
    { from: 26.04, to: 28.84, text: "Paygʻambarimiz (s.a.v.) aytganlar:" },
    { from: 29.08, to: 33.6, text: "«Allohga eng suyukli amal — oz boʻlsa ham, doimiy qilinganidir.»", note: "Imom Buxoriy va Imom Muslim rivoyati" },
  ],
  ambience: { file: "islom/wind.mp3", volume: 0.3 },
  fx: true,
  sfx: [
    { file: "sfx/step.mp3", storyFrame: 32, lead: 0.9, volume: 0.45 },
    { file: "sfx/step.mp3", storyFrame: 60, lead: 0.9, volume: 0.45 },
    { file: "sfx/clang.mp3", storyFrame: 96, lead: 0.28, volume: 0.75 }, // bolgʻa zarbi
    { file: "stickman/thud.mp3", storyFrame: 165, lead: 0.56, volume: 0.4 }, // bolgʻa tushadi
    { file: "sfx/step.mp3", storyFrame: 200, lead: 0.9, volume: 0.4 },
    { file: "sfx/drip.mp3", storyFrame: SKY_DROP.land, lead: 0.29, volume: 0.9 }, // birinchi tomchi
    { file: "sfx/impact.mp3", storyFrame: 386, lead: 0.09, volume: 0.55 }, // qaror qadami
    { file: "sfx/step.mp3", storyFrame: 414, lead: 0.9, volume: 0.4 },
    ...DROP_LANDS.map((l) => ({ file: "sfx/drip.mp3", storyFrame: l, lead: 0.29, volume: 0.5 })),
    { file: "stickman/burst.mp3", storyFrame: 600, lead: 0.25, volume: 0.55 },
    { file: "sfx/shimmer.mp3", at: 34.15, lead: 0.17, volume: 0.5 },
    { file: "sfx/pop.mp3", at: 35.3, lead: 0, volume: 0.6 },
    { file: "sfx/pop.mp3", at: 37.32, lead: 0, volume: 0.35 },
    { file: "sfx/pop.mp3", at: 38.68, lead: 0, volume: 0.35 },
    { file: "sfx/pop.mp3", at: 40.28, lead: 0, volume: 0.35 },
  ],
  heartbeat: { file: "sfx/heartbeat.mp3", at: 10.6, until: 13.3, volume: 0.5, beats: [0.01, 0.89, 1.9, 2.86, 3.57, 4.42] },
  final: {
    arabic: ["أَحَبُّ الْأَعْمَالِ إِلَى اللَّهِ", "أَدْوَمُهَا وَإِنْ قَلَّ"],
    translation: "Allohga eng suyukli amal — oz boʻlsa ham, doimiy qilinganidir.",
    source: "Imom Buxoriy va Imom Muslim rivoyati",
    chips: [
      { text: "2 rakat namoz", at: 3.32 },
      { text: "1 sahifa Qurʼon", at: 4.68 },
      { text: "1 zikr", at: 6.28 },
    ],
    cta: "Bugun bitta kichik amal tanlang",
    ctaSub: "…va uni har kuni qiling",
    hint: "Birga qiladigan doʻstingizga yuboring",
    ctaAt: 1.3,
    subAt: 7.4,
  },
};

// ── Islomiy seriya, 3-qism: "Islom va zamon" (hikoya: Qum soati) ──
// Asr surasi (103:1–3) va hadis: «نعمتان مغبون فيهما كثير من الناس: الصحة والفراغ» — Imom Buxoriy rivoyati.
export const ISLOM_03: Episode = {
  story: TIME_STORY,
  phases: [0, 7.0, 15.2, 26.2, 38.8, 48.5],
  voices: [
    { file: "islom/ep03/v1.mp3", at: 0.4 },
    { file: "islom/ep03/v2.mp3", at: 7.4 },
    { file: "islom/ep03/v3.mp3", at: 16.6 },
    { file: "islom/ep03/v4.mp3", at: 26.6 },
    { file: "islom/ep03/v5.mp3", at: 39.8 },
  ],
  subtitles: [
    { from: 0.48, to: 4.0, text: "Bizning zamonda eng qimmat neʼmat — vaqt." },
    { from: 4.04, to: 6.6, text: "Lekin biz uni qayerga sarflayapmiz?" },
    { from: 7.48, to: 10.2, text: "Bir video… yana bittasi…" },
    { from: 10.44, to: 12.8, text: "Soatlar oʻtadi, kunlar oʻtadi." },
    { from: 13.0, to: 14.7, text: "Qum esa toʻxtamaydi." },
    { from: 16.68, to: 19.9, text: "Paygʻambarimiz (s.a.v.) aytganlar:" },
    { from: 19.96, to: 23.55, text: "«Ikki neʼmat borki, koʻp odamlar ularda aldanadi:" },
    { from: 23.6, to: 25.9, text: "sogʻliq va boʻsh vaqt.»", note: "Imom Buxoriy rivoyati" },
    { from: 26.68, to: 29.6, text: "Alloh Asr surasida zamonga qasam ichadi:" },
    { from: 29.72, to: 32.1, text: "albatta, inson ziyondadir." },
    { from: 32.17, to: 35.0, text: "Faqat iymon keltirgan, solih amal qilgan," },
    { from: 35.08, to: 38.9, text: "bir-biriga haqni va sabrni tavsiya qilganlar bundan mustasno.", note: "Asr surasi, 1–3-oyatlar" },
  ],
  ambience: { file: "islom/wind.mp3", volume: 0.25 },
  loops: [{ file: "sfx/tick.mp3", from: 0, to: 16.1, volume: 0.35 }],
  fx: true,
  sfx: [
    ...NOTES.map((n) => ({ file: "sfx/notify.mp3", storyFrame: n.at, lead: 0, volume: 0.22 })),
    { file: "sfx/notify.mp3", storyFrame: NOTIFY_AT, lead: 0, volume: 0.8 }, // "Asr vaqti kirdi"
    { file: "sfx/vibrate.mp3", storyFrame: NOTIFY_AT, lead: 0.03, volume: 0.55 },
    { file: "sfx/step.mp3", storyFrame: 492, lead: 0.9, volume: 0.4 },
    { file: "sfx/step.mp3", storyFrame: 520, lead: 0.9, volume: 0.4 },
    { file: "sfx/flip.mp3", storyFrame: 600, lead: 0.72, volume: 0.7 }, // qum soatini agʻdarish
    { file: "sfx/impact.mp3", storyFrame: 630, lead: 0.09, volume: 0.6 },
    { file: "stickman/burst.mp3", storyFrame: 626, lead: 0.25, volume: 0.45 },
    // 4 sifat chiqishi
    { file: "sfx/pop.mp3", at: 32.6, lead: 0, volume: 0.45 },
    { file: "sfx/pop.mp3", at: 33.72, lead: 0, volume: 0.45 },
    { file: "sfx/pop.mp3", at: 35.68, lead: 0, volume: 0.45 },
    { file: "sfx/pop.mp3", at: 36.31, lead: 0, volume: 0.45 },
    // final
    { file: "sfx/shimmer.mp3", at: 38.95, lead: 0.17, volume: 0.5 },
    { file: "sfx/pop.mp3", at: 39.8, lead: 0, volume: 0.6 },
  ],
  heartbeat: { file: "sfx/heartbeat.mp3", at: 16.4, until: 21.0, volume: 0.35, beats: [0.01, 0.89, 1.9, 2.86, 3.57, 4.42] },
  final: {
    arabic: [
      "وَالْعَصْرِ ﴿١﴾ إِنَّ الْإِنسَانَ لَفِي خُسْرٍ ﴿٢﴾",
      "إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ",
      "وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ ﴿٣﴾",
    ],
    arabicSize: 50,
    translation:
      "Asrga (zamonga) qasamki, albatta, inson ziyondadir. Magar iymon keltirgan, solih amallar qilgan, bir-birlariga haqni va sabrni tavsiya qilganlar bundan mustasno.",
    source: "Asr surasi, 1–3-oyatlar",
    cta: "Bugun ekran vaqtingizga qarang",
    ctaSub: "Bu vaqt meni Allohga yaqinlashtirdimi?",
    hint: "Saqlang  •  Doʻstingizga yuboring",
    ctaAt: 1.0,
    subAt: 4.6,
  },
};

// Barcha qismlar (ID -> Episode). Remotion props JSON boʻlgani uchun komponentga faqat ID uzatiladi.
export const EPISODES: Record<string, Episode> = {
  StickmanLesson: LESSON, // 30 s, motivatsion
  Islom01: ISLOM_01, // ~40 s, "Qiyinchilik bilan birga osonlik bor"
  Islom02: ISLOM_02, // ~46 s, "Doimiy amal" (Tomchi)
  Islom03: ISLOM_03, // ~49 s, "Islom va zamon" (Qum soati)
};
