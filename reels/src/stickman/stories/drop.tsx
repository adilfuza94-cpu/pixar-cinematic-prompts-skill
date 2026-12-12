import { interpolate, spring } from "remotion";
import { FIRE, GROUND, INK, PAPER } from "../config";
import { keys, ROCK_HOME, Skeleton } from "../rig";
import { StoryDef } from "../storyDef";

// 2-hikoya: "Tomchi toshni teshadi" — doimiy amal haqida.
// Bolgʻa bilan bir marta kuchli zarba → taslim boʻlib oʻtiradi → bitta tomchi →
// har kuni bir tomchi (1-kun … 40-kun) → tosh yoriladi, nur chiqadi.

const HANG_L: [number, number] = [-18, 182];
const HANG_R: [number, number] = [18, 182];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const KEYS = keys(
  {
    hipX: 300,
    crouch: 0,
    lean: 4,
    head: 0,
    lFoot: [275, 0],
    rFoot: [325, 0],
    lHand: HANG_L,
    rHand: [34, 72], // bolgʻa yelkada
    grip: 0,
    gripL: [0, 0],
    gripR: [0, 0],
    rock: ROCK_HOME,
    shake: 0,
    hammer: 1,
    cup: 0,
  },
  // ── 1-faza: bor kuch bilan bir zarba ──
  [18, { hipX: 325, rFoot: [340, 30] }],
  [32, { hipX: 350, rFoot: [365, 0], lFoot: [318, 0] }],
  [46, { hipX: 378, lFoot: [395, 28] }],
  [60, { hipX: 418, lFoot: [398, 0], rFoot: [445, 0] }],
  [80, { lean: -14, crouch: 8, head: -6, rHand: [-50, -170], lHand: [-30, -175] }], // koʻtaradi
  [96, { lean: 34, crouch: 48, head: 10, rHand: [95, 40], lHand: [80, 55] }], // ZARBA
  [104, { shake: 7 }],
  [126, { shake: 0, lean: 12, crouch: 18, head: 14, rHand: [60, 120], lHand: [40, 130] }],
  [145, { head: 24, rHand: [20, 170], lHand: [-10, 175] }],
  // ── 2-faza: taslim boʻladi, oʻtirib qoladi, bitta tomchi ──
  [165, { hammer: 0, rHand: HANG_R, lHand: HANG_L }], // bolgʻa tushib ketadi
  [185, { hipX: 395, rFoot: [420, 22] }],
  [200, { hipX: 370, rFoot: [395, 0], lFoot: [345, 0], lean: 6, crouch: 6 }],
  [228, { crouch: 205, lean: 24, head: 38, lFoot: [505, 0], rFoot: [525, 0], lHand: [0, 72], rHand: [12, 62] }],
  [292, { head: 42 }],
  [318, { head: -5, lean: 10 }], // tomchini koʻradi
  [342, { crouch: 0, lean: 2, head: 0, lFoot: [345, 0], rFoot: [395, 0], lHand: HANG_L, rHand: HANG_R }],
  [358, { cup: 1, rHand: [40, 120] }], // kosacha oladi
  // ── 3-faza: har kuni bir tomchi ──
  [372, { hipX: 400, rFoot: [425, 26] }],
  [386, { hipX: 430, rFoot: [455, 0], lFoot: [405, 0] }],
  [400, { hipX: 470, lFoot: [480, 24] }],
  [414, { hipX: 510, lFoot: [490, 0], rFoot: [535, 0] }],
  [432, { lean: 6, rHand: [171, 44] }], // qoʻli tosh ustida
  [596, {}],
  // ── 4-faza: tosh yoriladi ──
  [608, { cup: 0, lean: -4, rHand: [60, 150] }],
  [640, { head: -16, lean: -6, hipX: 490, lFoot: [468, 0], rFoot: [515, 0], lHand: [-120, -150], rHand: [120, -150] }],
  [700, { head: -12, lHand: [-130, -140], rHand: [130, -140] }],
  [780, { head: -6 }],
  // ── 5-faza: final ──
  [820, { head: 0, lean: -2, lHand: [-110, -160], rHand: [110, -160] }],
  [900, {}],
);

// Tomchilar: kosachadan har 15 kadrda bittadan
export const DROP_START = 440;
export const DROP_EVERY = 15;
export const DROP_COUNT = 11;
const FALL = 10; // tushish (kadr)
export const DROP_LANDS = Array.from({ length: DROP_COUNT }, (_, i) => DROP_START + i * DROP_EVERY + FALL);
export const SKY_DROP = { from: 290, land: 305 };
const HIT: [number, number] = [705, 962]; // toshning tepasi

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Bolgʻa: qoʻlda (bilak yoʻnalishida) yoki yerda yotgan holatda
const Hammer: React.FC<{ sk: Skeleton; held: number }> = ({ sk, held }) => {
  const dx = sk.rHand[0] - sk.rElbow[0];
  const dy = sk.rHand[1] - sk.rElbow[1];
  const d = Math.hypot(dx, dy) || 1;
  const ux = dx / d;
  const uy = dy / d;
  const S1: [number, number] = [sk.rHand[0] - ux * 25, sk.rHand[1] - uy * 25];
  const E1: [number, number] = [sk.rHand[0] + ux * 125, sk.rHand[1] + uy * 125];
  // yerda: dastasi biroz qiya, boshi yerga tiralgan
  const S0: [number, number] = [150, GROUND - 7];
  const E0: [number, number] = [287, GROUND - 26];
  const t = held;
  const S: [number, number] = [lerp(S0[0], S1[0], t), lerp(S0[1], S1[1], t)];
  const E: [number, number] = [lerp(E0[0], E1[0], t), lerp(E0[1], E1[1], t)];
  const ang = (Math.atan2(E[1] - S[1], E[0] - S[0]) * 180) / Math.PI;
  return (
    <g>
      <line x1={S[0]} y1={S[1]} x2={E[0]} y2={E[1]} stroke="#6b4a2b" strokeWidth={12} strokeLinecap="round" />
      <rect
        x={-20}
        y={-38}
        width={40}
        height={76}
        rx={8}
        fill={INK}
        transform={`translate(${E[0]} ${E[1]}) rotate(${ang})`}
      />
    </g>
  );
};

// Kosacha (qoʻlda) — har bir tomchida biroz egiladi
const Cup: React.FC<{ sk: Skeleton; o: number; sf: number }> = ({ sk, o, sf }) => {
  if (o <= 0.01) return null;
  const pouring = sf >= 432 && sf < 600;
  let tilt = pouring ? 38 : 0;
  if (pouring) {
    const k = ((sf - DROP_START + 3) % DROP_EVERY) / DROP_EVERY;
    tilt += k < 0.3 ? Math.sin((k / 0.3) * Math.PI) * 14 : 0;
  }
  return (
    <g opacity={o} transform={`translate(${sk.rHand[0]} ${sk.rHand[1] - 6}) rotate(${tilt})`}>
      <path d="M-24,-30 L24,-30 L17,8 Q0,16 -17,8 Z" fill={PAPER} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M-18,-22 L18,-22" stroke="#4aa3df" strokeWidth={7} strokeLinecap="round" />
    </g>
  );
};

const Drop: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <path
    d={`M${x},${y - 20 * s} Q${x + 11 * s},${y - 2 * s} ${x},${y + 8 * s} Q${x - 11 * s},${y - 2 * s} ${x},${y - 20 * s} Z`}
    fill="#4aa3df"
    stroke={INK}
    strokeWidth={3}
  />
);

const Splash: React.FC<{ t: number }> = ({ t }) => (
  <g opacity={1 - t}>
    {[-1, 1].map((side) => (
      <path
        key={side}
        d={`M${HIT[0]},${HIT[1]} q${side * 18 * (0.5 + t)},${-26 * (0.6 + t)} ${side * 36 * (0.5 + t)},${-6}`}
        fill="none"
        stroke="#4aa3df"
        strokeWidth={5}
        strokeLinecap="round"
      />
    ))}
  </g>
);

const Back: React.FC<{ sf: number; sk: Skeleton }> = ({ sf }) => {
  // toshdagi chuqurcha: har tomchida kattalashadi, tosh yorilganda yoʻqoladi
  const landed = DROP_LANDS.filter((l) => sf >= l).length;
  const depth = landed / DROP_COUNT;
  const gone = interpolate(sf, [630, 650], [1, 0], clamp);
  if (depth <= 0 || gone <= 0) return null;
  return (
    <g opacity={gone}>
      <ellipse cx={HIT[0]} cy={HIT[1] + 6} rx={10 + 32 * depth} ry={4 + 10 * depth} fill={INK} opacity={0.85} />
      <ellipse cx={HIT[0]} cy={HIT[1] + 4} rx={(10 + 32 * depth) * 0.55} ry={(4 + 10 * depth) * 0.5} fill="#4aa3df" opacity={0.7} />
    </g>
  );
};

const Front: React.FC<{ sf: number; sk: Skeleton }> = ({ sf, sk }) => {
  const P = KEYS_POSE(sf);
  const drops: JSX.Element[] = [];
  // osmondan tushgan birinchi tomchi
  if (sf >= SKY_DROP.from && sf < SKY_DROP.land) {
    const t = (sf - SKY_DROP.from) / (SKY_DROP.land - SKY_DROP.from);
    drops.push(<Drop key="sky" x={HIT[0]} y={lerp(380, HIT[1], t * t)} s={1.3} />);
  }
  if (sf >= SKY_DROP.land && sf < SKY_DROP.land + 10) drops.push(<Splash key="ss" t={(sf - SKY_DROP.land) / 10} />);
  // kosachadan tomchilar
  DROP_LANDS.forEach((land, i) => {
    const start = land - FALL;
    if (sf >= start && sf < land) {
      const t = (sf - start) / FALL;
      const sx = sk.rHand[0] + 18;
      drops.push(<Drop key={`d${i}`} x={lerp(sx, HIT[0], t)} y={lerp(sk.rHand[1] + 10, HIT[1], t * t)} />);
    }
    if (sf >= land && sf < land + 8) drops.push(<Splash key={`s${i}`} t={(sf - land) / 8} />);
  });
  return (
    <g>
      {P.hammer !== undefined && P.hammer < 1.01 && <Hammer sk={sk} held={P.hammer} />}
      <Cup sk={sk} o={P.cup ?? 0} sf={sf} />
      {drops}
    </g>
  );
};

// Ekran tepasida kunlar hisoblagichi
const Overlay: React.FC<{ sf: number }> = ({ sf }) => {
  const o = interpolate(sf, [420, 435, 598, 612], [0, 1, 1, 0], clamp);
  if (o <= 0) return null;
  const landed = DROP_LANDS.filter((l) => sf >= l).length;
  const p = landed / DROP_COUNT;
  const day = Math.max(1, Math.round(1 + 39 * Math.pow(p, 1.25)));
  const last = DROP_LANDS[Math.max(0, landed - 1)];
  const bump = landed > 0 ? spring({ frame: sf - last, fps: 30, config: { damping: 9, stiffness: 260 } }) : 1;
  return (
    <div
      style={{
        position: "absolute",
        top: 210,
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 18,
        opacity: o,
        fontFamily: "'Montserrat', 'Inter', 'Segoe UI', Arial, sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <div
          style={{
            width: 54,
            height: 54,
            borderRadius: "50%",
            background: FIRE[0],
            border: `6px solid ${INK}`,
            transform: `rotate(${sf * 4}deg)`,
          }}
        />
        <div
          style={{
            fontSize: 104,
            fontWeight: 900,
            color: INK,
            letterSpacing: -2,
            transform: `scale(${1 + 0.18 * (1 - bump)})`,
          }}
        >
          {day}-kun
        </div>
      </div>
      <div style={{ width: 520, height: 16, borderRadius: 8, border: `5px solid ${INK}`, overflow: "hidden" }}>
        <div style={{ width: `${p * 100}%`, height: "100%", background: "#4aa3df" }} />
      </div>
    </div>
  );
};

import { poseAt } from "../rig";
const KEYS_POSE = (sf: number) => poseAt(KEYS, sf);

export const DROP_STORY: StoryDef = {
  keys: KEYS,
  phases: [0, 150, 360, 600, 780, 900],
  crack: (sf) =>
    sf < DROP_START ? 0 : sf < 600 ? 0.6 * Math.min(1, (sf - DROP_START) / 160) : Math.min(1, 0.6 + (0.4 * (sf - 600)) / 30),
  burst: 630,
  light: [720, 1080],
  shakes: [
    { at: 96, amp: 16, dur: 22 },
    { at: 165, amp: 5, dur: 12 },
    { at: 386, amp: 7, dur: 16 },
    { at: 630, amp: 22, dur: 30 },
  ],
  dust: [
    { at: 96, x: 690, spread: 160 },
    { at: 165, x: 320, spread: 110, n: 10 },
  ],
  step: { at: 386, x: 455 },
  doubt: [232, 296],
  sprout: { at: 650, x: 640 },
  Back,
  Front,
  Overlay,
};
