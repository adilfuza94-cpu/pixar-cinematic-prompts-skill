import { interpolate, random } from "remotion";
import { FIRE } from "./config";

// Toshdan chiqadigan nur va olov uchqunlari
export const Light: React.FC<{ x: number; y: number; t: number; frame: number }> = ({ x, y, t, frame }) => {
  if (t <= 0) return null;
  const grow = interpolate(t, [0, 0.25], [0, 1], { extrapolateRight: "clamp" });
  const rays = 18;
  return (
    <g>
      <defs>
        <radialGradient id="glow">
          <stop offset="0%" stopColor="#fff6d8" stopOpacity={1} />
          <stop offset="25%" stopColor={FIRE[0]} stopOpacity={0.9} />
          <stop offset="60%" stopColor={FIRE[1]} stopOpacity={0.35} />
          <stop offset="100%" stopColor={FIRE[1]} stopOpacity={0} />
        </radialGradient>
        <linearGradient id="ray" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={FIRE[0]} stopOpacity={0.85} />
          <stop offset="100%" stopColor={FIRE[0]} stopOpacity={0} />
        </linearGradient>
      </defs>

      {/* nur tolalari (sekin aylanadi) */}
      <g transform={`translate(${x},${y}) rotate(${frame * 0.25})`} opacity={grow * 0.75}>
        {Array.from({ length: rays }, (_, i) => {
          const len = (900 + 300 * Math.sin(i * 2.3 + frame / 12)) * grow;
          const w = 26 + 18 * random(`ray-${i}`);
          return (
            <path
              key={i}
              d={`M0,0 L${len},${-w} L${len},${w} Z`}
              fill="url(#ray)"
              transform={`rotate(${(360 / rays) * i})`}
            />
          );
        })}
      </g>

      <circle cx={x} cy={y} r={520 * grow * (1 + 0.04 * Math.sin(frame / 5))} fill="url(#glow)" />

      {/* olov uchqunlari */}
      {Array.from({ length: 46 }, (_, i) => {
        const born = random(`b-${i}`) * 0.7;
        const life = ((t - born) * 1.6) % 1;
        if (t < born) return null;
        const ang = random(`a-${i}`) * Math.PI * 2;
        const spd = 260 + random(`s-${i}`) * 420;
        const px = x + Math.cos(ang) * spd * life;
        const py = y + Math.sin(ang) * spd * life - 260 * life * life;
        const r = (5 + random(`r-${i}`) * 9) * (1 - life);
        return <circle key={i} cx={px} cy={py} r={r} fill={FIRE[i % 3]} opacity={1 - life} />;
      })}
    </g>
  );
};
