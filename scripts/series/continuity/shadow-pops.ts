/** Inside a shot: a shadow that is there, gone, darker, paler, wider, narrower
 *  or on another surface at once. One that comes or goes does so by small steps. */
import { FPS } from "../engine/scene";
import { mix } from "../engine/time";

export interface ShadowSeen {
  whose: string;
  /** Its darkest spot, 0 to 1. */
  dark: number;
  /** In cm. */
  wide: number;
  deep: number;
  /** Where it lies: how high that surface is, in the place's units. */
  at?: { up: number };
  /** False for one that is wholly outside the picture. */
  inPicture?: boolean;
}
export interface Pop {
  /** The first frame that has it so. */
  frame: number;
  whose: string;
  was: ShadowSeen;
  now: ShadowSeen;
}
/** The biggest steps nobody sees from one picture to the next: in darkness, in
 *  how much a shadow covers, as cm across of a fully dark one, and in how high
 *  it lies: half as high as a kitchen's bench. */
export const SMALL_STEP = { dark: 0.2, covers: 8, up: 0.12 };
/** One that covers no more than this is a hair: how dark it is, nobody sees. */
const A_HAIR = 2;

const NONE: Omit<ShadowSeen, "whose"> = {
  ...{ dark: 0, wide: 0, deep: 0, inPicture: false },
};
/** One thing's shadow may fall on two surfaces: taken as one. */
function byOwner(shadows: readonly ShadowSeen[]) {
  const all = new Map<string, ShadowSeen>();
  for (const it of shadows) {
    const { dark, wide, deep, at } = all.get(it.whose) ?? NONE,
      whole = dark + it.dark,
      share = whole ? it.dark / whole : 0;
    all.set(it.whose, {
      ...{ whose: it.whose, dark: whole },
      inPicture:
        it.inPicture !== false || (all.get(it.whose)?.inPicture ?? false),
      wide: wide + (it.wide - wide) * share,
      deep: deep + (it.deep - deep) * share,
      at: it.at && { up: mix(at?.up ?? it.at.up, it.at.up, share) },
    });
  }
  return all;
}
/** As much floor as it darkens, told as one length. */
const covers = ({ dark, wide, deep }: ShadowSeen) =>
  Math.sqrt(wide * deep) * dark;

export function popsIn(frames: readonly (readonly ShadowSeen[])[]): Pop[] {
  const pictures = frames.map(byOwner);
  return pictures.slice(1).flatMap((now, i) => {
    const before = pictures[i];
    return [...new Set([...before.keys(), ...now.keys()])].flatMap((whose) => {
      const a = before.get(whose) ?? { whose, ...NONE },
        b = now.get(whose) ?? { whose, ...NONE };
      if (!a.inPicture && !b.inPicture) return [];
      const seen = Math.max(covers(a), covers(b)) > A_HAIR;
      const goes = a.at && b.at ? Math.abs(a.at.up - b.at.up) : 0;
      return (seen && goes > SMALL_STEP.up) ||
        (seen && Math.abs(a.dark - b.dark) > SMALL_STEP.dark) ||
        Math.abs(covers(a) - covers(b)) > SMALL_STEP.covers
        ? [{ frame: i + 1, whose, was: a, now: b }]
        : [];
    });
  });
}
const shadowTold = ({ dark, wide, deep, at }: ShadowSeen) =>
  `${dark.toFixed(2)} dark, ${wide.toFixed(0)} by ${deep.toFixed(0)} cm${at ? `, ${at.up.toFixed(2)} up` : ""}`;
export const popTold = ({ frame, whose, was, now }: Pop) =>
  `${whose}'s shadow at ${(frame / FPS).toFixed(2)} s (frame ${frame}): ${shadowTold(was)}, then ${shadowTold(now)}`;
