import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CTA_BUTTON, FADE_FRAMES, Scene } from "./config";
import { GradientBackground } from "./GradientBackground";
import { Subtitle } from "./Subtitle";

// Har bir sahna: gradient fon + katta sarlavha (fade/scale) + subtitr + ovoz
export const SceneView: React.FC<{ scene: Scene; isLast: boolean }> = ({ scene, isLast }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Sahna kirish/chiqish fade
  const fadeIn = interpolate(frame, [0, FADE_FRAMES], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = isLast
    ? interpolate(frame, [durationInFrames - 12, durationInFrames], [1, 0], {
        extrapolateLeft: "clamp",
      })
    : interpolate(frame, [durationInFrames - FADE_FRAMES, durationInFrames], [1, 0], {
        extrapolateLeft: "clamp",
      });

  const words = scene.text.split(" ");

  return (
    <AbsoluteFill style={{ opacity: Math.min(fadeIn, fadeOut) }}>
      <GradientBackground
        colors={scene.gradient}
        speed={scene.pace === "slow" ? 0.5 : scene.pace === "fast" ? 2.5 : 1.2}
      />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: "0 90px",
          paddingBottom: 260,
        }}
      >
        {scene.pace === "slow" && <SlowTitle words={words} />}
        {scene.pace === "fast" && <FastTitle words={words} />}
        {scene.pace === "cta" && <CtaTitle text={scene.text} />}
      </AbsoluteFill>

      <Sequence from={Math.round(scene.voiceDelay * fps)} layout="none">
        <Subtitle words={scene.subtitle} />
        <Audio src={staticFile(scene.voice)} />
      </Sequence>
    </AbsoluteFill>
  );
};

const titleStyle: React.CSSProperties = {
  fontFamily: "Inter, 'Segoe UI', Arial, sans-serif",
  fontWeight: 900,
  color: "#fff",
  textAlign: "center",
  lineHeight: 1.05,
  letterSpacing: -2,
  textShadow: "0 12px 40px rgba(0,0,0,0.35)",
};

// 1-sahna: sekin — soʻzlar birin-ketin, uzoq fade va sekin "Ken Burns" zoom
const SlowTitle: React.FC<{ words: string[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.12], {
    easing: Easing.inOut(Easing.quad),
  });
  return (
    <div style={{ ...titleStyle, fontSize: 118, transform: `scale(${zoom})` }}>
      {words.map((w, i) => {
        const start = 8 + i * 22;
        const o = interpolate(frame, [start, start + 28], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              marginRight: 26,
              opacity: o,
              filter: `blur(${(1 - o) * 12}px)`,
              transform: `translateY(${(1 - o) * 30}px)`,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

// 2-sahna: tez — soʻzlar "pop" bilan katta masshtabdan uriladi, yengil silkinish
const FastTitle: React.FC<{ words: string[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const shake = frame < 40 ? Math.sin(frame * 2.2) * (40 - frame) * 0.25 : 0;
  return (
    <div style={{ ...titleStyle, fontSize: 118, transform: `translateX(${shake}px) rotate(-3deg)` }}>
      {words.map((w, i) => {
        const s = spring({ frame: frame - i * 6, fps, config: { damping: 9, stiffness: 220 } });
        return (
          <div
            key={i}
            style={{
              opacity: interpolate(s, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
              transform: `scale(${interpolate(s, [0, 1], [2.4, 1])})`,
              textTransform: "uppercase",
            }}
          >
            {w}
          </div>
        );
      })}
    </div>
  );
};

// 3-sahna: CTA — sarlavha scale-in, keyin "pulsing" tugma
const CtaTitle: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inS = spring({ frame, fps, config: { damping: 12 } });
  const btnS = spring({ frame: frame - 18, fps, config: { damping: 10 } });
  const pulse = 1 + Math.sin((frame - 18) / 5) * 0.04 * (frame > 30 ? 1 : 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 70 }}>
      <div
        style={{
          ...titleStyle,
          fontSize: 140,
          opacity: inS,
          transform: `scale(${interpolate(inS, [0, 1], [0.6, 1])})`,
        }}
      >
        {text}
      </div>
      <div
        style={{
          fontFamily: "Inter, 'Segoe UI', Arial, sans-serif",
          fontSize: 58,
          fontWeight: 800,
          color: "#1b1b3a",
          background: "linear-gradient(90deg, #fff 0%, #ffe14d 100%)",
          padding: "30px 64px",
          borderRadius: 999,
          boxShadow: "0 20px 60px rgba(0,0,0,0.35)",
          opacity: btnS,
          transform: `scale(${interpolate(btnS, [0, 1], [0.4, 1]) * pulse})`,
        }}
      >
        {CTA_BUTTON}
      </div>
    </div>
  );
};
