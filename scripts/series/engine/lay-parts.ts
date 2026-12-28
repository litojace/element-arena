/** Some of a rig's parts, laid wherever the pen is: for a pose the rig itself
 *  can't take, like a head over a lid or upside down under a beam. */
import type { Part } from "../../../apps/client/src/animation/assets";
import { CELL, CELL_SCALE } from "./figures";
import type { Placed } from "./stage";
import type { Studio } from "./studio";

/** Some parts of the rig, with one part's joint at the pen's (0, 0). */
export function lay(
  studio: Studio,
  p: Placed,
  parts: readonly Part[],
  joint: Part,
  half?: "left" | "right",
) {
  const { c, figures } = studio,
    cell = figures.cellOf(p.id),
    from = figures.joint(p.id, joint),
    s = studio.sizeOf(p) / CELL_SCALE,
    wide = half ? cell.width / 2 : cell.width,
    skip = half === "right" ? wide : 0;
  figures.drawOnly(parts);
  c.save();
  c.rotate(-from.turn);
  c.scale(s, s);
  c.translate(-from.x * CELL_SCALE, -from.y * CELL_SCALE);
  c.drawImage(
    figures.canvas,
    ...[cell.x + skip, cell.y, wide, cell.height],
    ...([skip - CELL.width / 2, -CELL.ground, wide, cell.height] as const),
  );
  c.restore();
}
