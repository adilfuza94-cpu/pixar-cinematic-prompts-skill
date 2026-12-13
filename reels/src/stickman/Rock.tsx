import { interpolate, random } from "remotion";
import { INK, PAPER, ROCK_R } from "./config";

// Notekis shakldagi tosh (bir xil seed -> har doim bir xil shakl)
const N = 14;
const PTS = Array.from({ length: N }, (_, i) => {
  const a = (i / N) * Math.PI * 2;
  const r = ROCK_R * (0.86 + random(`rock-${i}`) * 0.16);
  const y = Math.sin(a) * r;
  return [Math.cos(a) * r, y > ROCK_R * 0.8 ? ROCK_R * 0.92 : y] as const; // tagi yassi
});
const SHAPE = `M${PTS.map((p) => p.join(",")).join(" L")} Z`;

const CRACKS = [
  "M-6,-120 L14,-60 L-12,-10 L10,40 L-4,110",
  "M14,-60 L60,-40 L95,-70",
  "M-12,-10 L-60,10 L-100,-10",
  "M10,40 L55,70",
];

export const Rock: React.FC<{
  x: number;
  y: number;
  rot: number;
  crack: number; // 0..1 yoriqlar chizilishi
  split: number; // 0..1 ikkiga ajralish
}> = ({ x, y, rot, crack, split }) => {
  const halves = [
    { clip: "rock-left", dx: -260 * split, rot: -35 * split },
    { clip: "rock-right", dx: 260 * split, rot: 35 * split },
  ];
  const opacity = interpolate(split, [0.4, 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <g transform={`translate(${x},${y}) rotate(${rot})`} opacity={opacity}>
      <defs>
        <clipPath id="rock-left">
          <rect x={-ROCK_R - 20} y={-ROCK_R - 20} width={ROCK_R + 22} height={ROCK_R * 2 + 40} />
        </clipPath>
        <clipPath id="rock-right">
          <rect x={2} y={-ROCK_R - 20} width={ROCK_R + 20} height={ROCK_R * 2 + 40} />
        </clipPath>
      </defs>
      {halves.map((h) => (
        <g key={h.clip} transform={`translate(${h.dx},${-80 * split}) rotate(${h.rot})`}>
          <g clipPath={`url(#${h.clip})`}>
            <path d={SHAPE} fill={PAPER} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
            {/* tekstura: bir nechta qisqa chiziq */}
            <path
              d="M-70,-60 l30,-12 M40,50 l40,-8 M-90,60 l26,10 M60,-80 l22,14"
              stroke={INK}
              strokeWidth={6}
              strokeLinecap="round"
              opacity={0.55}
            />
            {CRACKS.map((d, i) => (
              <path
                key={i}
                d={d}
                fill="none"
                stroke={i === 0 ? "#ff9f1c" : INK}
                strokeWidth={i === 0 ? 9 : 6}
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - interpolate(crack, [i * 0.18, i * 0.18 + 0.5], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })}
              />
            ))}
          </g>
        </g>
      ))}
    </g>
  );
};
