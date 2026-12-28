// Cragmuff's anger, chapter by chapter: how he holds his face and body at
// rest, and what comes off him. Looks only; the pieces are painted with the
// rest (pieces.ts), the pose and its placing are boss-cragmuff.ts's.
import { smooth } from "../kit/color";
import type { Riser } from "../kit/riser";
import type { Pt } from "../kit/view";
import type {
  CragmuffCue,
  CragmuffLookId,
  CragmuffPose,
} from "../../boss-cragmuff";

/** A riser and the part of him it leaves. */
export interface CragmuffRiser extends Riser {
  on: "head" | "body";
}
export interface CragmuffTemper {
  /** Brings a calm pose to the chapter's temper. */
  settle(pose: CragmuffPose, cue: CragmuffCue): void;
  /** What leaves him in a view, by chapter. */
  risers(view: number, phase: number, look: CragmuffLookId): CragmuffRiser[];
  /** The color a gilded one's piece is seen through. */
  gilt(piece: string): number;
}

/** The calm face each chapter puts another in the place of. */
const FACES: Record<number, Record<string, string>> = {
  2: { idle: "annoyed", closed: "shut" },
  3: { idle: "fierce", glare: "fierce", closed: "shut" },
};
const MOUTHS: Record<number, Record<string, string>> = {
  2: { pout: "sneer" },
  3: { pout: "snarl" },
};
/** At rest: the head carried low, the chest filled, a harder breath. */
const POSTURE: Record<number, { head: number; full: number; pant: number }> = {
  2: { head: 0.1, full: 0.012, pant: 0.006 },
  3: { head: 0.17, full: 0.028, pant: 0.013 },
};

function settle(P: CragmuffPose, c: CragmuffCue) {
  // The roar's first half brings the new chapter's look in.
  P.turned = c.reduced ? 1 : smooth(0, 0.45, 1 - c.transform);
  P.stir = c.dead || c.reduced || !c.lavish ? 0 : 1;
  P.surge = c.transform;
  if (c.dead) return;
  const phase = Math.round(c.phase);
  P.expr = FACES[phase]?.[P.expr] ?? P.expr;
  P.mouth = MOUTHS[phase]?.[P.mouth] ?? P.mouth;
  // He runs at you shouting, in every chapter.
  if (c.charging) P.mouth = "roar";
  const at = POSTURE[phase];
  if (!at || c.stagger || c.dazed) return;
  // An attack's own pose takes over from the moment it winds up.
  const busy = Math.max(
      c.windup,
      c.charge,
      c.slam,
      c.impact,
      c.transform,
      c.crash,
      c.hurt,
      c.charging ? 1 : 0,
    ),
    rest = 1 - smooth(0, 0.25, busy),
    pant = c.reduced ? 0 : Math.sin(c.time * 4.2) * at.pant;
  P.head += at.head * rest;
  P.sx *= 1 + (at.full - pant) * rest;
  P.sy *= 1 + pant * rest;
}

/** A gilded one has a golden fleece; the rest of him stays as it was. */
const FLEECE = /^(body|over_|tuft|tail|flap)/;
const giltTint = (piece: string) => (FLEECE.test(piece) ? 0xffd260 : 0xffffff);

/** Off which way each nostril's steam blows, per view (front, ¾, side). */
const BLOWS: Pt[][] = [
  [
    { x: -36, y: -2 },
    { x: 36, y: -2 },
  ],
  [
    { x: -24, y: 9 },
    { x: 36, y: -1 },
  ],
  [{ x: 38, y: 1 }],
];

/** `nostrils` from the head's middle and `back` from the floor, per view. */
export function temperOf(nostrils: Pt[][], back: Pt[][]): CragmuffTemper {
  const steam = (view: number, phase: number): CragmuffRiser[] =>
    (nostrils[view] ?? []).flatMap((from, side) =>
      // Annoyed, one snort a breath; furious, one after another.
      Array.from({ length: phase === 3 ? 2 : 1 }, (_, n) => ({
        key: `steam${side}${n}`,
        piece: "steam",
        on: "head" as const,
        from,
        drift: BLOWS[view][side],
        size: phase === 3 ? [0.45, 1.5] : ([0.4, 1.2] as Riser["size"]),
        strong: phase === 3 ? 0.95 : 0.8,
        every: phase === 3 ? 1.9 : 3,
        lasts: phase === 3 ? 1.25 : 1.1,
        late: n * 0.5 + side * 0.06,
      })),
    ) as CragmuffRiser[];
  const embers = (view: number): CragmuffRiser[] =>
    back[view].map((from, i) => ({
      key: `ember${i}`,
      piece: "ember",
      on: "body",
      from,
      drift: { x: (i % 2 ? 1 : -1) * (7 + i * 2), y: -46 - (i % 3) * 9 },
      size: [1, 0.55],
      strong: 0.95,
      every: 2.6 + (i % 3) * 0.35,
      lasts: 2,
      late: (i * 0.37) % 1,
      glow: true,
    }));
  return {
    settle,
    gilt: giltTint,
    // Ascendant, embers rise round him already (raid-boss-art.ts).
    risers: (view, phase, look) =>
      phase < 2
        ? []
        : [
            ...steam(view, phase),
            ...(phase === 3 && look === "raid" ? embers(view) : []),
          ],
  };
}
