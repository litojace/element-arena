/**
 * What grows from a back, over a coat: Voltkit's wing whole, Mossloth's moss
 * with a rim of its own on the coat's back. From the side the rig has both
 * behind the body, and a coat drawn over that body would cut them.
 */
import type { CharacterId } from "@arena/shared";
import { CHAMPION_OUTLINE } from "../../../../../apps/client/src/art-outline";
import type { Placed } from "../../../engine/stage";
import type { Studio } from "../../../engine/studio";
import { drawBut, drawWithin, type Draw } from "../../../engine/within";
import { penOnTorso } from "./pen-on-torso";

/** How far onto the back it comes, from the neck down, in the body's own art
 *  units, and in which color its line is there. Whoever is not here has a root
 *  as the game draws it. */
const RIMS: Partial<Record<CharacterId, { line: string; ink: string }>> = {
  mossloth: {
    line: "M118 100Q113 108 119.5 114Q114 120 120 125.5Q114.6 131.5 120.5 137Q115.4 142.5 121.5 148Q117 154 123.5 159.5Q121 166 128 171",
    ink: "#46351f",
  },
};
export function drawBackPiece(
  studio: Studio,
  p: Placed,
  on: CanvasRenderingContext2D,
) {
  const { figures } = studio,
    rim = RIMS[p.id];
  const itself: Draw = (c) => {
      figures.drawOnly(["wings"], { asPosed: true });
      studio.drawCell(p, 0, undefined, c);
      figures.drawAgain();
    },
    onBack =
      (draw: Draw): Draw =>
      (c) => {
        c.save();
        penOnTorso(c, studio, p);
        draw(c);
        c.restore();
      };
  if (!rim) return itself(on);
  const { line, ink } = rim;
  drawBut(
    on,
    itself,
    onBack((c) => c.fill(new Path2D(`${line}H-200V60H118Z`))),
  );
  drawWithin(
    on,
    onBack((c) => {
      c.lineCap = c.lineJoin = "round";
      c.strokeStyle = ink;
      c.lineWidth = CHAMPION_OUTLINE;
      c.stroke(new Path2D(line));
    }),
    itself,
  );
}
