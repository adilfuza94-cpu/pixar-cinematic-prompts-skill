import { Easing, interpolate, random, spring } from "remotion";
import { FIRE, GROUND, INK, PAPER } from "../config";
import { keys, poseAt, ROCK_HOME, Skeleton } from "../rig";
import { StoryDef } from "../storyDef";

// 3-hikoya: "Qum soati" — Islom va zamon (Asr surasi).
// Telefonga botib vaqt oʻtadi → "Asr vaqti" bildirishnomasi → qum deyarli tugagan →
// telefonni qoʻyib, qum soatini agʻdaradi → nur, Asr surasidagi 4 sifat.

const HANG_L: [number, number] = [-18, 182];
const HANG_R: [number, number] = [18, 182];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const FONT = "'Montserrat', 'Inter', 'Segoe UI', Arial, sans-serif";

const PHONE_L: [number, number] = [42, -4];
const PHONE_R: [number, number] = [58, -22];

const KEYS = keys(
  {
    hipX: 400,
    crouch: 0,
    lean: 6,
    head: 28,
    lFoot: [378, 0],
    rFoot: [425, 0],
    lHand: PHONE_L,
    rHand: PHONE_R,
    grip: 0,
    gripL: [0, 0],
    gripR: [0, 0],
    rock: ROCK_HOME,
    shake: 0,
    phone: 1,
  },
  // ── 1-faza: telefonga tikilgan ──
  [60, { lean: 8 }],
  [120, { lean: 5, head: 30 }],
  // ── 2-faza: vaqt oʻtadi, bukchayadi ──
  [250, { lean: 14, head: 36, crouch: 18 }],
  [345, { lean: 19, head: 40, crouch: 30 }],
  // ── 3-faza: "Asr vaqti" — uygʻonish ──
  [392, { head: 18 }],
  [410, { head: -10, lean: 0, crouch: 6 }], // qum soatiga qaraydi
  [440, { rHand: [30, 120], lHand: HANG_L }], // telefonni tushiradi
  [460, { phone: 0, rHand: HANG_R, head: -4 }],
  [478, { hipX: 430, rFoot: [455, 26] }],
  [492, { hipX: 460, rFoot: [485, 0], lFoot: [435, 0] }],
  [506, { hipX: 490, lFoot: [512, 24] }],
  [520, { hipX: 520, lFoot: [515, 0], rFoot: [555, 0] }],
  [570, { crouch: 20, lean: 14, head: -2, lHand: [76, 90], rHand: [85, 140] }], // qum soatini ushlaydi
  [596, { shake: 3 }],
  // ── 4-faza: agʻdaradi → nur ──
  [600, { shake: 0 }],
  [615, { lean: 20, lHand: [100, 60], rHand: [100, 110] }],
  [636, { lean: -4, crouch: 0, head: -14, hipX: 500, lFoot: [478, 0], rFoot: [525, 0], lHand: [-120, -150], rHand: [120, -150] }],
  [700, { head: -12, lHand: [-130, -140], rHand: [130, -140] }],
  [780, { head: -6 }],
  // ── 5-faza: final ──
  [820, { head: 0, lean: -2, lHand: [-110, -160], rHand: [110, -160] }],
  [900, {}],
);

const HG = { x: 730, y: GROUND - 155, h: 310, w: 190 };
const FLIP: [number, number] = [600, 630];
export const NOTIFY_AT = 380; // "Asr vaqti kirdi"

// Qum soati: qum yuqoridan pastga oqadi; agʻdarilgandan keyin oltin rangda qaytadan
const Hourglass: React.FC<{ sf: number }> = ({ sf }) => {
  const rot = interpolate(sf, FLIP, [0, 180], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const flipped = sf >= FLIP[1];
  const top = flipped
    ? interpolate(sf, [FLIP[1] + 10, 900], [0.96, 0.6], clamp)
    : interpolate(sf, [0, 560], [1, 0.04], clamp);
  const bottom = 1 - top;
  const sand = flipped ? FIRE[0] : "#d9a441";
  const flowing = (sf < FLIP[0] - 4 || sf > FLIP[1] + 8) && top > 0.02;
  const glass =
    "M-80,-137 C-80,-40 -12,-20 -8,0 C-12,20 -80,40 -80,137 L80,137 C80,40 12,20 8,0 C12,-20 80,-40 80,-137 Z";
  const BULB = 125;
  return (
    <g transform={`translate(${HG.x} ${HG.y}) rotate(${rot})`}>
      <defs>
        <clipPath id="hg-glass">
          <path d={glass} />
        </clipPath>
      </defs>
      <path d={glass} fill={PAPER} />
      <g clipPath="url(#hg-glass)">
        <rect x={-90} y={-8 - top * BULB} width={180} height={top * BULB} fill={sand} />
        <rect x={-90} y={137 - bottom * BULB} width={180} height={bottom * BULB} fill={sand} />
        <ellipse cx={0} cy={137 - bottom * BULB} rx={60 * Math.min(1, bottom * 3)} ry={16} fill={sand} />
        {flowing && (
          <line
            x1={0}
            y1={-6}
            x2={0}
            y2={137 - bottom * BULB}
            stroke={sand}
            strokeWidth={6}
            strokeDasharray="10 6"
            strokeDashoffset={-sf * 3}
          />
        )}
      </g>
      <path d={glass} fill="none" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <rect x={-108} y={-160} width={216} height={22} rx={8} fill={INK} />
      <rect x={-108} y={138} width={216} height={22} rx={8} fill={INK} />
      <line x1={-98} y1={-140} x2={-98} y2={140} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <line x1={98} y1={-140} x2={98} y2={140} stroke={INK} strokeWidth={9} strokeLinecap="round" />
    </g>
  );
};

// Bildirishnomalar (1–2-faza): telefondan otilib chiqib, yuqoriga suzadi
export const NOTES = [
  { at: 18, text: "♥ 128" },
  { at: 48, text: "+5 xabar" },
  { at: 78, text: "Yangi video" },
  { at: 112, text: "♥ 2.4K" },
  { at: 150, text: "Trend!" },
  { at: 182, text: "+12 xabar" },
  { at: 214, text: "♥ 9.1K" },
  { at: 246, text: "Yana 1 video" },
  { at: 278, text: "+30" },
  { at: 310, text: "Story" },
  { at: 336, text: "♥ 15K" },
];

const Bubble: React.FC<{ x: number; y: number; text: string; gold?: boolean; scale?: number; o: number }> = ({
  x,
  y,
  text,
  gold,
  scale = 1,
  o,
}) => {
  const w = (text.length * 19 + 40) * scale;
  const h = 54 * scale;
  return (
    <g opacity={o} transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={gold ? FIRE[0] : PAPER} stroke={INK} strokeWidth={5} />
      <text x={0} y={11 * scale} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30 * scale} fill={INK}>
        {text}
      </text>
    </g>
  );
};

const Phone: React.FC<{ sk: Skeleton; sf: number; o: number }> = ({ sk, sf, o }) => {
  if (o <= 0.01) return null;
  const buzz = sf >= NOTIFY_AT && sf < NOTIFY_AT + 24 ? Math.sin(sf * 2.6) * 5 : 0;
  const [x, y] = [sk.rHand[0] + buzz, sk.rHand[1] - 20];
  const scroll = (sf * 3) % 26;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) rotate(-12)`}>
      <rect x={-26} y={-46} width={52} height={92} rx={10} fill={INK} />
      <rect x={-20} y={-38} width={40} height={74} rx={5} fill="#dff1ff" />
      <g clipPath="inset(0)">
        {[0, 1, 2, 3].map((i) => {
          const ly = -30 + ((i * 26 - scroll + 104) % 104) * 0.66;
          return <rect key={i} x={-14} y={ly} width={28} height={10} rx={3} fill="#8fb8d9" />;
        })}
      </g>
      {buzz !== 0 &&
        [1, 2].map((k) => (
          <path
            key={k}
            d={`M${34 + k * 12},-24 q8,24 0,48`}
            fill="none"
            stroke={INK}
            strokeWidth={4}
            strokeLinecap="round"
          />
        ))}
    </g>
  );
};

const KP = (sf: number) => poseAt(KEYS, sf);

const Front: React.FC<{ sf: number; sk: Skeleton }> = ({ sf, sk }) => {
  const P = KP(sf);
  const px = sk.rHand[0];
  const py = sk.rHand[1] - 60;
  const notes = NOTES.map((n, i) => {
    const t = (sf - n.at) / 48;
    if (t < 0 || t > 1) return null;
    const dx = (random(`n${i}`) - 0.5) * 260;
    return <Bubble key={i} x={px + dx * Math.sqrt(t)} y={py - 30 - 170 * t} text={n.text} o={t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85} />;
  });
  // "Asr vaqti kirdi" — oltin bildirishnoma
  const asr = spring({ frame: sf - NOTIFY_AT, fps: 30, config: { damping: 11 } });
  const asrO = interpolate(sf, [NOTIFY_AT, NOTIFY_AT + 6, 470, 490], [0, 1, 1, 0], clamp);
  // "!" — anglash
  const bang = interpolate(sf, [408, 414, 452, 466], [0, 1, 1, 0], clamp);
  return (
    <g>
      <Phone sk={sk} sf={sf} o={P.phone ?? 0} />
      {notes}
      {asrO > 0 && <Bubble x={px + 20} y={py - 150} text="Asr vaqti kirdi" gold scale={asr * 1.25} o={asrO} />}
      {bang > 0 && (
        <text
          x={sk.head[0] - 110}
          y={sk.head[1] + 30}
          fontFamily={FONT}
          fontWeight={900}
          fontSize={110 * (0.6 + 0.4 * bang)}
          fill={INK}
          opacity={bang}
        >
          !
        </text>
      )}
    </g>
  );
};

const Back: React.FC<{ sf: number; sk: Skeleton }> = ({ sf }) => <Hourglass sf={sf} />;

// Asr surasidagi 4 sifat — ovoz aytgan paytda chiqadi (hikoya kadrlari episodes.ts da moslangan)
export const QUALITY_AT = { iymon: 691, amal: 707, haq: 735, sabr: 744 };
const QUALITIES: [keyof typeof QUALITY_AT, string][] = [
  ["iymon", "Iymon"],
  ["amal", "Solih amal"],
  ["haq", "Haqni tavsiya"],
  ["sabr", "Sabrni tavsiya"],
];

const Overlay: React.FC<{ sf: number }> = ({ sf }) => {
  // Ekran vaqti hisoblagichi
  const o = interpolate(sf, [150, 168, 372, 392], [0, 1, 1, 0], clamp);
  const hours = interpolate(sf, [150, 370], [0.4, 6.75], clamp);
  const h = Math.floor(hours);
  const m = Math.floor((hours - h) * 60);
  // 4 sifat
  const qo = interpolate(sf, [680, 690, 772, 786], [0, 1, 1, 0], clamp);
  return (
    <>
      {o > 0 && (
        <div
          style={{
            position: "absolute",
            top: 200,
            width: "100%",
            textAlign: "center",
            fontFamily: FONT,
            color: INK,
            opacity: o,
          }}
        >
          <div style={{ fontSize: 44, fontWeight: 700, color: "#555" }}>Ekran vaqti</div>
          <div style={{ fontSize: 120, fontWeight: 900, letterSpacing: -3, color: hours > 4 ? "#c0392b" : INK }}>
            {h} soat {String(m).padStart(2, "0")} daq
          </div>
        </div>
      )}
      {qo > 0 && (
        <div
          style={{
            position: "absolute",
            top: 190,
            left: 70,
            right: 70,
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 22,
            opacity: qo,
          }}
        >
          {QUALITIES.map(([k, label], i) => {
            const s = spring({ frame: sf - QUALITY_AT[k], fps: 30, config: { damping: 10, stiffness: 180 } });
            return (
              <div
                key={k}
                style={{
                  fontFamily: FONT,
                  fontWeight: 900,
                  fontSize: 50,
                  color: INK,
                  background: i % 2 === 0 ? FIRE[0] : PAPER,
                  border: `6px solid ${INK}`,
                  borderRadius: 999,
                  padding: "18px 38px",
                  boxShadow: `0 8px 0 ${INK}`,
                  opacity: s,
                  transform: `translateY(${(1 - s) * 50}px) scale(${interpolate(s, [0, 1], [0.5, 1])})`,
                }}
              >
                {i + 1}. {label}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
};

export const TIME_STORY: StoryDef = {
  keys: KEYS,
  phases: [0, 150, 360, 600, 780, 900],
  crack: [9999, 10000], // tosh yoʻq
  burst: FLIP[1],
  light: [HG.x, HG.y],
  hideRock: true,
  shakes: [
    { at: NOTIFY_AT, amp: 5, dur: 14 },
    { at: FLIP[1], amp: 18, dur: 28 },
  ],
  dust: [{ at: FLIP[1], x: HG.x, spread: 200 }],
  doubt: undefined,
  sprout: { at: 650, x: 620 },
  Back,
  Front,
  Overlay,
};
