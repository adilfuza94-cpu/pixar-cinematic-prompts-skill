import { Easing } from "remotion";
import { GROUND, ROCK_R } from "./config";

// Tana oʻlchamlari
export const BODY = {
  thigh: 120,
  shin: 120,
  torso: 180,
  neck: 20,
  headR: 42,
  upperArm: 100,
  foreArm: 95,
};
const STAND = 235; // tik turganda son+boldir balandligi

type V = [number, number];

export type Pose = {
  hipX: number;
  crouch: number; // choʻkish (px)
  lean: number; // gavda egilishi (gradus, + = oldinga)
  head: number; // bosh egilishi (gradus, + = pastga)
  lFoot: V; // [x, koʻtarilish]
  rFoot: V;
  lHand: V; // yelkaga nisbatan [dx, dy] (erkin qoʻl)
  rHand: V;
  grip: number; // 0..1 — qoʻllar toshdami
  gripL: V; // tosh markaziga nisbatan qoʻl nuqtalari
  gripR: V;
  rock: [number, number, number]; // [x, y, burilish]
  shake: number; // zoʻriqish titrashi (px)
  hammer?: number; // 1 = bolgʻa qoʻlda, 0 = yerda (faqat ayrim hikoyalarda)
  cup?: number; // 1 = kosacha qoʻlda
  phone?: number; // 1 = telefon qoʻlda
};

export type Key = { f: number; p: Pose };

// Har bir kalit oldingisini meros qilib oladi: faqat oʻzgarganini yozasiz
export const keys = (first: Pose, ...rest: [number, Partial<Pose>][]): Key[] => {
  const out: Key[] = [{ f: 0, p: first }];
  for (const [f, patch] of rest) out.push({ f, p: { ...out[out.length - 1].p, ...patch } });
  return out;
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: unknown, b: unknown, t: number): unknown =>
  Array.isArray(a) ? a.map((v, i) => lerp(v, (b as number[])[i], t)) : lerp(a as number, b as number, t);

const ease = Easing.inOut(Easing.sin);

export const poseAt = (ks: Key[], frame: number): Pose => {
  if (frame <= ks[0].f) return ks[0].p;
  for (let i = 0; i < ks.length - 1; i++) {
    const a = ks[i];
    const b = ks[i + 1];
    if (frame <= b.f) {
      const t = ease((frame - a.f) / (b.f - a.f));
      const r: Record<string, unknown> = {};
      for (const k of Object.keys(a.p)) r[k] = mix(a.p[k as keyof Pose], b.p[k as keyof Pose], t);
      return r as Pose;
    }
  }
  return ks[ks.length - 1].p;
};

// Ikki boʻgʻinli IK: a -> b, boʻgʻin bend (-1 = oldinga, +1 = orqaga)
const ik = (a: V, b: V, l1: number, l2: number, bend: number): V => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const d = Math.min(Math.max(Math.hypot(dx, dy), Math.abs(l1 - l2) + 1), l1 + l2 - 0.5);
  const base = Math.atan2(dy, dx);
  const alpha = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
  const ang = base + bend * alpha;
  return [a[0] + l1 * Math.cos(ang), a[1] + l1 * Math.sin(ang)];
};

const reach = (from: V, to: V, max: number): V => {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const d = Math.hypot(dx, dy);
  return d <= max ? to : [from[0] + (dx / d) * max, from[1] + (dy / d) * max];
};

export type Skeleton = {
  hip: V;
  neck: V;
  head: V;
  lKnee: V;
  lFoot: V;
  rKnee: V;
  rFoot: V;
  lElbow: V;
  lHand: V;
  rElbow: V;
  rHand: V;
  rock: [number, number, number];
};

export const solve = (p: Pose, frame: number): Skeleton => {
  const jitter = Math.sin(frame * 1.9) * p.shake;
  const hip: V = [p.hipX + jitter, GROUND - STAND + p.crouch];
  const lr = (p.lean * Math.PI) / 180;
  const neck: V = [hip[0] + BODY.torso * Math.sin(lr), hip[1] - BODY.torso * Math.cos(lr)];
  const hr = ((p.lean - p.head) * Math.PI) / 180;
  const hd = BODY.neck + BODY.headR;
  const head: V = [neck[0] + hd * Math.sin(hr), neck[1] - hd * Math.cos(hr)];

  const legs = BODY.thigh + BODY.shin;
  const lFoot = reach(hip, [p.lFoot[0], GROUND - p.lFoot[1]], legs - 0.5);
  const rFoot = reach(hip, [p.rFoot[0], GROUND - p.rFoot[1]], legs - 0.5);

  const rock: [number, number, number] = [p.rock[0] + jitter * 0.6, p.rock[1], p.rock[2]];
  const arms = BODY.upperArm + BODY.foreArm;
  const handTarget = (free: V, grip: V): V => {
    const f: V = [neck[0] + free[0], neck[1] + free[1]];
    const g: V = [rock[0] + grip[0], rock[1] + grip[1]];
    return reach(neck, [lerp(f[0], g[0], p.grip), lerp(f[1], g[1], p.grip)], arms - 0.5);
  };
  const lHand = handTarget(p.lHand, p.gripL);
  const rHand = handTarget(p.rHand, p.gripR);

  return {
    hip,
    neck,
    head,
    lFoot,
    rFoot,
    lKnee: ik(hip, lFoot, BODY.thigh, BODY.shin, -1),
    rKnee: ik(hip, rFoot, BODY.thigh, BODY.shin, -1),
    lHand,
    rHand,
    lElbow: ik(neck, lHand, BODY.upperArm, BODY.foreArm, 1),
    rElbow: ik(neck, rHand, BODY.upperArm, BODY.foreArm, 1),
    rock,
  };
};

export const ROCK_HOME: [number, number, number] = [720, GROUND - ROCK_R, 0];
