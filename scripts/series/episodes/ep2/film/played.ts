/** A shot as the film shows it: its still, moved, alive and speaking. */
import type { FaceTable } from "../../../engine/faces";
import type { Clip } from "../clips/clip";
import type { TimedShot } from "../plan/timed";
import type { KitchenShot } from "../shots/shot";
import { leftInBeam } from "../shots/spoon-in-beam";
import { lives, saidBy } from "./life";
import { captionsOf, linesIn } from "./lines";
import { momentAt } from "./moment";
import { hasSoftLegs } from "./soft-legs";
import { goneBefore } from "./uncut";
import { changed, nearer, type Motion } from "./motion";

const NEARS = 0.03;

function facesFor(shot: KitchenShot, { faces = {} }: Motion): FaceTable {
  const all: FaceTable = { ...shot.faces };
  for (const [id, more] of Object.entries(faces) as [
    keyof FaceTable,
    NonNullable<NonNullable<Motion["faces"]>[keyof FaceTable]>,
  ][])
    all[id] = [
      ...(all[id] ?? []),
      ...more.map(({ mood = "normal", ...it }) => ({ from: 0, mood, ...it })),
    ];
  return all;
}
export function played(
  shot: KitchenShot,
  timed: TimedShot,
  motion: Motion = {},
): Clip {
  const lines = linesIn(timed);
  return {
    goneBefore: goneBefore(timed.number),
    softLegs: hasSoftLegs(timed.number),
    ...{ seconds: timed.lasts, cast: shot.cast, cuts: shot.cuts },
    faces: facesFor(shot, motion),
    words: [
      ...(shot.words ?? []),
      ...(motion.words ?? []),
      ...captionsOf(lines),
    ],
    over: motion.over ?? shot.over,
    shows(clock, ready) {
      const t = motion.frozen ? 0 : clock;
      const still = shot.shows(t, ready),
        moment = momentAt(timed, lines, t),
        near = 1 + ((motion.nears ?? NEARS) * t) / timed.lasts,
        changes = motion.who?.(moment, (id) => {
          const it = still.actors.find((it) => it.id === id);
          if (!it) throw new Error(`Shot ${timed.number}: no ${id} in it`);
          return it;
        }),
        scene = motion.scene?.(moment, still, ready);
      return {
        ...{ ...still, ...scene },
        things: [
          ...(scene?.things ?? still.things ?? []),
          ...leftInBeam(timed.number, t, ready),
        ],
        lens: nearer(scene?.lens ?? still.lens, near),
        actors: (scene?.actors ?? still.actors)
          .map((it) => changed(it, changes?.[it.id]))
          .map((it) =>
            shot.livesItself
              ? { ...it, mouth: saidBy(it, moment) ?? it.mouth }
              : lives(it, timed.number, moment),
          ),
      };
    },
  };
}
