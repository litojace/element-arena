/** In the page: a clip or a shot, frame by frame, in their order. */
import type { FontUrls } from "../../../engine/fonts";
import { tailFaults } from "../../../engine/tail-faults";
import { boxAlone } from "../cast/box-alone";
import { paintThrownSpoon } from "../cast/spoon";
import { paintFallenFlour } from "../kitchen/fallen-flour";
import { createFireBurst } from "../kitchen/fire-burst";
import { createFlourBurst } from "../kitchen/flour-burst";
import { createKitchenStage } from "../kitchen-stage";
import type { Clip, Ready } from "./clip";

/** Every corner of a picture is some part of the room. */
function bare(c: CanvasRenderingContext2D) {
  const { width, height } = c.canvas;
  return [0, width - 1].flatMap((x) =>
    [0, height - 1]
      .filter((y) => c.getImageData(x, y, 1, 1).data[3] < 255)
      .map((y) => `nothing is drawn at ${x}, ${y}`),
  );
}
/** The scarf is measured this often, in seconds: it takes longer than all else,
 *  and moves slowly. */
const SCARF_EVERY = 0.2;
export async function openScene(fonts: FontUrls, clip: Clip) {
  const stage = await createKitchenStage(fonts, clip.cast, clip.faces),
    { actors } = stage,
    ready: Ready = {
      box: (number, at) => boxAlone(actors.boxOf(number), at),
      burst: createFlourBurst(),
      blast: createFireBurst(),
      flour: paintFallenFlour(),
      spoon: await paintThrownSpoon(),
    };
  let last: number | undefined,
    scarfAt = 0;
  return {
    seconds: clip.seconds,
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
      const measures = t >= scarfAt - 1e-6;
      if (measures) scarfAt = t + SCARF_EVERY;
      return {
        url: canvas.toDataURL("image/jpeg", 0.92),
        faults: [
          ...bare(c),
          ...tails!.drawn.flatMap(({ who, rest, chain, ground, lit }) =>
            tailFaults(rest, chain, ground, [], lit).map(
              (fault) => `${who}'s tail: ${fault}`,
            ),
          ),
          ...actors.lostHolds(shown.actors),
          ...(measures ? actors.scarvesWrong(shown.actors) : []),
        ],
      };
    },
  };
}
