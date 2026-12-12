import { AbsoluteFill, interpolate, random } from "remotion";
import { FIRE, GROUND, INK } from "./config";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Barcha effektlar "hikoya kadri" (story frame) bilan ishlaydi.
export const EVENTS = {
  thud: 127, // tosh tushadi
  firstStep: 430, // birinchi qadam
  burst: 630, // tosh yoriladi
  doubt: [190, 350] as const, // ikkilanish
  sprout: 650, // nihollar
};

// Ekran silkinishi: [x, y] px
export const cameraShake = (sf: number): [number, number] => {
  const hit = (at: number, amp: number, dur: number) => {
    const t = (sf - at) / dur;
    if (t < 0 || t > 1) return 0;
    return amp * (1 - t) * (1 - t);
  };
  const a = hit(EVENTS.thud, 14, 22) + hit(EVENTS.firstStep, 9, 18) + hit(EVENTS.burst, 22, 30);
  return [Math.sin(sf * 3.1) * a, Math.cos(sf * 2.3) * a * 0.7];
};

// Chang zarralari (tosh tushganda va birinchi qadamda)
export const Dust: React.FC<{ sf: number; at: number; x: number; spread: number; n?: number }> = ({
  sf,
  at,
  x,
  spread,
  n = 22,
}) => {
  const t = (sf - at) / 40;
  if (t < 0 || t > 1) return null;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const dir = random(`d${at}-${i}`) < 0.5 ? -1 : 1;
        const sp = spread * (0.4 + random(`s${at}-${i}`) * 0.8);
        const px = x + dir * sp * Math.sqrt(t) + dir * 20;
        const py = GROUND - 8 - (40 + random(`h${at}-${i}`) * 90) * Math.sin(Math.min(1, t * 1.4) * Math.PI * 0.6);
        const r = (6 + random(`r${at}-${i}`) * 12) * (1 + t);
        return <circle key={i} cx={px} cy={py} r={r} fill="#9a9a9a" opacity={0.45 * (1 - t)} />;
      })}
    </g>
  );
};

// Birinchi qadamda oyoq atrofida siyoh "portlash" chiziqlari + qolgan oltin iz
export const StepBurst: React.FC<{ sf: number; x: number }> = ({ sf, x }) => {
  const t = (sf - EVENTS.firstStep) / 18;
  const trail = interpolate(sf, [EVENTS.firstStep, EVENTS.firstStep + 10, EVENTS.burst + 100], [0, 1, 0.8], clamp);
  return (
    <g>
      {trail > 0 && (
        <ellipse cx={x} cy={GROUND + 2} rx={46} ry={9} fill={FIRE[1]} opacity={0.55 * trail} />
      )}
      {t >= 0 && t <= 1 &&
        Array.from({ length: 9 }, (_, i) => {
          const a = Math.PI + (i / 8) * Math.PI; // yuqori yarim doira
          const r1 = 50 + 70 * t;
          const r2 = r1 + 40 * (1 - t);
          return (
            <line
              key={i}
              x1={x + Math.cos(a) * r1}
              y1={GROUND + Math.sin(a) * r1 * 0.8}
              x2={x + Math.cos(a) * r2}
              y2={GROUND + Math.sin(a) * r2 * 0.8}
              stroke={INK}
              strokeWidth={7}
              strokeLinecap="round"
              opacity={1 - t}
            />
          );
        })}
    </g>
  );
};

// Nur chiqqanda tarqaladigan zarb toʻlqini
export const Shockwave: React.FC<{ sf: number; x: number; y: number }> = ({ sf, x, y }) => {
  return (
    <g>
      {[0, 8, 16].map((d) => {
        const t = (sf - EVENTS.burst - d) / 36;
        if (t < 0 || t > 1) return null;
        return (
          <circle
            key={d}
            cx={x}
            cy={y}
            r={60 + 900 * t}
            fill="none"
            stroke={FIRE[d === 0 ? 2 : 1]}
            strokeWidth={22 * (1 - t) + 2}
            opacity={1 - t}
          />
        );
      })}
    </g>
  );
};

// Yer chizigʻi markazdan chetlarga oltin rangga kiradi
export const GoldGround: React.FC<{ sf: number; x: number }> = ({ sf, x }) => {
  const t = interpolate(sf, [EVENTS.burst + 4, EVENTS.burst + 60], [0, 1], clamp);
  if (t <= 0) return null;
  const half = 520 * t;
  return (
    <line
      x1={x - half}
      y1={GROUND}
      x2={x + half}
      y2={GROUND}
      stroke={FIRE[1]}
      strokeWidth={9}
      strokeLinecap="round"
    />
  );
};

// "Yangi dunyo": yer boʻylab nihollar unib chiqadi (markazdan chetga)
const SPROUTS = Array.from({ length: 16 }, (_, i) => {
  const side = i % 2 === 0 ? -1 : 1;
  const k = Math.floor(i / 2) + 1;
  return { x: 488 + side * (70 + k * 58 + random(`sx${i}`) * 20), h: 40 + random(`sh${i}`) * 55, delay: k * 5 };
});

export const Sprouts: React.FC<{ sf: number }> = ({ sf }) => (
  <g strokeLinecap="round" strokeLinejoin="round" fill="none">
    {SPROUTS.map((s, i) => {
      const g = interpolate(sf, [EVENTS.sprout + s.delay, EVENTS.sprout + s.delay + 26], [0, 1], clamp);
      if (g <= 0) return null;
      const sway = Math.sin(sf / 9 + i) * 4 * g;
      const top: [number, number] = [s.x + sway, GROUND - s.h * g];
      const leaf = 18 * Math.max(0, (g - 0.4) / 0.6);
      return (
        <g key={i}>
          <path d={`M${s.x},${GROUND} Q${s.x - 6},${GROUND - s.h * 0.5 * g} ${top[0]},${top[1]}`} stroke={INK} strokeWidth={6} />
          {leaf > 0 && (
            <>
              <path
                d={`M${top[0]},${top[1] + 14} q${-leaf},${-leaf * 0.4} ${-leaf * 1.3},${-leaf}`}
                stroke="#3f8f3a"
                strokeWidth={8}
              />
              <path
                d={`M${top[0]},${top[1] + 6} q${leaf},${-leaf * 0.4} ${leaf * 1.3},${-leaf}`}
                stroke="#3f8f3a"
                strokeWidth={8}
              />
            </>
          )}
          {i % 3 === 0 && g >= 1 && (
            <circle cx={top[0]} cy={top[1] - 6} r={9} fill={FIRE[0]} stroke={INK} strokeWidth={4} />
          )}
        </g>
      );
    })}
  </g>
);

// Ikkilanish: bosh ustida qora chiziqli bulut va "?"
export const DoubtCloud: React.FC<{ sf: number; head: [number, number]; font: string }> = ({ sf, head, font }) => {
  const o = interpolate(sf, [EVENTS.doubt[0], EVENTS.doubt[0] + 15, EVENTS.doubt[1] - 20, EVENTS.doubt[1]], [0, 1, 1, 0], clamp);
  if (o <= 0) return null;
  const cx = head[0] + 70;
  const cy = head[1] - 140 + Math.sin(sf / 8) * 6;
  // qoʻlda chizilgandek "chalkash" doira
  const pts = Array.from({ length: 40 }, (_, i) => {
    const a = (i / 40) * Math.PI * 2 * 2.2 + sf / 20;
    const r = 70 + 14 * Math.sin(i * 1.7 + sf / 6) + random(`c${i}`) * 10;
    return `${cx + Math.cos(a) * r * 1.25},${cy + Math.sin(a) * r * 0.8}`;
  });
  return (
    <g opacity={o}>
      <circle cx={head[0] + 28} cy={head[1] - 62} r={8} fill={INK} />
      <circle cx={head[0] + 44} cy={head[1] - 86} r={12} fill={INK} />
      <polyline points={pts.join(" ")} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" opacity={0.85} />
      <text
        x={cx}
        y={cy + 30}
        textAnchor="middle"
        fontSize={86}
        fontWeight={900}
        fontFamily={font}
        fill={INK}
        transform={`rotate(${Math.sin(sf / 14) * 8} ${cx} ${cy})`}
      >
        ?
      </text>
    </g>
  );
};

// Yurak urishi bilan ekran chetlari qorayib-yorishadi (real kadr, SFX bilan sinxron)
export const HeartVignette: React.FC<{ frame: number; beats: number[]; fps: number; from: number; to: number }> = ({
  frame,
  beats,
  fps,
  from,
  to,
}) => {
  if (frame < from || frame > to) return null;
  const env = interpolate(frame, [from, from + 15, to - 20, to], [0, 1, 1, 0], clamp);
  let pulse = 0;
  for (const b of beats) {
    const d = frame - Math.round(b * fps);
    if (d >= 0 && d < 14) pulse = Math.max(pulse, 1 - d / 14);
  }
  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(20,20,20,0.55) 100%)",
        opacity: env * (0.35 + 0.65 * pulse),
      }}
    />
  );
};
