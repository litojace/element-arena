/** In the page: a clip or a shot, frame by frame, in their order. */
import { drawCaptions } from "../../../engine/captions";
import { earsOff } from "../../../engine/ear-roots";
import type { FontUrls } from "../../../engine/fonts";
import { tailSeen } from "../../../engine/tail-faults";
import { paintBurningNut } from "../cast/burning-nut";
import { paintBagAlone } from "../cast/bag-alone";
import { boxAlone, boxInTheAir } from "../cast/box-alone";
import { paintNutOnCake } from "../cast/nut-on-cake";
import { spoonLying } from "../cast/spoon-lying";
import { spoonInAir } from "../cast/spoon-in-air";
import { paintHole, paintStuckSpoon } from "../cast/spoon-in-wood";
import { paintFallenFlour } from "../kitchen/fallen-flour";
import { paintInk } from "../kitchen/ink-trails";
import { createFireBurst } from "../kitchen/fire-burst";
import { createFlourBurst } from "../kitchen/flour-burst";
import { createFlourSkirt } from "../kitchen/flour-skirt";
import { createHeelWake } from "../kitchen/heel-wake";
import { createFlourDrift } from "../kitchen/flour-drift";
import { createHeelRidge } from "../kitchen/heel-ridge";
import { createPushTrack } from "../kitchen/push-track";
import { createPoof } from "../kitchen/poof";
import { once } from "../once";
import { createKitchenStage, type Shown } from "../kitchen-stage";
import type { Clip, Ready } from "./clip";
import { namedAsMade } from "./named-as-made";

/** Shadows laid over shadows round it down a little. */
const SOLID = 250;
/** Every corner of a picture is some part of the room. */
function bare(c: CanvasRenderingContext2D) {
  const { width, height } = c.canvas;
  return [0, width - 1].flatMap((x) =>
    [0, height - 1]
      .filter((y) => c.getImageData(x, y, 1, 1).data[3] < SOLID)
      .map((y) => `nothing is drawn at ${x}, ${y}`),
  );
}
/** The scarf is measured this often, in seconds: it takes longer than all else,
 *  and moves slowly. */
const SCARF_EVERY = 0.2;
/** What lies or flies about in the kitchen, the same in every shot. */
const theThings = once(async () => ({
  burst: createFlourBurst(),
  blast: createFireBurst(),
  ...{
    wake: createHeelWake(),
    ridge: createHeelRidge(),
    pushTrack: createPushTrack(),
    drift: createFlourDrift(),
    poof: createPoof(),
  },
  skirt: createFlourSkirt(),
  ...{ flour: paintFallenFlour(), ink: paintInk() },
  ...{ spoon: spoonInAir, spoonLying, stuck: await paintStuckSpoon() },
  hole: await paintHole(),
  burningNut: await paintBurningNut(),
  nutOnCake: await paintNutOnCake(),
  ...(await paintBagAlone()),
}));
export async function openScene(fonts: FontUrls, clip: Clip) {
  const stage = await createKitchenStage(fonts, clip.cast, clip.faces),
    { actors } = stage,
    ready = namedAsMade<Ready>({
      box: (number, at, stands = 0) =>
        boxAlone(actors.studio, actors.boxOf(number), at, stands),
      tumblingBox: (at, turned) =>
        boxInTheAir(actors.studio, actors.boxOf(9), at, turned),
      ...(await theThings()),
    });
  let last: number | undefined,
    scarfAt = 0;
  const { tails } = actors.studio,
    { goneBefore = 0 } = clip;
  /** What `stage` makes of the room and who is in it at `t`, one frame after
   *  the other. */
  function stands<Made>(
    t: number,
    make: (shown: Shown, since: number) => Made,
  ): { made: Made; shown: Shown } {
    const shown = clip.shows(t, ready);
    // (Come to rest in its first pose; after a cut, in the new one.)
    const cut = clip.cuts?.some((at) => (last ?? 0) < at && at <= t);
    if (last === undefined || cut) actors.settle(shown.actors, goneBefore);
    const since = last === undefined || cut ? 0 : t - last;
    last = t;
    actors.studio.now = goneBefore + t;
    tails!.drawn.length = 0;
    const made = make(shown, since);
    actors.goesOn(since);
    return { made, shown };
  }
  const picture = (t: number) => (shown: Shown, since: number) =>
    stage.picture(shown, since, goneBefore + t);
  return {
    ...{ seconds: clip.seconds, studio: actors.studio },
    /** Where its figures' lines are at `t`. */
    lines(t: number) {
      const { shown } = stands(t, picture(t));
      return actors.linesOf(shown.actors, shown.lens);
    },
    /** Every shadow in the picture at `t`. */
    shadows: (t: number) => stands(t, stage.shadows).made,
    /** The fires that are held or thrown at `t`, and who is before whom. */
    fires: (t: number) =>
      stands(t, (shown, since) => stage.fires(shown, since, goneBefore + t))
        .made,
    /** What lies over what in the picture at `t`. The box at somebody's paws is
     *  in that one's own picture, over its body. */
    overlaps(t: number) {
      const { made, shown } = stands(t, (shown, since) =>
          stage.overlaps(shown, since, goneBefore + t),
        ),
        held = shown.actors.filter(
          // (From its back, it is before the box itself.)
          ({ box, facing }) => box && !box.onHead && facing !== "up",
        );
      return {
        ...made,
        loose: made.loose.filter(
          (it) => !(it === "box" && shown.actors.some(({ box }) => box)),
        ),
        order: [
          ...made.order,
          ...held.map(({ id }) => ({ behind: id, before: "box", share: 1 })),
        ],
      };
    },
    /** How far the long lines of the room are off at `t`. */
    offLines: (t: number) => stage.offLines(clip.shows(t, ready)),
    /** How everybody stands on the ground at `t`. */
    footing(t: number) {
      const { made, shown } = stands(t, stage.shadows);
      return actors.footing(shown.actors, shown.lens, made);
    },
    /** The ears and horns off their heads at `t`. */
    ears(t: number) {
      const { shown } = stands(t, stage.shadows);
      return shown.actors.flatMap(({ id }) =>
        earsOff(actors.studio.figures, id),
      );
    },
    /** Which drawing everybody's eyes are at `t`. */
    eyes(t: number) {
      const { shown } = stands(t, stage.shadows);
      return Object.fromEntries(
        shown.actors.map(({ id }) => [id, actors.studio.figures.eyesOf(id)]),
      );
    },
    /** The picture at `t`, and what is wrong in it. */
    frame(t: number) {
      const {
        made: { canvas, c },
        shown,
      } = stands(t, picture(t));
      clip.over?.(c, t, ready, shown);
      drawCaptions(c, t, clip.words ?? []);
      const measures = t >= scarfAt - 1e-6;
      if (measures) scarfAt = t + SCARF_EVERY;
      return {
        url: canvas.toDataURL("image/jpeg", 0.92),
        faults: [
          ...bare(c),
          ...tails!.drawn.flatMap((it) =>
            tailSeen(it).faults.map((fault) => `${it.who}'s tail: ${fault}`),
          ),
          ...shown.actors.flatMap(({ id }) =>
            earsOff(actors.studio.figures, id),
          ),
          ...actors.lostHolds(shown.actors),
          ...actors.tippingBoxes(shown.actors),
          ...(measures
            ? [
                ...actors.scarvesWrong(shown.actors),
                ...actors.offTheirSeats(shown.actors),
              ]
            : []),
        ],
      };
    },
  };
}
