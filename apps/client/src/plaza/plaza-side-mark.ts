/**
 * Orb Ball: whose side you are on, and which goal is yours to shoot at.
 *
 * Told by shape, not by colour alone: a small shirt in the side's pattern
 * (blue in upright stripes, red in hoops: the bots' own, skins/football-kit.ts)
 * beside the name of every person who plays, and three arrows on the grass
 * running into the goal you attack, which only you see. Each picture is
 * painted once and stamped: nothing here is drawn anew in a frame.
 */
import { PLAZA_PITCH } from "../../../../packages/shared/src/plaza";
import type { PitchSide } from "../../../../packages/shared/src/plaza-ball";
import { GFX, type Sprite } from "../hub-art/gfx";
import { KIT_CLOTH, KIT_INK, KIT_WHITE } from "../skins/football-kit";
import { inSeen, REACH, type SeenBox } from "./plaza-in-view";

/** The arrows come and go over this long (s). */
const FADE = 0.3;
/** A shirt beside a name: its size to the art's, how wide that is with its
 * edge, and its gap to the name (px). */
const SCALE = 0.8,
  SHIRT = 23 * SCALE,
  GAP = 3;

/** Body and sleeves, in a 20 by 18 box round its middle. */
const SHIRT_SHAPE = "M-4 -8Q0 -5 4 -8L9 -5L10 0L6 1.5V8H-6V1.5L-10 0L-9 -5Z";

const shirtArt = (side: PitchSide) =>
  GFX.memo(`side-shirt:${side}`, (): Sprite =>
    GFX.sprite(24, 22, 12, 11, (g: CanvasRenderingContext2D) => {
      const shape = new Path2D(SHIRT_SHAPE);
      g.lineJoin = "round";
      g.lineWidth = 3.4;
      g.strokeStyle = KIT_INK;
      g.stroke(shape);
      g.save();
      g.clip(shape);
      g.fillStyle = KIT_CLOTH[side].mid;
      g.fillRect(-12, -11, 24, 22);
      g.fillStyle = KIT_WHITE.mid;
      if (side === 0)
        for (const x of [-4.6, -1, 2.6]) g.fillRect(x, -11, 2, 22);
      else for (const y of [-3.6, 0.6, 4.8]) g.fillRect(-12, y, 24, 2.2);
      g.restore();
    }),
  );

/** Three arrows on the grass, pointing right from the middle. */
const arrowsArt = () =>
  GFX.memo("side-arrows", (): Sprite =>
    GFX.sprite(120, 76, 60, 38, (g: CanvasRenderingContext2D) => {
      const arrows = new Path2D();
      for (const x of [-46, -10, 26]) {
        arrows.moveTo(x, -26);
        arrows.lineTo(x + 20, 0);
        arrows.lineTo(x, 26);
      }
      g.lineJoin = g.lineCap = "round";
      // Painted on the turf: a deeper green under the chalk, no dark shadow.
      g.lineWidth = 13;
      g.strokeStyle = "rgba(38,92,40,.55)";
      g.stroke(arrows);
      g.lineWidth = 8;
      g.strokeStyle = "#fff8e6";
      g.stroke(arrows);
    }),
  );

export class SideMark {
  private side: PitchSide | null = null;
  private seen = 0;
  private at: number | null = null;

  /** The arrows into the goal `side` attacks, where `view` shows them;
   *  `time` in seconds. */
  drawArrows(
    g: CanvasRenderingContext2D,
    side: PitchSide | null,
    time: number,
    view: SeenBox,
  ) {
    const dt = this.at === null ? 0 : Math.max(0, time - this.at);
    this.at = time;
    // The old side's arrows are gone before the new one's come.
    const mine = side !== null && (this.side === side || this.seen === 0);
    if (mine) this.side = side;
    this.seen = Math.min(1, Math.max(0, this.seen + (mine ? dt : -dt) / FADE));
    if (this.seen <= 0 || this.side === null) return;
    const right = this.side === 0,
      P = PLAZA_PITCH,
      x = right ? P.x1 - 92 : P.x0 + 92,
      y = (P.gy0 + P.gy1) / 2;
    if (!inSeen(view, x, y, REACH.sideArrows)) return;
    g.save();
    g.globalAlpha = 0.8 * this.seen;
    g.translate(x, y);
    if (!right) g.scale(-1, 1);
    GFX.blit(g, arrowsArt(), 0, 0);
    g.restore();
  }

  /** The shirt left of a name `width` wide, centred on (x, y): the caller's
   * alpha holds, so it fades with the name. */
  drawShirt(
    g: CanvasRenderingContext2D,
    side: PitchSide,
    x: number,
    y: number,
    width: number,
  ) {
    GFX.blit(g, shirtArt(side), x - width / 2 - GAP - SHIRT / 2, y - 4, SCALE);
  }
}
