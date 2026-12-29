/** In the page: a clip, moment by moment. For film-clip.mts. */
import type { CharacterId } from "@arena/shared";
import { FRAME } from "../../../engine/camera";
import { plainFacesOf, type FaceTable } from "../../../engine/faces";
import { isEverydayFace } from "../../../../../apps/client/src/art/story-faces";
import { loadFonts, type FontUrls } from "../../../engine/fonts";
import { newCanvas } from "../../../engine/paint";
import { tailSeen } from "../../../engine/tail-faults";
import type { Actor } from "../cast/roof-actors";
import { createRoofThings } from "../props/roof-things";
import { createRoofStage } from "../roof-stage";
import { ALL_SHUT, facesOf, numberIn } from "../shots/shot";
import { SCENERY } from "../scenery/all";
import { CLIPS } from "./all";

/** What its still needs and what the clip adds. */
const everyFace = (still: FaceTable, more: FaceTable): FaceTable =>
  Object.fromEntries(
    (Object.keys(still) as CharacterId[]).map((id) => [
      id,
      [...(still[id] ?? []), ...(more[id] ?? [])],
    ]),
  );
/** A scenery shot (scenery/), as a clip: nobody is in it to have a fault. */
async function openScenery(fonts: FontUrls, name: string) {
  await loadFonts(fonts);
  const it = SCENERY.find(({ key }) => key === name);
  if (!it)
    throw new Error(
      `No scenery "${name}": ${SCENERY.map(({ key }) => key).join(", ")}`,
    );
  const { canvas, c } = newCanvas(FRAME.width, FRAME.height),
    draw = await it.opens();
  return {
    seconds: it.seconds,
    frame(t: number) {
      draw(c, t);
      return {
        url: canvas.toDataURL("image/jpeg", 0.92),
        faults: [] as string[],
      };
    },
  };
}
/** A shot by its number, or scenery by its name. */
export const openMoving = (fonts: FontUrls, which: string) =>
  /^\d+$/.test(which)
    ? openClip(fonts, Number(which))
    : openScenery(fonts, which);

/** An ear may be turned outward only from the front or behind, where each half
 *  of the drawing has one: from the side that makes three of two. */
const threeEars = (who: readonly Actor[]) =>
  who
    .filter(
      ({ facing, turned }) =>
        turned?.ears && (facing === "left" || facing === "right"),
    )
    .map(({ id }) => `${id} has three ears: \`turned.ears\` from the side`);

/** Eyes without their sparkle are drawn only for the faces a table names as
 *  plain; any other's are a black square with a green edge. */
const noPlainEyes = (who: readonly Actor[], table: FaceTable) =>
  who
    .filter(({ plain }) => plain)
    .map(({ id, mood = "normal", gaze }) => ({ id, mood, gaze }))
    .filter(
      ({ id, ...face }) =>
        !isEverydayFace(face) &&
        !plainFacesOf(table, id).some(
          (it) => it.mood === face.mood && it.gaze === face.gaze,
        ),
    )
    .map(
      ({ id, mood, gaze }) =>
        `${id} has no plain eyes for "${mood}${gaze ? ` ${gaze}` : ""}": the clip's faces must name it with plain: true`,
    );

async function openClip(fonts: FontUrls, number: number) {
  const clip = CLIPS.find((it) => it.shot.shot === number);
  if (!clip)
    throw new Error(
      `No clip of shot ${number}: ${CLIPS.map((it) => it.shot.shot).join(", ")}`,
    );
  const { shot, seconds, moves, faces = {} } = clip,
    ready = await createRoofThings(),
    still = shot.staged(ready),
    table = everyFace(facesOf(still.who), faces),
    stage = await createRoofStage(
      fonts,
      still.who.map(({ id }) => id),
      table,
      numberIn(shot),
    );
  let last: number | undefined;
  return {
    seconds,
    /** The picture at `t`, and what is wrong in it. */
    frame(t: number) {
      const { who, state, ...moved } = moves(t, still, ready),
        { tails } = stage.actors.studio;
      if (last === undefined) stage.actors.settle(who);
      const since = t - (last ?? t);
      last = t;
      tails!.drawn.length = 0;
      const { canvas } = stage.picture(
        {
          ...{ ...still, lens: shot.lens, ...moved, actors: who },
          state: { ...ALL_SHUT, ...shot.state, ...state },
        },
        since,
      );
      stage.goesOn(since);
      return {
        url: canvas.toDataURL("image/jpeg", 0.92),
        faults: [
          ...threeEars(who),
          ...noPlainEyes(who, table),
          ...tails!.drawn.flatMap((it) =>
            tailSeen(it).faults.map((fault) => `${it.who}'s tail: ${fault}`),
          ),
        ],
      };
    },
  };
}
