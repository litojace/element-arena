/** The head over the scarf round its neck. The rig draws a scarf over the head,
 *  and only one that is beaten hangs its chin over it; in the film any head
 *  bows, and its chin is nearer to us than the scarf (the owner, 28 Dec). */
import type { Part } from "../../../apps/client/src/animation/assets";
import { grown } from "./front-arms";
import { wearsScarf } from "./past-the-shoulder";
import type { Armed } from "./resting";
import type { Placed } from "./stage";
import type { Studio } from "./studio";
import { drawWithin } from "./within";

/** Those `parts` of a head, again, wherever they lie on the scarf. `order` is
 *  the rig's own, from back to front. */
export function drawChinOverScarf(
  studio: Studio,
  p: Placed,
  order: readonly Part[],
) {
  const { c, figures } = studio;
  if (!wearsScarf(studio, p.id as Armed) || figures.facing(p.id) === "up")
    return;
  const drawsOnly =
    (parts: readonly Part[]) => (on: CanvasRenderingContext2D) => {
      figures.drawOnly(parts, { asPosed: true });
      studio.drawCell(p, 0, undefined, on);
    };
  drawWithin(
    c,
    drawsOnly(order.slice(order.indexOf("head"), order.indexOf("scarf"))),
    // (A little wider: its own soft edge would leave a hairline.)
    (on) => grown(on, () => drawsOnly(["scarf"])(on)),
  );
  figures.drawAgain();
}
