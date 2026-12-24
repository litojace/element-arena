// Inkpurr's anger, chapter by chapter: how he holds his face, ears and tail
// at rest, and what boils off him. Looks only, and the same on him and every
// copy: only his shadow and his flickering moon tell him apart.
import { smooth } from "../kit/color";
import { grown } from "../kit/ladder";
import { inGold } from "./gilt";
import type { Riser } from "../kit/riser";
import type { Pt } from "../kit/view";
import type { InkCue, InkLook, InkMouth, InkPose } from "../../boss-inkpurr";

export interface InkTemper {
  /** Where the boiling ink wells up from, inside him, per view. */
  well: Pt[];
  /** Brings a calm pose to the chapter's temper. */
  settle(pose: InkPose, cue: InkCue): void;
  /** What leaves him in a view, by chapter. */
  risers(view: number, phase: number): Riser[];
  /** The piece a gilded one wears in this one's place. */
  gilded(piece: string): string;
}

/** The calm face each chapter puts another in the place of. */
const LOOKS: Record<number, Partial<Record<InkLook, InkLook>>> = {
  2: { idle: "annoyed" },
  3: { idle: "feral", glare: "feral" },
};
const MOUTHS: Record<number, Partial<Record<InkMouth, InkMouth>>> = {
  2: { smirk: "sneer" },
  3: { smirk: "hiss", grin: "hiss" },
};
/** The ears laid back, the back arched, and the tail lashing. */
const POSTURE: Record<
  number,
  { ears: number; arch: number; lash: number; beat: number }
> = {
  2: { ears: 0.5, arch: 0.025, lash: 0.16, beat: 2.6 },
  3: { ears: 1, arch: 0.055, lash: 0.3, beat: 3.8 },
};

function settle(P: InkPose, c: InkCue) {
  // The roar's first half brings the new chapter's look in.
  P.turned = c.reduced ? 1 : smooth(0.05, 0.6, c.roarAge);
  P.stir = c.dead || c.reduced || !c.lavish ? 0 : 1;
  if (c.dead) return;
  const phase = Math.round(c.phase);
  P.look = LOOKS[phase]?.[P.look] ?? P.look;
  P.mouth = MOUTHS[phase]?.[P.mouth] ?? P.mouth;
  const at = POSTURE[phase];
  if (!at || c.stagger) return;
  const has = (of: (rung: typeof at) => number) =>
    grown(POSTURE, phase, P.turned!, of);
  P.ears = has((at) => at.ears);
  // An attack's own pose takes over from the moment it winds up.
  const rest = c.exposed
    ? 0
    : (1 - smooth(0, 0.25, Math.max(c.windup, c.hurt))) *
      smooth(0.5, 0.9, c.castAge);
  P.sy *= 1 + has((at) => at.arch) * rest;
  P.sx *= 1 - has((at) => at.arch) * 0.5 * rest;
  if (!c.reduced)
    // Quick across, a moment held at each end, as a cross cat's tail.
    P.tail +=
      has((at) => Math.tanh(2 * Math.sin(P.t * at.beat)) * at.lash) * rest;
}

/** The `i`th bead that rises off him, from there. */
const beadFrom = (from: Pt, i: number): Riser => ({
  key: `bead${i}`,
  piece: "bead",
  from,
  drift: { x: (i % 2 ? 1 : -1) * (4 + i * 2), y: -44 - (i % 3) * 12 },
  size: [1, 0.45],
  strong: 0.95,
  every: 2.3 + (i % 3) * 0.4,
  lasts: 1.7,
  late: (i * 0.37) % 1,
});
/** How many rise, by chapter. */
const BEADS = [0, 0, 2, 5];

/** `beads`: from the body's middle, per view. */
export function temperOf(well: Pt[], beads: Pt[][]): InkTemper {
  // Made once: a frame only looks them up.
  const risers = beads.map((from) =>
    BEADS.map((many) => from.slice(0, many).map(beadFrom)),
  );
  return {
    well,
    settle,
    gilded: inGold,
    risers: (view, phase) => risers[view][phase],
  };
}
