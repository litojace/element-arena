/**
 * Voltkit with an ear to the box: it leans over from behind, its head laid
 * on its side on the lid, one ear pressed flat under its cheek.
 *
 * The game's rig holds a head upright on its neck (it barely tilts), so the
 * picture is laid together here from the same parts: the body stands behind
 * the box, and the head with all that is on it turns as one piece, so that
 * no eye or strap can leave its place. Only the pressed ear is drawn anew.
 */
import type { Part } from "../../../apps/client/src/animation/assets";
import { CELL, CELL_SCALE } from "../engine/figures";
import { put, rasterize } from "../engine/paint";
import type { Listening, Placed } from "../engine/stage";
import type { Studio } from "../engine/studio";

/** Everything a head carries, but its ears: they are laid one by one. */
const HEAD: readonly Part[] = ["head", "eyes", "ears", "flame"];
const EARS: readonly Part[] = ["earFar"];
/** The near arm lies over the lid's edge, before the cheek. */
const NEAR_ARM: readonly Part[] = ["armL"];
const BODY: readonly Part[] = [
  ...["tail", "wings", "armR", "body", "scarf"],
] as Part[];
/** The head's middle over the joint it turns on, in rig units. */
const MIDDLE = 6.5;
/** Half the head's breadth: how high its middle lies over what it rests on;
 *  the ear in between lifts it a little more. */
const HALF_BROAD = 26.6;
const EAR_LIFT = 0.2;
/** Where the pressed ear comes out from under the head. */
const PRESSED_AT = 13.5;

/** The ear, flat on the lid (y 0), in the rig's art units. */
const PAPER = { x: -40, y: -34, w: 80, h: 38 } as const;
const pressedArt = `<defs><radialGradient id="pressed" gradientUnits="userSpaceOnUse" cx="-6" cy="-17" r="34"><stop offset="0" stop-color="#ffefbd"/><stop offset=".3" stop-color="#ffd871"/><stop offset=".66" stop-color="#ffcb47"/><stop offset="1" stop-color="#d7a83c"/></radialGradient><radialGradient id="pressed-in" gradientUnits="userSpaceOnUse" cx="4" cy="-9" r="17" gradientTransform="matrix(1 0 0 .5 0 -4.5)"><stop offset="0" stop-color="#7ff3ff" stop-opacity=".95"/><stop offset="1" stop-color="#7ff3ff" stop-opacity=".1"/></radialGradient></defs>
<path d="M-30 -9C-30 -21 -14 -27 3 -26C22 -25 33 -17 33 -8.5C33 -2.5 27 -.8 17 -.7C2 -.4 -14 -.4 -22 -1C-28 -1.6 -30 -4 -30 -9Z" fill="url(#pressed)" stroke="#64431b" stroke-width="1.97" stroke-linejoin="round"/>
<path d="M-20 -8.4C-19 -16 -8 -19.6 4 -19.2C17 -18.8 25.4 -14 25.6 -8.4C25.6 -4.4 18 -3.8 4 -3.7C-10 -3.6 -20 -4 -20 -8.4Z" fill="#fff9e4"/><ellipse cx="4" cy="-9.4" rx="16" ry="5" fill="url(#pressed-in)"/>`;

export async function paintListening() {
  const pressed = await rasterize("pressed ear", pressedArt, PAPER, 10);

  /** The head's own cell, laid on its side with its middle at (x, y). */
  function layCell(
    studio: Studio,
    p: Placed,
    at: { x: number; y: number; turn: number },
    half?: "left",
  ) {
    const { c, figures } = studio,
      cell = figures.cellOf(p.id),
      neck = figures.joint(p.id, "head"),
      s = studio.sizeOf(p) / CELL_SCALE;
    c.save();
    c.translate(at.x, at.y);
    c.rotate(at.turn - neck.turn);
    c.scale(s, s);
    // From here in cell pixels, the head's middle at (0, 0).
    c.translate(
      -(neck.x + Math.sin(neck.turn) * MIDDLE) * CELL_SCALE,
      -(neck.y - Math.cos(neck.turn) * MIDDLE) * CELL_SCALE,
    );
    const wide = half ? cell.width / 2 : cell.width;
    c.drawImage(
      figures.canvas,
      ...[cell.x, cell.y, wide, cell.height],
      ...([-CELL.width / 2, -CELL.ground, wide, cell.height] as const),
    );
    c.restore();
  }
  return {
    /** The body behind the box. */
    body(studio: Studio, p: Placed) {
      studio.figures.drawOnly(BODY);
      studio.drawCell(p);
      studio.figures.drawAgain();
    },
    /** The head on the lid, whose top is at `lid.y`. */
    head(studio: Studio, p: Placed, lid: Listening) {
      const { c, figures } = studio,
        s = studio.sizeOf(p),
        at = {
          x: lid.x,
          y: lid.y - (HALF_BROAD + EAR_LIFT) * s - lid.lift,
          turn: lid.turn,
        };
      studio.contactShadow(lid.x + 6 * s, lid.y, 34 * s, 0.55);
      c.save();
      c.translate(lid.x + PRESSED_AT * s, lid.y);
      c.scale(s / 2, s / 2);
      put(c, pressed);
      c.restore();
      figures.drawOnly(EARS);
      layCell(studio, p, at, "left");
      figures.drawOnly(HEAD);
      layCell(studio, p, at);
      figures.drawOnly(NEAR_ARM);
      studio.drawCell(p);
      figures.drawAgain();
    },
  };
}
