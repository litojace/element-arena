/** What someone hugs: over their body, under their arms. The same in every
 *  place. */
import { NUTS_END, type Chestnuts } from "../props/chestnuts";
import { put } from "./paint";
import type { Placed } from "./stage";
import type { Studio } from "./studio";

/** Rig units are two art units. */
const ART_IN_RIG = 0.5;

export function drawHeld(studio: Studio, chestnuts: Chestnuts, p: Placed) {
  const { holds } = p;
  if (!holds) return;
  const { c, figures } = studio;
  const s = studio.sizeOf(p),
    body = figures.joint(p.id, "body");
  const at = holds.rests ?? {
    x: p.x + (body.x + holds.x) * s,
    y: p.y + (body.y + holds.y) * s,
  };
  // It goes where the body goes, and gives a little when it is squeezed.
  const bag = (above?: number) => {
    c.save();
    c.translate(at.x, at.y);
    if (!holds.rests) c.rotate(body.turn + (holds.turn ?? 0));
    c.scale(s * ART_IN_RIG * (1 - (holds.squeezed ?? 0)), s * ART_IN_RIG);
    if (above !== undefined) {
      c.beginPath();
      c.rect(-60, -60, 120, 60 + above);
      c.clip();
    }
    put(c, chestnuts);
    c.restore();
  };
  bag();
  if (!holds.under.length) return;
  // The arms throw a small shadow on it: that sets the paws off.
  figures.drawOnly(holds.under);
  c.save();
  c.shadowColor = "rgba(48,20,8,.6)";
  c.shadowBlur = 7;
  c.shadowOffsetY = 4;
  studio.drawCell(p);
  c.restore();
  figures.drawAgain();
  bag(NUTS_END);
}
