import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

// Sekin aylanib turuvchi 3 rangli gradient + yumshoq "blob" nurlar
export const GradientBackground: React.FC<{
  colors: [string, string, string];
  speed?: number;
}> = ({ colors, speed = 1 }) => {
  const frame = useCurrentFrame();
  const angle = 160 + frame * 0.6 * speed;
  const drift = Math.sin(frame / (40 / speed)) * 120;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(${angle}deg, ${colors[0]} 0%, ${colors[1]} 55%, ${colors[2]} 100%)`,
      }}
    >
      <Blob x={200 + drift} y={420} size={700} color={colors[2]} />
      <Blob x={760 - drift} y={1450} size={800} color={colors[0]} />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,0.45) 100%)",
          opacity: interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" }),
        }}
      />
    </AbsoluteFill>
  );
};

const Blob: React.FC<{ x: number; y: number; size: number; color: string }> = ({
  x,
  y,
  size,
  color,
}) => (
  <div
    style={{
      position: "absolute",
      left: x - size / 2,
      top: y - size / 2,
      width: size,
      height: size,
      borderRadius: "50%",
      background: color,
      filter: "blur(140px)",
      opacity: 0.55,
    }}
  />
);
