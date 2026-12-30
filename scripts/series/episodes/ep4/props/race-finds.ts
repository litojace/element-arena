/** What Voltkit comes back with each time it has flown into something: the
 *  snowman's carrot, a doormat, dry reeds. Drawn in cm on its own head. */
import type { Place } from "../../ep2/kitchen/lens";
import { SPARED } from "../../ep3/cast/roof-actors";
import { upright, type Thing } from "../../ep3/roof/placed-art";
import type { Pen } from "../../ep2/kitchen/materials";
import { INK, SEAM } from "../../ep2/kitchen/materials";
import type { Picture } from "../../../engine/paint";
import type { DrawsOn } from "../../ep3/cast/roof-actors";
import { onItsHead } from "../../ep3/props/on-sheet";
import { drawnAt, inked, paintCarrot } from "../lake/shore-things";
import { snowOn } from "../lake/snow";

/** A cm in rig units. */
const SIZE = 0.85;
const carrotToSide = () =>
  drawnAt({ x: -8, y: -8, w: 34, h: 16 }, 12, (c) => {
    c.translate(0, 118.2);
    paintCarrot(c);
  });
/** It points at us, a little down and to our right: short, with its rings. */
const carrotToUs = () =>
  drawnAt({ x: -10, y: -8, w: 24, h: 24 }, 12, (c) => {
    const cone = new Path2D(
      "M-4.4 -1.6C-3.6 -5.4 3 -5.8 4.6 -2.4C7 2.4 8.4 7 8.8 11.4C4.6 9.6 -2.6 6 -4.4 -1.6Z",
    );
    const g = c.createLinearGradient(-4, -4, 7, 9);
    g.addColorStop(0, "#ffb95f");
    g.addColorStop(1, "#dd6a1c");
    c.fillStyle = g;
    c.fill(cone);
    c.strokeStyle = "rgba(140,58,10,.6)";
    c.lineWidth = 0.7;
    c.stroke(new Path2D("M-2.6 2.4Q0 3.2 2 1.2M4 7Q6 6.6 6.6 4.6"));
    inked(c, cone, SEAM);
  });

/** A coir mat bent over its head: thick, bristly, a dark border at each end. */
const matOverHead = () =>
  drawnAt({ x: -44, y: -20, w: 88, h: 52 }, 8, (c) => {
    const upper = "M-37 17C-33 -3 -17 -13 0 -13.4C17 -13 33 -3 37 17",
      mat = new Path2D(
        `${upper}L31.6 20C27.4 5 14 -5.6 0 -6C-14 -5.6 -27.4 5 -31.6 20Z`,
      );
    const g = c.createLinearGradient(-20, -14, 14, 20);
    g.addColorStop(0, "#c99a62");
    g.addColorStop(1, "#7d5733");
    c.fillStyle = g;
    c.fill(mat);
    c.save();
    c.clip(mat);
    // Its border, near both ends, and its bristles.
    c.strokeStyle = "#54361f";
    c.lineWidth = 3;
    c.stroke(new Path2D("M-37 9L-26 13M37 9L26 13"));
    c.lineWidth = 0.7;
    c.strokeStyle = "rgba(70,42,20,.55)";
    for (let i = 0; i < 46; i++) {
      const a = Math.PI * (0.04 + (0.92 * i) / 45),
        [x, y] = [-Math.cos(a), -Math.sin(a)];
      c.beginPath();
      c.moveTo(x * 30, 20 + y * 25);
      c.lineTo(x * 38 + (i % 3) - 1, 20 + y * 34);
      c.stroke();
    }
    c.restore();
    inked(c, mat);
    c.save();
    c.rotate(-0.12);
    snowOn(c, [-15, 9], -11.6, 5, { hangs: 1.5, lines: false });
    c.restore();
  });

/** Two dry reeds and a leaf that stick out of an ear, up and outward. */
const reedsInEar = (seed: 0 | 1) =>
  drawnAt({ x: -20, y: -46, w: 48, h: 54 }, 10, (c) => {
    const stalks = [
      {
        line: `M0 4Q2 -14 ${8 + seed * 3} -32`,
        tip: [8 + seed * 3, -32],
        lean: 0.32,
      },
      {
        line: `M2 4Q8 -8 ${18 - seed * 2} -20`,
        tip: [18 - seed * 2, -20],
        lean: 0.85,
      },
    ] as const;
    const leaf = new Path2D("M0 4C-3 -8 -4 -16 -7 -24C-2 -15 -1 -4 3 4Z");
    c.fillStyle = "#cfae6c";
    c.fill(leaf);
    inked(c, leaf, SEAM);
    for (const { line, tip, lean } of stalks) drawReed(c, line, tip, lean);
  });
function drawReed(
  c: Pen,
  line: string,
  [x, y]: readonly [number, number],
  lean: number,
) {
  const stalk = new Path2D(line);
  for (const [color, wide] of [
    [INK, 3],
    ["#d8b878", 1.7],
  ] as const) {
    c.strokeStyle = color;
    c.lineWidth = wide;
    c.stroke(stalk);
  }
  c.save();
  c.translate(x, y);
  c.rotate(lean);
  const head = new Path2D();
  head.roundRect(-2.9, -11.5, 5.8, 13, 2.9);
  const g = c.createLinearGradient(-3, 0, 3, 0);
  g.addColorStop(0, "#a86a42");
  g.addColorStop(1, "#57301f");
  c.fillStyle = g;
  c.fill(head);
  inked(c, head, SEAM * 1.2);
  c.restore();
}

/** Painted when a shot first asks for it. */
const once = (paint: () => Picture) => {
  let art: Picture | undefined;
  return () => (art ??= paint());
};
const mirrored = (art: Picture): Picture => {
  const canvas = document.createElement("canvas"),
    c = canvas.getContext("2d")!;
  [canvas.width, canvas.height] = [art.canvas.width, art.canvas.height];
  c.translate(canvas.width, 0);
  c.scale(-1, 1);
  c.drawImage(art.canvas, 0, 0);
  return { ...art, canvas, x: -art.x - art.w };
};
const ART = {
  carrotRight: once(carrotToSide),
  carrotUs: once(carrotToUs),
  mat: once(matOverHead),
  reedsRight: once(() => reedsInEar(0)),
  reedsLeft: once(() => mirrored(reedsInEar(1))),
};
type On = Parameters<typeof onItsHead>[1];
const worn =
  (art: () => Picture, at: On): DrawsOn =>
  (on) =>
    onItsHead(art(), { size: SIZE, ...at })(on);

export const CARROT_ON = {
  down: worn(ART.carrotUs, { x: 0, up: 5 }),
  right: worn(ART.carrotRight, { x: 28, up: 9, turn: 4 }),
} as const;
export const MAT_ON = {
  right: worn(ART.mat, { x: -1, up: 37, turn: 5 }),
} as const;
/** Before its head: they stick out of the ears' openings. */
/** Pulled out again and dropped: they lie on the ice. */
export const reedsOnIce =
  (at: Place): Thing =>
  (lens) =>
    ([-86, -98] as const).map((turn, i) =>
      upright(lens, i ? ART.reedsLeft() : ART.reedsRight(), {
        ...{ at: { ...at, x: at.x + i * 0.04, y: at.y + i * 0.07 }, turn },
        spared: SPARED,
      }),
    );
export const REEDS_IN = {
  left: [
    worn(ART.reedsLeft, { x: -10, up: 42, turn: 6 }),
    worn(ART.reedsRight, { x: 12, up: 39, turn: 4 }),
  ],
} as const;
