/**
 * Voltkit's goggles on its head, slipped or not. Their band goes round the
 * head: however far the glasses slip, its two ends stay where it goes behind.
 * So only the glasses turn, and the band bends between them and the head's
 * edge, a sliver at a time.
 */
import { placeOf } from "../engine/arms";
import { layDrawn } from "../engine/lay-parts";
import type { Placed } from "../engine/stage";
import type { Studio } from "../engine/studio";
import { bentAt, EDGE, GLASSES } from "./bent-band";

/** The middle of what sits on its brow, from its neck, in rig units: they slip
 *  about that, or the lower glass would come down on an eyebrow. */
const BROW = { x: 0, y: -31 } as const;
/** How wide a sliver of the band is, and how far it goes on under the next. */
const SLIVER = 0.25,
  UNDER = 0.12;
/** Beyond all of it, up, down and to the side. */
const FAR = 60;

/** The slivers, left to right: the glasses are one, and each of its ends. */
function slivers() {
  const band = Array.from(
    { length: Math.ceil((EDGE - GLASSES) / SLIVER) },
    (_, i) => GLASSES + i * SLIVER,
  ).map((from) => ({ from, to: Math.min(from + SLIVER, EDGE) }));
  const right = [...band, { from: EDGE, to: FAR }];
  return [
    ...right.map(({ from, to }) => ({ from: -to, to: -from })),
    { from: -GLASSES, to: GLASSES },
    ...right,
  ];
}

/** With the pen at its neck, turned as its head is. */
export function layGoggles(studio: Studio, p: Placed, askew: number) {
  const { c, figures } = studio,
    size = studio.sizeOf(p);
  figures.drawOnly(["flame"]);
  if (!askew) return layDrawn(studio, p, "head");
  for (const { from, to } of slivers()) {
    const [a, b, d, e, x, y] = bentAt((from + to) / 2, askew);
    c.save();
    c.translate(BROW.x * size, BROW.y * size);
    c.transform(a, b, d, e, x * size, y * size);
    c.beginPath();
    c.rect(
      (from - UNDER) * size,
      -FAR * size,
      (to - from + 2 * UNDER) * size,
      2 * FAR * size,
    );
    c.clip();
    c.translate(-BROW.x * size, -BROW.y * size);
    layDrawn(studio, p, "head");
    c.restore();
  }
}
/** On the head as it is posed, where the rig itself would have them straight. */
export function drawSlipped(studio: Studio, p: Placed, askew: number) {
  const { c, figures } = studio;
  if (!figures.shows(p.id, "flame")) return;
  const neck = figures.joint(p.id, "head"),
    at = placeOf(studio, p, neck);
  studio.goggles.push({ p, askew });
  c.save();
  c.translate(at.x, at.y);
  c.rotate(neck.turn + (p.turn ?? 0));
  layGoggles(studio, p, askew);
  c.restore();
  figures.drawAgain();
}
