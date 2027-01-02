/** In the page: a clip, moment by moment. For film-clip.mts. */
import type { CharacterId } from "@arena/shared";
import { FRAME } from "../../../engine/camera";
import type { FaceTable } from "../../../engine/faces";
import { loadFonts, type FontUrls } from "../../../engine/fonts";
import { newCanvas } from "../../../engine/paint";
import { tailSeen } from "../../../engine/tail-faults";
import { isLaidOver, type Actor } from "../cast/roof-actors";
import { createRoofThings } from "../props/roof-things";
import { createRoofStage, type Shown } from "../roof-stage";
import { ALL_SHUT, facesOf, numberIn } from "../shots/shot";
import { SCENERY } from "../scenery/all";
import { CLIPS } from "./all";
import { unnamedInClip } from "./named-faces";
import { withLife } from "./lives";
import { withPaces } from "./paces";
import { ringsIn } from "./rings-in";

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
  /^\d+(\.\d+)?$/.test(which)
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

export async function openClip(fonts: FontUrls, number: number) {
  const clip = CLIPS.find((it) => it.shot.shot === number);
  if (!clip)
    throw new Error(
      `No clip of shot ${number}: ${CLIPS.map((it) => it.shot.shot).join(", ")}`,
    );
  const { shot, seconds, moves, goesOnAfter = 0, faces = {} } = clip,
    ready = await createRoofThings(),
    still = shot.staged(ready),
    table = everyFace(facesOf(still.who), faces),
    unnamed = unnamedInClip(
      seconds,
      (t) => moves(t, still, ready).who ?? still.who,
      table,
    );
  if (unnamed.length) throw new Error(`Shot ${number}: ${unnamed.join("; ")}`);
  const stage = await createRoofStage(
    fonts,
    still.who.map(({ id }) => id),
    table,
    numberIn(shot),
  );
  stage.goesOn(goesOnAfter);
  let last: number | undefined,
    present: readonly Actor[] = still.who,
    seenBy = shot.lens;
  /** As the clip has them, with the life that all have alike. */
  const livingAt = (t: number) => {
    const tails = stage.actors.studio.tails!,
      told = (at: number) => moves(at, still, ready).who;
    return withPaces(
      (at) =>
        at === t
          ? withLife(told, t, (id, facing) => tails.ownBends(id, facing))
          : told(at),
      t,
    );
  };
  const shownAt = (t: number, actors: readonly Actor[]): Shown => {
    const { state, ...moved } = moves(t, still, ready);
    return {
      ...{ ...still, lens: shot.lens, ...moved, actors },
      state: { ...ALL_SHUT, ...shot.state, ...state },
    };
  };
  return {
    seconds,
    /** Who is there at `t`, as the clip itself tells it. */
    told: (t: number) => moves(t, still, ready).who ?? still.who,
    lensAt: (t: number) => moves(t, still, ready).lens ?? shot.lens,
    /** Only poses them at `t`: what rests on the floor, how flames burn. */
    poses(t: number) {
      const who = livingAt(t);
      if (last === undefined) stage.actors.settle(who);
      const since = t - (last ?? t);
      last = t;
      const posed = stage.actors.poses(who, since);
      stage.goesOn(since);
      return posed;
    },
    /** Whose arm ends in sight in the picture drawn last. */
    ends: () => stage.actors.armsThatEnd(present),
    /** Whose drawing goes past its own sheet in the picture drawn last. */
    cutOff: () => stage.actors.cutOff(present),
    /** What shows of far legs beside tails in the picture drawn last. */
    farLegs: () => stage.actors.farLegs(present),
    /** Where its lines were when it last stood there. */
    lines: () => stage.actors.lines(present, seenBy),
    /** All on the floor in the picture drawn last. */
    grounds: () => stage.grounds(),
    /** What rests on a head in the picture drawn last, and how deep. */
    onHeads: () => stage.actors.onHeads(present),
    /** Only stands them there at `t`, with no picture: for checks. */
    stands(t: number) {
      const { lens = shot.lens } = moves(t, still, ready),
        who = livingAt(t);
      seenBy = lens;
      if (last === undefined) stage.actors.settle(who);
      const since = t - (last ?? t);
      last = t;
      present = who;
      stage.actors.stand(who, since);
      stage.goesOn(since);
    },
    /** What the rain's rings on the floor change in the picture at `t`. */
    rings(t: number) {
      const shown = shownAt(t, livingAt(t));
      if (last === undefined) stage.actors.settle(shown.actors);
      // (It comes to `t` once: what sways would go on between two pictures.)
      stage.picture(shown, t - (last ?? t));
      stage.goesOn(t - (last ?? t));
      last = t;
      const pixels = ({ c }: { c: CanvasRenderingContext2D }) =>
        c.getImageData(0, 0, FRAME.width, FRAME.height).data;
      return ringsIn(
        pixels(stage.picture(shown)),
        pixels(stage.picture({ ...shown, noRings: true })),
        pixels(stage.standing()),
      );
    },
    /** The picture at `t`, and what is wrong in it. */
    frame(t: number) {
      const who = livingAt(t),
        { tails } = stage.actors.studio,
        // (Its tail is behind one who lies, never under its body.)
        lies = (id: CharacterId) =>
          who.some((it) => it.id === id && isLaidOver(it));
      if (last === undefined) stage.actors.settle(who);
      const since = t - (last ?? t);
      last = t;
      present = who;
      tails!.drawn.length = 0;
      const { canvas } = stage.picture(shownAt(t, who), since);
      stage.goesOn(since);
      return {
        url: canvas.toDataURL("image/jpeg", 0.92),
        faults: [
          ...threeEars(who),
          ...tails!.drawn.flatMap((it) =>
            tailSeen({ ...it, lit: it.lit && !lies(it.who) }).faults.map(
              (fault) => `${it.who}'s tail: ${fault}`,
            ),
          ),
        ],
      };
    },
  };
}
