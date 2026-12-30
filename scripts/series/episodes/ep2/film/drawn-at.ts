/** In the page: what each frame of a shot stages, as the film's own code tells
 *  it, without painting the picture. For check-jumps.mts. */
import type { Ready } from "../clips/clip";
import { paintFallenFlour } from "../kitchen/fallen-flour";
import { paintInk } from "../kitchen/ink-trails";
import type { Place } from "../kitchen/lens";
import type { Shown } from "../kitchen-stage";
import { once } from "../once";
import { theShot } from "../plan/timed";
import { KITCHEN_SHOTS } from "../shots/all";
import { MOTIONS } from "./motions";
import { played } from "./played";

export interface DrawnAt {
  lens: Shown["lens"];
  actors: Shown["actors"];
  /** `made` is the maker's name in `Ready` (clips/clip.ts), if it has one. */
  things: readonly { made?: string; at?: Place }[];
  rest: Omit<Shown, "lens" | "actors" | "things" | "covers">;
}
const isPlace = (it: unknown): it is Place =>
  typeof it === "object" && it !== null && "x" in it && "y" in it;

/** Stands in for a prop's maker: tells its name and where the prop goes. Read
 *  as a number it is 0, as a list empty. */
const toldAs = (made: string): unknown =>
  new Proxy(() => undefined, {
    get(_, key) {
      if (key === Symbol.toPrimitive) return () => 0;
      if (key === Symbol.iterator) return () => [][Symbol.iterator]();
      if (key === "toJSON") return () => ({ made });
      return toldAs(`${made}.${String(key)}`);
    },
    apply: (_, __, args: unknown[]) => ({
      made,
      at: args.find(isPlace),
      lights: [],
    }),
  });

/** The makers a shot asks. Flour and ink are really painted: shots take their
 *  covers apart. */
const theReady = once(() => {
  const painted: Partial<Ready> = {
    ...{ flour: paintFallenFlour(), ink: paintInk() },
  };
  return new Proxy(painted, {
    get: (it, key) => Reflect.get(it, key) ?? toldAs(`ready.${String(key)}`),
  }) as Ready;
});

/** None for a shot outside the kitchen. */
export function drawnAt(number: number, times: readonly number[]): DrawnAt[] {
  const shot = KITCHEN_SHOTS.find((it) => it.shot === number);
  if (!shot) return [];
  const clip = played(shot, theShot(number), MOTIONS[number]);
  return times.map((t) => {
    const { covers: _, ...shown } = clip.shows(t, theReady()),
      { lens, actors, things = [], ...rest } = shown;
    // (Out of the page goes only what JSON has.)
    return JSON.parse(JSON.stringify({ lens, actors, things, rest }));
  });
}
