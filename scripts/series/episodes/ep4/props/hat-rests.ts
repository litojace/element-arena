/** The birthday hat on Voltkit's bare head: no hood and no locks round its
 *  brim, as in episode 3, only its shade on the fur. */
import { put, type Picture } from "../../../engine/paint";
import type { DrawsOn } from "../../ep3/cast/roof-actors";

/** From its neck, in rig units, to the picture's right and up. */
export interface HatPlace {
  x: number;
  up: number;
  turn: number;
}
export const HAT_SIZE = 0.56;
export const hatRests =
  (hat: Picture, { x, up, turn }: HatPlace): DrawsOn =>
  ({ c, studio, p }) => {
    const neck = studio.figures.joint(p.id, "head"),
      unit = studio.sizeOf(p);
    c.save();
    c.translate(p.x + neck.x * unit, p.y + neck.y * unit);
    c.rotate(neck.turn + (p.turn ?? 0));
    c.translate(x * unit, -up * unit);
    c.rotate((turn * Math.PI) / 180);
    c.scale(unit * HAT_SIZE, unit * HAT_SIZE);
    c.save();
    // (Only on what is drawn already: its head.)
    c.globalCompositeOperation = "source-atop";
    c.translate(1.5, 4);
    c.scale(20, 6);
    const shade = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    shade.addColorStop(0, "rgba(58, 24, 6, .55)");
    shade.addColorStop(0.6, "rgba(58, 24, 6, .35)");
    shade.addColorStop(1, "rgba(58, 24, 6, 0)");
    c.fillStyle = shade;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
    put(c, hat);
    c.restore();
  };
