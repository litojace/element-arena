/** In the page: what each frame of a shot stages, as the film's own code tells
 *  it, without painting the picture. For check-jumps.mts. */
import { toldMakers, type MadeThing } from "../../../continuity/told-maker";
import { CLIPS } from "../clips/all";
import { createRoofThings, type RoofThings } from "../props/roof-things";
import { isWornHat } from "../props/hat-on";
import type { Shown } from "../roof-stage";
import { filmedAs } from "../plan/cut";
import { ROOF_SHOTS } from "../shots/all";
import { ALL_SHUT } from "../shots/shot";

export interface DrawnAt {
  lens: Shown["lens"];
  state: Shown["state"];
  actors: readonly (Shown["actors"][number] & { wearsHat: boolean })[];
  box?: Shown["box"];
  things: readonly MadeThing[];
}
/** Shots cut up the pictures they are given, so these are really painted; only
 *  the bag tells where it is put. */
async function makeReady() {
  const { bagOnFloor: _, ...painted } = await createRoofThings();
  return toldMakers<RoofThings>(painted);
}
let ready: Promise<RoofThings> | undefined;

/** None for scenery: nobody is staged in it. */
export async function drawnAt(
  name: string,
  times: readonly number[],
): Promise<DrawnAt[]> {
  const shot = ROOF_SHOTS.find((it) => String(it.shot) === filmedAs(name));
  if (!shot) return [];
  const things = await (ready ??= makeReady()),
    still = shot.staged(things),
    clip = CLIPS.find((it) => it.shot.shot === shot.shot);
  return times.map((t) => {
    const {
        who = still.who,
        state,
        ...moved
      } = clip ? clip.moves(t, still, things) : { who: still.who },
      { lens, box, things: put = [] } = { ...still, lens: shot.lens, ...moved };
    // (Out of the page goes only what JSON has.)
    return JSON.parse(
      JSON.stringify({
        ...{ lens, box, things: put.filter((it) => "made" in it) },
        state: { ...ALL_SHUT, ...shot.state, ...state },
        actors: who.map((it) => ({
          ...it,
          wearsHat: (it.before ?? []).some(isWornHat),
        })),
      }),
    );
  });
}
