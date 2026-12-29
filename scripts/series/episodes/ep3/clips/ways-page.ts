/** In the page: who goes sideways with its face or its back to us, in each
 *  moving shot. For check-ways.mts. (2b's climb: series-ep3-scenery.test.ts.) */
import { createRoofThings } from "../props/roof-things";
import { CLIPS } from "./all";

/** Slower than this it only shifts or is swung about, in units a second. */
const GOES = 0.25,
  LOOKS = 15;
export interface Sideways {
  shot: number;
  who: string;
  facing: string;
  from: number;
  until: number;
  /** Units to the picture's right in that time. */
  far: number;
}
export async function whoGoesSideways(): Promise<Sideways[]> {
  const ready = await createRoofThings();
  return CLIPS.flatMap(({ shot, seconds, moves }) => {
    const still = shot.staged(ready),
      found = new Map<string, Sideways>(),
      seenAt = (t: number) => moves(t, still, ready).who;
    for (let i = 1; i < seconds * LOOKS; i++) {
      const t = i / LOOKS,
        before = seenAt(t - 1 / LOOKS);
      for (const it of seenAt(t)) {
        const was = before.find(({ id }) => id === it.id),
          far = was ? it.at.x - was.at.x : 0;
        if (Math.abs(far) * LOOKS < GOES) continue;
        if (it.facing !== "down" && it.facing !== "up") continue;
        const known = found.get(it.id);
        if (known) Object.assign(known, { until: t, far: known.far + far });
        else
          found.set(it.id, {
            ...{ shot: shot.shot, who: it.id, facing: it.facing },
            ...{ from: t - 1 / LOOKS, until: t, far },
          });
      }
    }
    return [...found.values()];
  });
}
