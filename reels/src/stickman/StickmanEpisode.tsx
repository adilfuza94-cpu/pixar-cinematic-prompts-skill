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
import { loadFont } from "@remotion/fonts";
import { FIRE, FPS, GROUND, INK, PAPER } from "./config";
import { Episode, episodeFrames, fromStory, storyOf, toStory } from "./episode";
import { EPISODES } from "./episodes";
import { Figure } from "./Figure";
import { Light } from "./Light";
import { poseAt, solve } from "./rig";
import { Rock } from "./Rock";
import { cameraShake, Dust, DoubtCloud, GoldGround, HeartVignette, Shockwave, Sprouts, StepBurst } from "./Effects";

// Sahna umumiy kattalashtirilishi (stickman ekranda kattaroq koʻrinsin)
const BASE_SCALE = 1.15;
// Arabcha matn uchun Amiri shrifti (public/fonts, OFL litsenziya)
loadFont({ family: "Amiri", url: staticFile("fonts/Amiri-Bold.woff2"), weight: "700" });
loadFont({ family: "Amiri", url: staticFile("fonts/Amiri-Regular.woff2"), weight: "400" });

const FONT = "'Montserrat', 'Inter', 'Segoe UI', Arial, sans-serif";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const StickmanEpisode: React.FC<{ id: string }> = ({ id }) => {
  const ep = EPISODES[id];
  const realFrame = useCurrentFrame();
  const total = episodeFrames(ep, FPS);
  const st = storyOf(ep);
  const P = st.phases;
  // stickman, kamera va effektlar "hikoya vaqti"da yuradi (ovozga qarab choʻzilgan)
  const frame = toStory(ep, FPS, realFrame);
  const pose = poseAt(st.keys, frame);
  // nafas olish: tinch turganda gavda sekin koʻtarilib-tushadi
  if (ep.fx && pose.shake === 0) pose.crouch += 3 * Math.sin(frame / 16);
  const sk = solve(pose, frame);
  const [shx, shy] = ep.fx ? cameraShake(frame, st.shakes) : [0, 0];

  // Kamera: ikkilanishda yaqinlashadi, nurda uzoqlashadi
  const zoom = interpolate(
    frame,
    [0, P[1], P[2], P[2] + 60, P[3], P[4], ep.final.arabic ? P[4] + 25 : P[5]],
    [1, 1, 1.14, 1.0, 1.0, 0.94, ep.final.arabic ? 0.8 : 0.94],
    { ...clamp, easing: Easing.inOut(Easing.sin) },
  );

  const B = st.burst;
  const crack = typeof st.crack === "function" ? st.crack(frame) : interpolate(frame, st.crack, [0, 1], clamp);
  const split = interpolate(frame, [B, B + 30], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const lightT = interpolate(frame, [B - 4, P[5]], [0, 1], clamp);
  const glow = interpolate(frame, [B, B + 40], [0, 1], clamp);
  const flash = interpolate(frame, [B, B + 3, B + 18], [0, 0.9, 0], clamp);
  const lightPos: [number, number] = st.lightFollowsRock && frame < B ? [sk.rock[0], sk.rock[1]] : st.light;
  const { Back, Front, Overlay } = st;

  return (
    <AbsoluteFill style={{ backgroundColor: PAPER }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <g transform={`translate(${560 + shx} ${1150 + shy}) scale(${zoom * BASE_SCALE}) translate(-560 -1150)`}>
          <Light x={lightPos[0]} y={lightPos[1]} t={lightT} frame={frame} />
          {ep.fx && <Shockwave sf={frame} at={B} x={lightPos[0]} y={lightPos[1]} />}

          {/* yer */}
          <line x1={70} y1={GROUND} x2={1010} y2={GROUND} stroke={INK} strokeWidth={7} strokeLinecap="round" />
          {ep.fx && <GoldGround sf={frame} at={B} x={st.sprout.x} />}
          {st.step && <StepRipple frame={frame} at={st.step.at} x={st.step.x} />}
          {ep.fx && st.step && <StepBurst sf={frame} at={st.step.at} x={st.step.x} />}
          {ep.fx && <Sprouts sf={frame} at={st.sprout.at} cx={st.sprout.x} />}

          {!st.hideRock && <Rock x={sk.rock[0]} y={sk.rock[1]} rot={sk.rock[2]} crack={crack} split={split} />}
          {Back && <Back sf={frame} sk={sk} />}
          {ep.fx && st.dust.map((d) => <Dust key={d.at} sf={frame} at={d.at} x={d.x} spread={d.spread} n={d.n} />)}
          <Figure s={sk} glow={glow} />
          {Front && <Front sf={frame} sk={sk} />}
          {st.doubt &&
            (ep.fx ? (
              <DoubtCloud sf={frame} range={st.doubt} head={sk.head} font={FONT} />
            ) : (
              <Doubt frame={frame} head={sk.head} />
            ))}
        </g>
      </svg>
      {Overlay && <Overlay sf={frame} />}

      <AbsoluteFill style={{ backgroundColor: "#fff3c4", opacity: flash }} />
      {ep.heartbeat && (
        <HeartVignette
          frame={realFrame}
          fps={FPS}
          beats={ep.heartbeat.beats.map((b) => b + ep.heartbeat!.at)}
          from={Math.round(ep.heartbeat.at * FPS)}
          to={Math.round((ep.heartbeat.until ?? ep.phases[2]) * FPS)}
        />
      )}

      <Subtitles ep={ep} frame={realFrame} />
      <Final ep={ep} frame={realFrame - Math.round(ep.phases[4] * FPS)} />

      {/* Audio */}
      {ep.music && (
        <Audio
          src={staticFile(ep.music.file)}
          volume={(f) => interpolate(f, [0, 12, total - 25, total], [0, ep.music!.volume, ep.music!.volume, 0], clamp)}
        />
      )}
      {ep.ambience && (
        <Audio
          src={staticFile(ep.ambience.file)}
          loop
          volume={(f) => interpolate(f, [0, 20, total - 30, total], [0, ep.ambience!.volume, ep.ambience!.volume, 0], clamp)}
        />
      )}
      {ep.loops?.map((l, i) => {
        const dur = Math.round((l.to - l.from) * FPS);
        return (
          <Sequence key={`loop${i}`} from={Math.round(l.from * FPS)} durationInFrames={dur} layout="none">
            <Audio
              src={staticFile(l.file)}
              loop
              volume={(f) => interpolate(f, [0, 10, dur - 12, dur], [0, l.volume, l.volume, 0], clamp)}
            />
          </Sequence>
        );
      })}
      {ep.voices.map((v) => (
        <Sequence key={v.file} from={Math.round(v.at * FPS)} layout="none">
          <Audio src={staticFile(v.file)} />
        </Sequence>
      ))}
      {ep.sfx.map((x, i) => {
        const hit = x.at !== undefined ? x.at * FPS : fromStory(ep, FPS, x.storyFrame ?? 0);
        return (
          <Sequence key={i} from={Math.max(0, Math.round(hit - x.lead * FPS))} durationInFrames={FPS * 6} layout="none">
            <Audio src={staticFile(x.file)} volume={x.volume} />
          </Sequence>
        );
      })}
      {ep.heartbeat && (
        <Sequence from={Math.round(ep.heartbeat.at * FPS)} layout="none">
          <Audio
            src={staticFile(ep.heartbeat.file)}
            volume={(f) =>
              interpolate(
                f,
                [0, Math.round(((ep.heartbeat!.until ?? ep.phases[2]) - ep.heartbeat!.at) * FPS) - 15, Math.round(((ep.heartbeat!.until ?? ep.phases[2]) - ep.heartbeat!.at) * FPS)],
                [ep.heartbeat!.volume, ep.heartbeat!.volume, 0],
                clamp,
              )
            }
          />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

// Birinchi qadam yerga tekkanda tarqaladigan toʻlqin
const StepRipple: React.FC<{ frame: number; at: number; x: number }> = ({ frame, at, x }) => {
  const t = interpolate(frame, [at, at + 40], [0, 1], clamp);
  if (t <= 0 || t >= 1) return null;
  return (
    <>
      {[0, 0.25].map((d) => {
        const k = Math.max(0, (t - d) / (1 - d));
        return (
          <ellipse
            key={d}
            cx={x}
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

const Subtitles: React.FC<{ ep: Episode; frame: number }> = ({ ep, frame }) => {
  const sec = frame / FPS;
  const cur = ep.subtitles.find(({ from, to }) => sec >= from - 0.25 && sec <= to + 0.25);
  if (!cur) return null;
  const o = interpolate(sec, [cur.from - 0.25, cur.from, cur.to, cur.to + 0.25], [0, 1, 1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        top: 1430,
        left: 80,
        right: 80,
        textAlign: "center",
        fontFamily: FONT,
        color: INK,
        opacity: o,
        transform: `translateY(${(1 - o) * 18}px)`,
      }}
    >
      <div style={{ fontSize: 56, fontWeight: 700, lineHeight: 1.25 }}>{cur.text}</div>
      {cur.note && (
        <div style={{ marginTop: 14, fontSize: 34, fontWeight: 600, color: "#b26a00" }}>({cur.note})</div>
      )}
    </div>
  );
};

// Final: sarlavha yoki oyat + kuchli CTA
const Final: React.FC<{ ep: Episode; frame: number }> = ({ ep, frame: f }) => {
  const { fps } = useVideoConfig();
  if (f < 0) return null;
  const F = ep.final;
  const ctaAt = Math.round((F.ctaAt ?? 1.0) * fps);
  const subAt = Math.round((F.subAt ?? 1.7) * fps);
  const l1 = spring({ frame: f, fps, config: { damping: 13 } });
  const l2 = spring({ frame: f - 8, fps, config: { damping: 13 } });
  const l3 = spring({ frame: f - 16, fps, config: { damping: 14 } });
  const underline = interpolate(f, [16, 34], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const btn = spring({ frame: f - ctaAt, fps, config: { damping: 10, stiffness: 160 } });
  const pulse = f > ctaAt + 20 ? 1 + 0.045 * Math.sin((f - ctaAt - 20) / 4.5) : 1;
  const sub = interpolate(f, [subAt, subAt + 14], [0, 1], clamp);
  const pop = (s: number) => ({ opacity: s, transform: `scale(${interpolate(s, [0, 1], [0.7, 1])})` });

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
      <div style={{ position: "absolute", top: F.arabic ? 90 : 200, left: 50, right: 50, textAlign: "center" }}>
        {F.title?.map((t, i) => (
          <div key={i} style={{ ...title, ...pop(i === 0 ? l1 : l2) }}>
            {t}
          </div>
        ))}
        {F.arabic && (
          <div dir="rtl" style={{ fontFamily: "Amiri, serif", fontWeight: 700, fontSize: F.arabicSize ?? 64, lineHeight: 1.65, color: INK }}>
            {F.arabic.map((line, i) => {
              // har bir qator oʻngdan chapga "yozilib" chiqadi
              const r = interpolate(f, [4 + i * 16, 4 + i * 16 + 24], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
              return (
                <div key={i} style={{ clipPath: `inset(-20% 0 -20% ${(1 - r) * 100}%)`, opacity: r > 0 ? 1 : 0 }}>
                  {line}
                </div>
              );
            })}
          </div>
        )}
        {F.translation && (
          <div style={{ ...pop(spring({ frame: f - 40, fps, config: { damping: 14 } })), fontFamily: FONT, fontSize: 40, fontWeight: 700, lineHeight: 1.3, color: INK, marginTop: 6 }}>
            «{F.translation}»
          </div>
        )}
        {F.source && (
          <div style={{ ...pop(spring({ frame: f - 50, fps, config: { damping: 14 } })), fontFamily: FONT, fontSize: 34, fontWeight: 600, color: "#b26a00", marginTop: 16 }}>
            {F.source}
          </div>
        )}
        <div
          style={{
            margin: "22px auto 0",
            height: 12,
            width: 520 * underline,
            borderRadius: 6,
            background: `linear-gradient(90deg, ${FIRE[0]}, ${FIRE[2]})`,
          }}
        />
      </div>

      {F.chips && (
        <div
          style={{
            position: "absolute",
            top: 1272,
            width: "100%",
            display: "flex",
            justifyContent: "center",
            gap: 16,
          }}
        >
          {F.chips.map((c) => {
            const k = spring({ frame: f - Math.round(c.at * fps), fps, config: { damping: 11, stiffness: 200 } });
            return (
              <div
                key={c.text}
                style={{
                  fontFamily: FONT,
                  fontWeight: 800,
                  fontSize: 32,
                  color: INK,
                  background: PAPER,
                  border: `5px solid ${INK}`,
                  borderRadius: 999,
                  padding: "12px 24px",
                  boxShadow: `0 6px 0 ${FIRE[1]}`,
                  opacity: k,
                  transform: `translateY(${(1 - k) * 30}px) scale(${interpolate(k, [0, 1], [0.6, 1])})`,
                }}
              >
                {c.text}
              </div>
            );
          })}
        </div>
      )}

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
          {F.cta} →
        </div>
        <div style={{ fontFamily: FONT, fontSize: 44, fontWeight: 700, color: INK, opacity: sub, textAlign: "center", padding: "0 60px" }}>
          {F.ctaSub}
        </div>
        <div style={{ fontFamily: FONT, fontSize: 34, fontWeight: 600, color: "#666", opacity: sub }}>{F.hint}</div>
      </div>
    </AbsoluteFill>
  );
};
