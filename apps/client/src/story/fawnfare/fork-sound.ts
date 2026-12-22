// Fawnfare's fork as it sounds ("DO!"): it goes gold, and its prongs hum,
// a thin blur to each side of them. Laid on the pieces the rig is about to
// draw (fawnfare-rig.ts), so the fork stays on its joint.
import type { Drawn } from "./fawnfare-rig";
import { sounding } from "./pieces";

export interface ForkSound {
  /** How gold it is (0 to 1). */
  gold: number;
  /** How strongly its prongs hum (0 still, to 1). */
  hum: number;
}

/** The hum's blur: how far each side turns (radians), and how strong. */
const BLUR = [
  { turn: 0.06, alpha: 0.34 },
  { turn: 0.11, alpha: 0.16 },
];

/** `drawn` with its fork sounding: only where the fork is seen whole. */
export function soundFork(drawn: readonly Drawn[], { gold, hum }: ForkSound) {
  return drawn.flatMap((d) => {
    if (d.piece.part !== "antlers") return [d];
    const lit = {
      ...d,
      piece: { ...d.piece, frame: sounding(d.piece.frame) },
      alpha: d.alpha * gold,
    };
    const blur = BLUR.flatMap(({ turn, alpha }) =>
      [-turn, turn].map((by) => ({
        ...lit,
        piece: { ...lit.piece, rot: lit.piece.rot + by },
        alpha: d.alpha * alpha * hum,
      })),
    );
    return [...blur.reverse(), d, lit].filter((x) => x.alpha > 0);
  });
}
