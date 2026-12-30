/** In the page: what each still, and the ends of each moving shot, stage, as
 *  the film's own code tells it, without painting the picture. For
 *  check-stills.mts and film/check-jumps.mts. */
import type { Actor } from "../../ep3/cast/roof-actors";
import { toldMakers, type MadeThing } from "../../../continuity/told-maker";
import { CLIPS } from "../clips/all";
import { isPaintedClip } from "../clips/clip";
import type { LakeShown } from "../lake-stage";
import { createLakeProps, type LakeProps } from "../props/lake-props";
import { LAKE_SHOTS } from "../shots/all";
import { isPainted, keyOf, type LakeShot } from "../shots/shot";

export interface DrawnStill {
  key: string;
  shot: number;
  lens: LakeShown["lens"];
  actors: readonly (Omit<Actor, "hugs"> & { hugs?: MadeThing })[];
  things: readonly MadeThing[];
  box?: LakeShown["box"];
}
/** The bag tells where it is; whatever shots cut up is really painted. */
async function makeProps() {
  const { bag: _, bagOnIce: __, ...painted } = await createLakeProps();
  return toldMakers<LakeProps>(painted);
}
type Told = Pick<LakeShown, "lens" | "box" | "things" | "actors">;
/** (Out of the page goes only what JSON has.) */
const toldOf = (shot: LakeShot, { lens, box, things = [], actors }: Told) =>
  JSON.parse(
    JSON.stringify({
      ...{ key: keyOf(shot), shot: shot.shot, lens, box, actors },
      things: things.filter((it) => "made" in it),
    }),
  ) as DrawnStill;
const stillOf = (shot: LakeShot, props: LakeProps) => {
  const { who, ...still } = shot.staged(props);
  return toldOf(shot, { ...still, lens: shot.lens, actors: who });
};
/** In the film's order; without those that are painted, with nobody in them. */
export async function drawnStills(): Promise<DrawnStill[]> {
  const props = await makeProps();
  return [...LAKE_SHOTS]
    .sort((a, b) => keyOf(a).localeCompare(keyOf(b)))
    .flatMap((shot) => (isPainted(shot) ? [] : [stillOf(shot, props)]));
}
/** A shot's first and last frame; of one that doesn't move yet, its first and
 *  last still; none of one with nobody staged in it. */
export async function drawnEnds(
  name: string,
  last: number,
): Promise<[DrawnStill, DrawnStill] | undefined> {
  const props = await makeProps(),
    clip = CLIPS.find((it) => String(it.shot.shot) === name);
  if (clip && isPaintedClip(clip)) return undefined;
  if (clip) {
    const { shot } = clip,
      still = shot.staged(props),
      { who: _, ...stays } = still,
      at = (t: number) => {
        const { who, ...moved } = clip.moves(t, still, props);
        return toldOf(shot, {
          ...{ ...stays, lens: shot.lens, ...moved },
          actors: who,
        });
      };
    return [at(0), at(last)];
  }
  const stills = LAKE_SHOTS.flatMap((shot) =>
    String(shot.shot) === name && !isPainted(shot)
      ? [stillOf(shot, props)]
      : [],
  ).sort((a, b) => a.key.localeCompare(b.key));
  return stills.length ? [stills[0], stills.at(-1)!] : undefined;
}
