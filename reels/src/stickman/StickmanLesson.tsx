import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  CTA,
  CTA_HINT,
  CTA_SUB,
  FINAL_TITLE,
  FIRE,
  FPS,
  GROUND,
  INK,
  MUSIC,
  PAPER,
  SFX_BURST,
  SFX_THUD,
  SUBTITLES,
  T,
  TOTAL,
} from "./config";
import { Figure } from "./Figure";
import { Light } from "./Light";
import { poseAt, solve } from "./rig";
import { Rock } from "./Rock";
import { MOMENT, STORY } from "./story";

// Sahna umumiy kattalashtirilishi (stickman ekranda kattaroq koʻrinsin)
const BASE_SCALE = 1.15;
const FONT = "'Montserrat', 'Inter', 'Segoe UI', Arial, sans-serif";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const StickmanLesson: React.FC = () => {
  const frame = useCurrentFrame();
  const sk = solve(poseAt(STORY, frame), frame);

  // Kamera: ikkilanishda yaqinlashadi, nurda uzoqlashadi
  const zoom = interpolate(
    frame,
    [0, T.doubt[0], T.doubt[1], T.step[0] + 60, T.light[0], T.light[1], TOTAL],
    [1, 1, 1.14, 1.0, 1.0, 0.94, 0.94],
    { ...clamp, easing: Easing.inOut(Easing.sin) },
  );

  const crack = interpolate(frame, [MOMENT.crack, MOMENT.burst], [0, 1], clamp);
  const split = interpolate(frame, [MOMENT.burst, MOMENT.burst + 30], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  const lightT = interpolate(frame, [MOMENT.burst - 4, TOTAL], [0, 1], clamp);
  const glow = interpolate(frame, [MOMENT.burst, MOMENT.burst + 40], [0, 1], clamp);
  const flash = interpolate(frame, [MOMENT.burst, MOMENT.burst + 3, MOMENT.burst + 18], [0, 0.9, 0], clamp);
  const lightPos: [number, number] = frame < MOMENT.burst ? [sk.rock[0], sk.rock[1]] : [488, 560];

  return (
    <AbsoluteFill style={{ backgroundColor: PAPER }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <g transform={`translate(560 1150) scale(${zoom * BASE_SCALE}) translate(-560 -1150)`}>
          <Light x={lightPos[0]} y={lightPos[1]} t={lightT} frame={frame} />

          {/* yer */}
          <line x1={70} y1={GROUND} x2={1010} y2={GROUND} stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <StepRipple frame={frame} />

          <Rock x={sk.rock[0]} y={sk.rock[1]} rot={sk.rock[2]} crack={crack} split={split} />
          <Figure s={sk} glow={glow} />
          <Doubt frame={frame} head={sk.head} />
        </g>
      </svg>

      <AbsoluteFill style={{ backgroundColor: "#fff3c4", opacity: flash }} />

      <Subtitles frame={frame} />
      <Final frame={frame} />

      {/* Audio */}
      <Audio
        src={staticFile(MUSIC)}
        volume={(f) => interpolate(f, [0, 12, TOTAL - 25, TOTAL], [0, 0.9, 0.9, 0], clamp)}
      />
      <Sequence from={SFX_THUD.at} durationInFrames={FPS * 3}>
        <Audio src={staticFile(SFX_THUD.file)} volume={0.85} />
      </Sequence>
      <Sequence from={SFX_BURST.at} durationInFrames={FPS * 5}>
        <Audio src={staticFile(SFX_BURST.file)} volume={0.8} />
      </Sequence>
    </AbsoluteFill>
  );
};

// Birinchi qadam yerga tekkanda tarqaladigan toʻlqin
const StepRipple: React.FC<{ frame: number }> = ({ frame }) => {
  const t = interpolate(frame, [MOMENT.firstStep, MOMENT.firstStep + 40], [0, 1], clamp);
  if (t <= 0 || t >= 1) return null;
  return (
    <>
      {[0, 0.25].map((d) => {
        const k = Math.max(0, (t - d) / (1 - d));
        return (
          <ellipse
            key={d}
            cx={482}
            cy={GROUND}
            rx={30 + 230 * k}
            ry={6 + 26 * k}
            fill="none"
            stroke={FIRE[1]}
            strokeWidth={7 * (1 - k) + 1}
            opacity={1 - k}
          />
        );
      })}
    </>
  );
};

// Ikkilanish: bosh ustida "?" belgisi
const Doubt: React.FC<{ frame: number; head: [number, number] }> = ({ frame, head }) => {
  const o = interpolate(frame, [200, 215, 330, 350], [0, 1, 1, 0], clamp);
  if (o <= 0) return null;
  const bob = Math.sin(frame / 8) * 6;
  return (
    <text
      x={head[0] + 30}
      y={head[1] - 75 + bob}
      fontSize={92}
      fontWeight={900}
      fontFamily={FONT}
      fill={INK}
      opacity={o}
      transform={`rotate(${Math.sin(frame / 14) * 8} ${head[0] + 50} ${head[1] - 100})`}
    >
      ?
    </text>
  );
};

const Subtitles: React.FC<{ frame: number }> = ({ frame }) => {
  const sec = frame / FPS;
  const cur = SUBTITLES.find(([a, b]) => sec >= a - 0.3 && sec <= b + 0.3);
  if (!cur) return null;
  const [a, b, text] = cur;
  const o = interpolate(sec, [a - 0.3, a, b, b + 0.3], [0, 1, 1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        top: 1430,
        left: 90,
        right: 90,
        textAlign: "center",
        fontFamily: FONT,
        fontSize: 56,
        fontWeight: 700,
        lineHeight: 1.25,
        color: INK,
        opacity: o,
        transform: `translateY(${(1 - o) * 18}px)`,
      }}
    >
      {text}
    </div>
  );
};

// 26–30 s: "Bir qadam — yangi dunyo" + kuchli CTA
const Final: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  const f = frame - T.final[0];
  if (f < 0) return null;
  const l1 = spring({ frame: f, fps, config: { damping: 13 } });
  const l2 = spring({ frame: f - 8, fps, config: { damping: 13 } });
  const underline = interpolate(f, [16, 34], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const btn = spring({ frame: f - 30, fps, config: { damping: 10, stiffness: 160 } });
  const pulse = f > 50 ? 1 + 0.045 * Math.sin((f - 50) / 4.5) : 1;
  const sub = interpolate(f, [52, 66], [0, 1], clamp);

  const title: React.CSSProperties = {
    fontFamily: FONT,
    fontWeight: 900,
    fontSize: 118,
    color: INK,
    lineHeight: 1.02,
    letterSpacing: -3,
  };

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 200, width: "100%", textAlign: "center" }}>
        <div style={{ ...title, opacity: l1, transform: `scale(${interpolate(l1, [0, 1], [0.7, 1])})` }}>
          {FINAL_TITLE[0]}
        </div>
        <div style={{ ...title, opacity: l2, transform: `scale(${interpolate(l2, [0, 1], [0.7, 1])})` }}>
          {FINAL_TITLE[1]}
        </div>
        <div
          style={{
            margin: "18px auto 0",
            height: 14,
            width: 560 * underline,
            borderRadius: 7,
            background: `linear-gradient(90deg, ${FIRE[0]}, ${FIRE[2]})`,
          }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          top: 1395,
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 30,
        }}
      >
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 900,
            fontSize: 50,
            color: PAPER,
            background: INK,
            padding: "34px 56px",
            borderRadius: 999,
            boxShadow: `0 0 0 8px ${FIRE[0]}, 0 24px 60px rgba(255,140,20,0.45)`,
            opacity: btn,
            transform: `scale(${interpolate(btn, [0, 1], [0.5, 1]) * pulse})`,
          }}
        >
          {CTA} →
        </div>
        <div style={{ fontFamily: FONT, fontSize: 44, fontWeight: 700, color: INK, opacity: sub }}>
          {CTA_SUB}
        </div>
        <div style={{ fontFamily: FONT, fontSize: 34, fontWeight: 600, color: "#666", opacity: sub }}>
          {CTA_HINT}
        </div>
      </div>
    </AbsoluteFill>
  );
};
