import { keys, ROCK_HOME } from "./rig";
import { StoryDef } from "./storyDef";

// Stickman harakati kalit kadrlari (30 fps). Har bir qator: [kadr, oʻzgarishlar].
const HANG_L: [number, number] = [-18, 182];
const HANG_R: [number, number] = [18, 182];
const SIDE_L: [number, number] = [-128, 52]; // toshni yon tomondan ushlash
const SIDE_R: [number, number] = [-143, 8];

export const STORY = keys(
  {
    hipX: 380,
    crouch: 0,
    lean: 2,
    head: 8,
    lFoot: [355, 0],
    rFoot: [405, 0],
    lHand: HANG_L,
    rHand: HANG_R,
    grip: 0,
    gripL: SIDE_L,
    gripR: SIDE_R,
    rock: ROCK_HOME,
    shake: 0,
  },
  // ── 0–5 s: toshga yaqinlashadi va koʻtarmoqchi boʻladi ──
  [20, { hipX: 405, rFoot: [430, 32], lean: 6 }],
  [35, { hipX: 430, rFoot: [455, 0], lFoot: [402, 0] }],
  [50, { hipX: 452, lFoot: [440, 28] }],
  [62, { hipX: 470, lFoot: [447, 0], rFoot: [497, 0], lean: 4, head: 14 }],
  [82, { crouch: 92, lean: 40, head: 8, grip: 1 }],
  [96, { crouch: 70, lean: 36, shake: 4, rock: [720, 1085, -3] }],
  [116, { crouch: 52, lean: 30, shake: 7, rock: [720, 1058, -7] }],
  [127, { crouch: 98, lean: 42, shake: 0, rock: ROCK_HOME }], // tosh tushib ketadi
  [146, { grip: 0, crouch: 34, lean: 18, head: 20 }],
  // ── 5–12 s: toʻxtaydi, ikkilanadi ──
  [162, { hipX: 440, rFoot: [480, 22], lean: 10 }],
  [178, { hipX: 405, rFoot: [430, 0], lFoot: [380, 0], crouch: 14 }],
  [205, { crouch: 10, lean: 7, head: 28 }], // bosh egilgan
  [238, { hipX: 424, lean: 15, head: 0, rHand: [72, 118] }], // qoʻlini choʻzadi…
  [268, { hipX: 392, lean: -4, head: 20, rHand: HANG_R }], // …va tortib oladi
  [298, { hipX: 418, lean: 11, head: 4, rHand: [60, 132] }],
  [328, { hipX: 396, lean: 0, head: 32, rHand: HANG_R, crouch: 22 }],
  [358, { head: 30, crouch: 18 }],
  // ── 12–20 s: birinchi qadam ──
  [384, { crouch: 0, lean: -6, head: -4, lHand: [-34, 168], rHand: [34, 168] }], // qaddini rostlaydi
  [404, { hipX: 410, rFoot: [440, 46], lean: 4 }],
  [430, { hipX: 440, rFoot: [482, 0] }], // ← BIRINCHI QADAM
  [450, { hipX: 456, lFoot: [452, 30] }],
  [465, { hipX: 470, lFoot: [447, 0], rFoot: [497, 0] }],
  [490, { crouch: 92, lean: 40, head: 6, grip: 1, lHand: HANG_L, rHand: HANG_R }],
  [506, { crouch: 64, shake: 5 }],
  [530, { crouch: 40, lean: 15, shake: 4, rock: [650, 880, -15], gripL: [-110, 100], gripR: [-60, 140] }],
  [548, { crouch: 25, lean: 6, rock: [580, 660, -6], gripL: [-90, 115], gripR: [0, 145] }],
  [562, { crouch: 10, lean: -4, head: -8, shake: 3, rock: [488, 560, 0], gripL: [-55, 135], gripR: [55, 135] }],
  [596, { shake: 1.5 }],
  // ── 20–26 s: tosh yoriladi, nur chiqadi ──
  [612, { shake: 0, crouch: 16 }],
  [632, { crouch: 0, grip: 0, head: -16, lean: -6, lHand: [-120, -150], rHand: [120, -150] }],
  [700, { head: -12, lHand: [-130, -140], rHand: [130, -140] }],
  [780, { head: -6 }],
  // ── 26–30 s: final ──
  [820, { head: 0, lean: -2, lHand: [-110, -160], rHand: [110, -160] }],
  [900, {}],
);

// Muhim lahzalar (kadr)
export const MOMENT = {
  firstStep: 430,
  crack: 600,
  burst: 630,
};

// 1-hikoya: "Ogʻir tosh" — koʻtara olmaydi, ikkilanadi, birinchi qadam, tosh nurga aylanadi
export const ROCK_STORY: StoryDef = {
  keys: STORY,
  phases: [0, 150, 360, 600, 780, 900],
  crack: [600, 630],
  burst: 630,
  light: [488, 560],
  lightFollowsRock: true,
  shakes: [
    { at: 127, amp: 14, dur: 22 },
    { at: 430, amp: 9, dur: 18 },
    { at: 630, amp: 22, dur: 30 },
  ],
  dust: [
    { at: 127, x: 720, spread: 230 },
    { at: 430, x: 482, spread: 120, n: 12 },
  ],
  step: { at: 430, x: 482 },
  doubt: [190, 350],
  sprout: { at: 650, x: 488 },
};
