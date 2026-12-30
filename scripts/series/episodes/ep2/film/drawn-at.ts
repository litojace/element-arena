/** In the page: what each frame of a shot stages, as the film's own code tells
 *  it, without painting the picture. For check-jumps.mts. */
import { toldMakers, type MadeThing } from "../../../continuity/told-maker";
import type { Ready } from "../clips/clip";
import { paintFallenFlour } from "../kitchen/fallen-flour";
import { paintInk } from "../kitchen/ink-trails";
import type { Shown } from "../kitchen-stage";
import { once } from "../once";
import { theShot } from "../plan/timed";
import { KITCHEN_SHOTS } from "../shots/all";
import { eyesShut } from "./eyes-shut";
import { MOTIONS } from "./motions";
import { played } from "./played";

export interface DrawnAt {
  lens: Shown["lens"];
  actors: readonly (Shown["actors"][number] & { shut: number })[];
  things: readonly MadeThing[];
  rest: Omit<Shown, "lens" | "actors" | "things" | "covers">;
}
/** The makers a shot asks. Flour and ink are really painted: shots take their
 *  covers apart. */
const theReady = once(() => {
  const painted: Partial<Ready> = {
    ...{ flour: paintFallenFlour(), ink: paintInk() },
  };
  return toldMakers(painted);
});

/** None for a shot outside the kitchen. */
export function drawnAt(number: number, times: readonly number[]): DrawnAt[] {
  const shot = KITCHEN_SHOTS.find((it) => it.shot === number);
  if (!shot) return [];
  const clip = played(shot, theShot(number), MOTIONS[number]);
  return times.map((t) => {
    const { covers: _, ...shown } = clip.shows(t, theReady()),
      { lens, actors, things = [], ...rest } = shown;
    // (Out of the page goes only what JSON has: what no maker told is null.)
    const told: DrawnAt = JSON.parse(
      JSON.stringify({
        ...{ lens, things, rest },
        actors: actors.map((it) => ({ ...it, shut: eyesShut(it) })),
      }),
    );
    return { ...told, things: told.things.filter(Boolean) };
  });
}
