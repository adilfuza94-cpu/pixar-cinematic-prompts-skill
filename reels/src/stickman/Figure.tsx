import { INK, PAPER } from "./config";
import { BODY, Skeleton } from "./rig";

const line = (a: [number, number], b: [number, number], c: [number, number]) =>
  `M${a[0]},${a[1]} L${b[0]},${b[1]} L${c[0]},${c[1]}`;

// Minimal qora chiziqli stickman. Orqadagi qoʻl/oyoq biroz ochroq.
export const Figure: React.FC<{ s: Skeleton; glow?: number }> = ({ s, glow = 0 }) => {
  const W = 15;
  const back = "#5a5a5a";
  return (
    <g
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      style={glow > 0 ? { filter: `drop-shadow(0 0 ${30 * glow}px rgba(255,170,40,${0.9 * glow}))` } : undefined}
    >
      <path d={line(s.hip, s.lKnee, s.lFoot)} stroke={back} strokeWidth={W} />
      <path d={line(s.neck, s.lElbow, s.lHand)} stroke={back} strokeWidth={W} />
      <line x1={s.hip[0]} y1={s.hip[1]} x2={s.neck[0]} y2={s.neck[1]} stroke={INK} strokeWidth={W + 2} />
      <line
        x1={s.neck[0]}
        y1={s.neck[1]}
        x2={s.head[0] + (s.neck[0] - s.head[0]) * 0.55}
        y2={s.head[1] + (s.neck[1] - s.head[1]) * 0.55}
        stroke={INK}
        strokeWidth={W}
      />
      <circle cx={s.head[0]} cy={s.head[1]} r={BODY.headR} fill={PAPER} stroke={INK} strokeWidth={W - 2} />
      <path d={line(s.hip, s.rKnee, s.rFoot)} stroke={INK} strokeWidth={W} />
      <path d={line(s.neck, s.rElbow, s.rHand)} stroke={INK} strokeWidth={W} />
    </g>
  );
};
