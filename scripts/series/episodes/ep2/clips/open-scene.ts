/** In the page: a clip or a shot, frame by frame, in their order. */
import { drawCaptions } from "../../../engine/captions";
import type { FontUrls } from "../../../engine/fonts";
import { tailSeen } from "../../../engine/tail-faults";
import { paintBurningNut } from "../cast/burning-nut";
import { paintBagAlone } from "../cast/bag-alone";
import { boxAlone, boxInTheAir } from "../cast/box-alone";
import { paintNutOnCake } from "../cast/nut-on-cake";
import { paintHole, paintStuckSpoon, paintThrownSpoon } from "../cast/spoon";
import { paintFallenFlour } from "../kitchen/fallen-flour";
import { paintInk } from "../kitchen/ink-trails";
import { createFireBurst } from "../kitchen/fire-burst";
import { createFlourBurst } from "../kitchen/flour-burst";
import { createFlourSkirt } from "../kitchen/flour-skirt";
import { createHeelWake } from "../kitchen/heel-wake";
import { createFlourDrift } from "../kitchen/flour-drift";
import { createHeelRidge } from "../kitchen/heel-ridge";
import { createPoof } from "../kitchen/poof";
import { once } from "../once";
import { createKitchenStage } from "../kitchen-stage";
import type { Clip, Ready } from "./clip";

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
    drift: createFlourDrift(),
    poof: createPoof(),
  },
  skirt: createFlourSkirt(),
  ...{ flour: paintFallenFlour(), ink: paintInk() },
  ...{ spoon: await paintThrownSpoon(), stuck: await paintStuckSpoon() },
  hole: await paintHole(),
  burningNut: await paintBurningNut(),
  nutOnCake: await paintNutOnCake(),
  ...(await paintBagAlone()),
}));
export async function openScene(fonts: FontUrls, clip: Clip) {
  const stage = await createKitchenStage(fonts, clip.cast, clip.faces),
    { actors } = stage,
    ready: Ready = {
      box: (number, at, stands = 0) =>
        boxAlone(actors.studio, actors.boxOf(number), at, stands),
      tumblingBox: (at, turned) =>
        boxInTheAir(actors.studio, actors.boxOf(9), at, turned),
      ...(await theThings()),
    };
  let last: number | undefined,
    scarfAt = 0;
  return {
    ...{ seconds: clip.seconds, studio: actors.studio },
    /** The picture at `t`, and what is wrong in it. */
    frame(t: number) {
      const shown = clip.shows(t, ready),
        { tails } = actors.studio;
      // (Come to rest in its first pose; after a cut, in the new one.)
      const cut = clip.cuts?.some((at) => (last ?? 0) < at && at <= t);
      if (last === undefined || cut) actors.settle(shown.actors);
      const since = last === undefined || cut ? 0 : t - last;
      last = t;
      tails!.drawn.length = 0;
      const { canvas, c } = stage.picture(shown, since);
      actors.goesOn(since);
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
          ...actors.lostHolds(shown.actors),
          ...actors.tippingBoxes(shown.actors),
          ...(measures ? actors.scarvesWrong(shown.actors) : []),
        ],
      };
    },
  };
}
