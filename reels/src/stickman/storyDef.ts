import { Key, Skeleton } from "./rig";

// Hikoya taʼrifi: stickman harakati + muhim voqealar (hammasi "hikoya kadri"da).
// Bir nechta hikoya boʻlishi mumkin; har bir qism (Episode) bittasini tanlaydi.
export type StoryDef = {
  keys: Key[];
  // 6 ta chegara (hikoya kadri): koʻtarish/urinish, ikkilanish, qadam, nur, final, tugash
  phases: [number, number, number, number, number, number];
  crack: [number, number] | ((sf: number) => number); // toshdagi yoriqlar 0..1
  burst: number; // tosh ikkiga boʻlinib, nur chiqadigan kadr
  light: [number, number]; // nur markazi
  lightFollowsRock?: boolean; // burstgacha nur tosh bilan birga yuradi
  shakes: { at: number; amp: number; dur: number }[];
  dust: { at: number; x: number; spread: number; n?: number }[];
  step?: { at: number; x: number }; // "birinchi qadam" toʻlqini
  doubt?: [number, number]; // ikkilanish buluti
  sprout: { at: number; x: number }; // nihollar va oltin yer
  hideRock?: boolean; // tosh oʻrniga boshqa rekvizit (masalan, qum soati)
  // Hikoyaga xos qoʻshimcha chizmalar (bolgʻa, tomchilar...) va ekran ustidagi matn (hisoblagich)
  Back?: React.FC<{ sf: number; sk: Skeleton }>;
  Front?: React.FC<{ sf: number; sk: Skeleton }>;
  Overlay?: React.FC<{ sf: number }>;
};
