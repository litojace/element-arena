/**
 * The rain is over: a drop gathers at the tip of a leaf, holds the whole
 * morning upside down, lets go, and rings the puddle under it. One picture,
 * nothing moves but the leaf and the water; the eye follows by its focus.
 */
import { FRAME } from "../engine/camera";
import { newCanvas, put, type Picture } from "../engine/paint";
import { clamp, ease, mix, wander } from "../engine/time";
import { bendInto, drawDrop, type DropShape } from "../props/water-drop";
import { LEAF_TIP, paintWetLeaf } from "../props/wet-leaf";
import { FOOT, paintMorningView } from "./morning-view";
import { paintPuddle } from "./puddle";

/** When, in the scene's seconds. */
export interface DropBeats {
  /** It is heavy enough, and its neck gives. */
  stretches: number;
  letsGo: number;
  lands: number;
}
/** Where it comes down on the water. */
export const LANDS_AT = { x: 610, y: 1492 } as const;
const TWIG = { x: -62, y: 214 } as const;
const HANGS = 0.5;
const RADIUS = { first: 34, last: 66, left: 13 } as const;

const softened = (picture: Picture, px: number): Picture => {
  const { canvas, c } = newCanvas(picture.canvas.width, picture.canvas.height);
  c.filter = `blur(${px}px)`;
  c.drawImage(picture.canvas, 0, 0);
  return { ...picture, canvas };
};
async function paintAll() {
  const view = await paintMorningView();
  const lens = bendInto(view, { x: 520, y: FOOT - 380, reach: 640 });
  const leaf = paintWetLeaf(lens);
  return {
    lens,
    leaf,
    behind: softened(view, 11),
    otherLeaf: softened(leaf, 15),
    drawPuddle: paintPuddle(view),
  };
}
let painted: ReturnType<typeof paintAll> | undefined;

export async function openMorningDrop(
  c: CanvasRenderingContext2D,
  beats: DropBeats,
) {
  const { lens, leaf, behind, otherLeaf, drawPuddle } = await (painted ??=
    paintAll());
  const { stretches, letsGo, lands } = beats;
  /** The leaf bends to its drop, springs back without it, and sways. */
  function leafTurn(t: number) {
    const weight = 0.055 * ease(t, -0.6, stretches) + 0.02 * neckAt(t);
    const free = t - letsGo;
    const spring =
      free < 0 ? weight : 0.075 * Math.exp(-free * 4.2) * Math.cos(free * 17);
    return HANGS + spring + 0.007 * wander(t * 1.7, 4);
  }
  const neckAt = (t: number) => ease(t, stretches, letsGo);
  function tipAt(t: number) {
    const turn = leafTurn(t),
      { x, y } = LEAF_TIP;
    return {
      x: TWIG.x + x * Math.cos(turn) - y * Math.sin(turn),
      y: TWIG.y + x * Math.sin(turn) + y * Math.cos(turn),
    };
  }
  /** Hanging from the tip, `r` big, its neck drawn out by `long`. */
  function hanging(t: number, r: number, long: number): DropShape {
    const tip = tipAt(t);
    return {
      x: tip.x + 2,
      y: tip.y + r * (0.92 + 0.62 * long),
      rx: r * (0.92 - 0.05 * long),
      ry: r,
      // (From under the leaf, a little up from its very tip.)
      neck: { x: tip.x - 11, y: tip.y - 15, wide: mix(r * 0.14, 4, long) },
    };
  }
  const grownAt = (t: number) =>
    mix(RADIUS.first, RADIUS.last, ease(t, -0.25, stretches + 0.05));
  function drops(t: number): DropShape[] {
    if (t < letsGo) return [hanging(t, grownAt(t), neckAt(t))];
    const left = hanging(t, RADIUS.left, 0);
    if (t >= lands) return [left];
    const from = hanging(letsGo - 1e-3, RADIUS.last, 1);
    const k = (t - letsGo) / (lands - letsGo),
      wobbles = 0.11 * Math.cos(k * 9) * (1 - k * 0.5);
    return [
      left,
      {
        x: mix(from.x, LANDS_AT.x, k),
        y: mix(from.y, LANDS_AT.y, k * k),
        rx: RADIUS.last * 0.93 * (1 - wobbles),
        ry: RADIUS.last * 0.93 * (1 + wobbles),
      },
    ];
  }
  /** The few bits that jump when it lands. */
  function splash(t: number) {
    const since = t - lands;
    for (const [side, high, r] of [
      [-74, 118, 9],
      [58, 146, 11],
      [-22, 190, 13],
      [108, 82, 7],
    ]) {
      // Up and down again, the higher the longer.
      const k = since / (0.03 * Math.sqrt(high));
      if (k < 0 || k >= 1) continue;
      drawDrop(c, lens, {
        x: LANDS_AT.x + side * k,
        y: LANDS_AT.y - high * 4 * k * (1 - k),
        rx: r,
        ry: r * 1.15,
      });
    }
  }
  const low = newCanvas(FRAME.width, FRAME.height);

  /** `t` may run on after the drop: the water goes on. */
  return function draw(t: number) {
    // The eye goes down with it.
    const down = ease(t, letsGo - 0.08, lands);
    const near = 1.02 + 0.1 * ease(t, lands, lands + 1.5);
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.imageSmoothingQuality = "high";
    c.translate(LANDS_AT.x, LANDS_AT.y);
    c.scale(near, near);
    c.translate(-LANDS_AT.x, -LANDS_AT.y);
    put(c, behind);
    low.c.clearRect(0, 0, FRAME.width, FRAME.height);
    drawPuddle(low.c, LANDS_AT, t - lands);
    const blurred = (px: number) =>
      px > 0.2 ? `blur(${px.toFixed(2)}px)` : "none";
    c.filter = blurred(8 * (1 - down));
    c.drawImage(low.canvas, 0, 0);
    c.filter = "none";
    splash(t);
    c.save();
    c.translate(1150, 60);
    c.rotate(2.25 + 0.01 * wander(t * 1.3, 9));
    c.scale(0.72, -0.72);
    put(c, otherLeaf);
    c.restore();
    c.filter = blurred(9 * clamp(down));
    const [first, ...falling] = drops(t);
    drawDrop(c, lens, first);
    c.save();
    c.translate(TWIG.x, TWIG.y);
    c.rotate(leafTurn(t));
    put(c, leaf);
    c.restore();
    c.filter = "none";
    for (const drop of falling) drawDrop(c, lens, drop);
    c.restore();
  };
}
