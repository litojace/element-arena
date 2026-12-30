/** In the page: what each still stages, as the film's own code tells it,
 *  without painting the picture. For check-stills.mts. */
import type { Actor } from "../../ep3/cast/roof-actors";
import { toldMakers, type MadeThing } from "../../../continuity/told-maker";
import type { LakeShown } from "../lake-stage";
import { createLakeProps, type LakeProps } from "../props/lake-props";
import { LAKE_SHOTS } from "../shots/all";
import { isPainted, keyOf } from "../shots/shot";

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
/** In the film's order; without those that are painted, with nobody in them. */
export async function drawnStills(): Promise<DrawnStill[]> {
  const props = await makeProps(),
    stills = [...LAKE_SHOTS]
      .sort((a, b) => keyOf(a).localeCompare(keyOf(b)))
      .flatMap((shot) => {
        if (isPainted(shot)) return [];
        const { who, box, things = [] } = shot.staged(props);
        return [
          {
            ...{ key: keyOf(shot), shot: shot.shot, lens: shot.lens, box },
            ...{ actors: who, things: things.filter((it) => "made" in it) },
          },
        ];
      });
  // (Out of the page goes only what JSON has.)
  return JSON.parse(JSON.stringify(stills));
}
