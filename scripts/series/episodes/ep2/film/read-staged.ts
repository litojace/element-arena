/** What the film stages at the first and the last frame of its shots, asked of
 *  its own code in a page (drawn-at.ts). */
import { framesOf, type ByFrame } from "../../../continuity/by-frame";
import { viewThrough } from "../../../continuity/lens-view";
import type { MappedShot } from "../../../continuity/maps/ground";
import { FPS } from "../../../engine/scene";
import { moduleUrl, withFilmPage, withServer } from "../../../page";
import { labelOf } from "../plan/shots";
import { timedShots } from "../plan/timed";
import { nutHanded } from "./nut-handed";
import { stagedIn } from "./staged";

const PLACE = "the kitchen";

type Asked = ReturnType<typeof timedShots>;
const shotsFrom = (from: number, to: number): Asked =>
  timedShots().filter(({ number }) => number >= from && number <= to);
/** Whose spoon is where in every frame of them: who has it in which paw, how
 *  it is turned, what lies in it; or the shot has it lying, falling or stuck. */
export async function readSpoon(from: number, to: number) {
  const asked = shotsFrom(from, to),
    frames = await drawnIn(asked, framesOf);
  return asked.map(({ number, at }, i) => ({
    ...{ shot: labelOf(number), at },
    frames: frames[i].map((it) => ({
      held: it?.actors.flatMap(({ id, facing, spoon }) =>
        spoon ? [{ id, facing, ...spoon }] : [],
      )[0],
      loose: it
        ? stagedIn(it).some(
            ({ who, ...by }) => who === "spoon" && !("heldBy" in by),
          )
        : false,
    })),
  }));
}
/** What each of them stages at the seconds of it that `momentsOf` names. */
const drawnIn = (
  asked: Asked,
  momentsOf: (lasts: number) => readonly number[],
) =>
  withServer(() =>
    withFilmPage((page) =>
      page.evaluate(
        async ({ module, asked }) => {
          const { drawnAt } = (await import(
            /* @vite-ignore */ module
          )) as typeof import("./drawn-at");
          return asked.map(({ number, times }) => drawnAt(number, times));
        },
        {
          module: moduleUrl("scripts/series/episodes/ep2/film/drawn-at.ts"),
          asked: asked.map(({ number, lasts }) => ({
            ...{ number, times: momentsOf(lasts) },
          })),
        },
      ),
    ),
  );
/** Every frame of them, by their numbers, both included. */
export async function readFrames(from: number, to: number): Promise<ByFrame[]> {
  const asked = shotsFrom(from, to),
    frames = await drawnIn(asked, framesOf);
  return asked.map(({ number }, i) => ({
    shot: labelOf(number),
    frames: frames[i].map((it) => ({
      staged: stagedIn(it),
      view: viewThrough(it.lens, PLACE),
    })),
  }));
}
/** The chestnut in every frame of them (nut-handed.ts). */
export async function readNut(from: number, to: number) {
  const asked = shotsFrom(from, to),
    frames = await drawnIn(asked, framesOf);
  return asked.map(({ number }, i) => ({
    shot: labelOf(number),
    frames: frames[i].map(nutHanded),
  }));
}
/** By their numbers, both included. A shot outside the kitchen lets time pass,
 *  so it parts what is before it from what is after. */
export async function readStaged(from: number, to: number) {
  const asked = shotsFrom(from, to),
    frames = await drawnIn(asked, (lasts) => [0, lasts - 1 / FPS]);
  const stretches: MappedShot[][] = [[]];
  for (const [i, { number, at, lasts }] of asked.entries()) {
    const [start, end] = frames[i];
    if (!start) {
      stretches.push([]);
      continue;
    }
    stretches.at(-1)!.push({
      ...{ shot: labelOf(number), from: at, to: at + lasts },
      ...{ start: stagedIn(start), end: stagedIn(end) },
      views: {
        start: viewThrough(start.lens, PLACE),
        end: viewThrough(end.lens, PLACE),
      },
      lenses: [start.lens, end.lens],
    });
  }
  if (!stretches.flat().length)
    throw new Error(`No shot of the kitchen from ${from} to ${to}`);
  return stretches;
}
