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

/** Off which way each nostril's puff blows, per view (front, ¾, side): out
 *  and down, so it never crosses an eye. */
const BLOWS: Pt[][] = [
  [
    { x: -30, y: 22 },
    { x: 30, y: 22 },
  ],
  [
    { x: -24, y: 24 },
    { x: 28, y: 25 },
  ],
  [{ x: 30, y: 15 }],
];
/** A short puff through the nose: seconds from one to the next, and how
 *  strong. The angrier he is, the sooner the next one comes. */
const PUFFS: Record<number, { every: number; strong: number }> = {
  1: { every: 4.6, strong: 0.7 },
  2: { every: 2.5, strong: 0.85 },
  3: { every: 1.3, strong: 0.95 },
};
const PUFF_LASTS = 0.75;
/** A puff is a few breaths, one close behind another (seconds), so it runs
 *  from the nostril out to its cloud. */
const BREATHS = [0, 0.09, 0.2];

/** `nostrils` from the head's middle and `back` from the floor, per view. */
export function temperOf(nostrils: Pt[][], back: Pt[][]): CragmuffTemper {
  const steam = (
    view: number,
    phase: number,
    puff = PUFFS[phase] ?? PUFFS[1],
  ): CragmuffRiser[] =>
    (nostrils[view] ?? []).flatMap((from, side) =>
      BREATHS.map((behind, n) => ({
        key: `steam${side}${n}`,
        piece: "steam",
        on: "head",
        from,
        drift: BLOWS[view][side],
        size: [0.1, 0.78],
        ...puff,
        lasts: PUFF_LASTS,
        late: 1 - behind / puff.every,
      })),
    );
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
    risers: (view, phase, look) => [
      ...steam(view, phase),
      ...(phase === 3 && look === "raid" ? embers(view) : []),
    ],
  };
}
