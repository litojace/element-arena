/** Glacelle's sandwich: nine winters in a clear block of ice, one bite gone.
 *  Upright, in cm about the middle of the block's foot; light from the upper
 *  left. */
import { fbm, rng } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { CHAMPION_OUTLINE } from "../../../../../apps/client/src/art-outline";
import type { Picture } from "../../../engine/paint";
import type { Area } from "../../ep2/kitchen/materials";
import { across, drawnAt } from "../lake/shore-things";

type Pen = CanvasRenderingContext2D;
const AREA: Area = { x: -36, y: -58, w: 74, h: 66 };
/** Its front, and how far its top goes back in the picture. */
const FRONT = { x: -28, y: -40, w: 54, h: 40, back: 7, aside: 5 } as const;
const COLD_INK = "#2b5f8c",
  FOOD_INK = "#4a2a17",
  LINE = CHAMPION_OUTLINE * 0.62;

const inkedIn = (c: Pen, path: Path2D, color: string, wide = LINE) => {
  c.strokeStyle = color;
  c.lineWidth = wide;
  c.lineJoin = c.lineCap = "round";
  c.stroke(path);
};
/** From low to high: each layer's outline over the one under it. */
function drawSandwich(c: Pen, bites: number) {
  const crust = [
    [0, "#d99a52"],
    [0.5, "#c07a37"],
    [1, "#945523"],
  ] as const;
  const layer = (d: string, fill: string | CanvasGradient) => {
    const path = new Path2D(d);
    c.fillStyle = fill;
    c.fill(path);
    inkedIn(c, path, FOOD_INK);
    return path;
  };
  const slice = (y: number, d: string) => {
    const path = layer(d, across(c, [-20, 20], crust));
    // The crumb inside its crust, with a few holes.
    c.save();
    c.clip(path);
    c.fillStyle = "#f7e2b4";
    c.beginPath();
    c.roundRect(-17.6, y - 5, 35.4, 4.8, 2);
    c.fill();
    c.fillStyle = "rgba(196,140,70,.55)";
    const r = rng(Math.round(-y));
    for (let i = 0; i < 16; i++) {
      c.beginPath();
      c.ellipse(-16 + r() * 33, y - 4.4 + r() * 3.6, 0.7, 0.45, 0, 0, 7);
      c.fill();
    }
    c.restore();
    inkedIn(c, path, FOOD_INK);
  };
  c.save();
  // A bite out of its upper right corner, and then out of its left one too:
  // three teeth's arcs each.
  const sides = bites > 1 ? [1, -1] : [1],
    bite =
      "M24 -33H9.5A4.6 4.6 0 0 0 10.6 -25A4.8 4.8 0 0 0 14 -17.6A4.4 4.4 0 0 0 20 -14.4L24 -13Z",
    kept = new Path2D();
  kept.rect(-40, -60, 80, 70);
  for (const side of sides)
    kept.addPath(new Path2D(bite), new DOMMatrix([side, 0, 0, 1, 0, 0]));
  c.clip(kept, "evenodd");
  slice(
    -6,
    "M-19 -7.4Q-19.4 -11.6 -15 -11.6H15Q19.4 -11.6 19 -7.4Q19 -5.2 16 -5.2H-16Q-19 -5.2 -19 -7.4Z",
  );
  layer(
    "M-19 -11.6H19.4V-14.4H-19Z",
    across(
      c,
      [-19, 19],
      [
        [0, "#f49a9a"],
        [1, "#cf6470"],
      ],
    ),
  );
  layer(
    "M-20 -14.2H20.4L17 -14.2L12.6 -9.4L8 -14.2H-4L-8.6 -8.8L-13 -14.2ZM-20 -14.2V-16.2H20.4V-14.2Z",
    "#ffc83f",
  );
  layer("M-17.4 -16.2H-6V-18.4H-17.4ZM-3.4 -16.2H8V-18.4H-3.4Z", "#e2533f");
  layer(
    "M-21 -18Q-19 -14.6 -16.6 -17.4Q-14 -14.6 -11.6 -17.4Q-9 -14.4 -6.4 -17.4Q-4 -14.6 -1.4 -17.4Q1.2 -14.6 3.8 -17.4Q6.4 -14.6 9 -17.4Q11.6 -14.6 14 -17.4Q17 -14.6 19 -17.2L21 -18Q20 -20.8 0 -20.8Q-20 -20.8 -21 -18Z",
    across(
      c,
      [-20, 20],
      [
        [0, "#a6d85a"],
        [1, "#5f9c33"],
      ],
    ),
  );
  slice(
    -21.4,
    "M-19 -22.4V-23.6Q-18.6 -30.4 -11 -30.6Q0 -32 11 -30.6Q18.6 -30.4 19 -23.6V-22.4Q19 -20.6 16 -20.6H-16Q-19 -20.6 -19 -22.4Z",
  );
  c.restore();
  for (const side of sides) {
    c.save();
    c.scale(side, 1);
    c.beginPath();
    c.rect(8.4, -31, 11.2, 20);
    c.clip();
    inkedIn(
      c,
      new Path2D(
        bite.replace("M24 -33H9.5", "M9.5 -33").replace("L24 -13Z", ""),
      ),
      FOOD_INK,
    );
    c.restore();
  }
}
/** Without its ice, in cm about its foot's middle. */
export const paintSandwich = (bites = 1): Picture =>
  drawnAt({ x: -26, y: -36, w: 52, h: 40 }, 12, (c) => drawSandwich(c, bites));
const face = (points: readonly (readonly [number, number])[]) => {
  const path = new Path2D();
  points.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)));
  path.closePath();
  return path;
};
export const paintIceBlock = (): Picture =>
  drawnAt(AREA, 9, (c) => {
    const { x, y, w, h, back, aside } = FRONT,
      front = new Path2D(),
      top = face([
        [x + 1, y + 1],
        [x + aside, y - back],
        [x + w + aside, y - back],
        [x + w - 1, y + 1],
      ]),
      side = face([
        [x + w - 1, y + 1],
        [x + w + aside, y - back],
        [x + w + aside, -back + 1],
        [x + w - 1, -1],
      ]);
    front.roundRect(x, y, w, h, 2.6);
    // Frost it has brought along lies round its foot.
    c.fillStyle = "rgba(240,248,255,.8)";
    c.beginPath();
    c.ellipse(1, 0.6, 32, 3, 0, 0, 7);
    c.fill();
    const deep = c.createLinearGradient(x, y, x + w, 0);
    deep.addColorStop(0, "#c9ecfa");
    deep.addColorStop(0.55, "#93cdea");
    deep.addColorStop(1, "#5fa5d0");
    c.fillStyle = deep;
    c.fill(front);
    // Its far edges, seen through it.
    c.save();
    c.clip(front);
    inkedIn(
      c,
      new Path2D(
        `M${x + aside} ${y}V${-back}H${x + w}M${x + aside} ${-back}L${x} -1`,
      ),
      "rgba(255,255,255,.5)",
      0.9,
    );
    c.translate(-1, -4.6);
    drawSandwich(c, 1);
    c.translate(1, 4.6);
    // The ice before it: a cold veil, thick at the edges, bubbles, a crack.
    c.fillStyle = "rgba(168,218,244,.2)";
    c.fill(front);
    const rim = c.createRadialGradient(-1, -20, 14, -1, -20, 36);
    rim.addColorStop(0, "rgba(232,248,255,0)");
    rim.addColorStop(1, "rgba(232,248,255,.62)");
    c.fillStyle = rim;
    c.fill(front);
    const r = rng(9);
    for (let i = 0; i < 26; i++) {
      const bx = x + 3 + r() * (w - 6),
        by = y + 3 + r() * (h - 6);
      if (Math.abs(bx) < 18 && by > -36 && by < -8) continue;
      const size = 0.35 + r() ** 2 * 1.1;
      c.strokeStyle = "rgba(255,255,255,.85)";
      c.lineWidth = 0.35;
      c.beginPath();
      c.ellipse(bx, by, size, size * 1.25, 0, 0, 7);
      c.stroke();
    }
    c.strokeStyle = "rgba(255,255,255,.85)";
    c.lineWidth = 0.55;
    c.beginPath();
    for (let i = 0; i <= 14; i++)
      c.lineTo(x + w - 1 - i * 0.9, y + 5 + i * 1.5 + 3 * fbm(i / 3, 2, 4, 2));
    c.stroke();
    // One long gleam across its front.
    c.fillStyle = "rgba(255,255,255,.34)";
    c.fill(
      face([
        [x + 5, y + h],
        [x + 15, y],
        [x + 20, y],
        [x + 10, y + h],
      ]),
    );
    c.fillStyle = "rgba(255,255,255,.22)";
    c.fill(
      face([
        [x + 13, y + h],
        [x + 23, y],
        [x + 25, y],
        [x + 15, y + h],
      ]),
    );
    c.restore();
    c.fillStyle = across(
      c,
      [x, x + w],
      [
        [0, "#f4fcff"],
        [1, "#c6e8f7"],
      ],
    );
    c.fill(top);
    c.fillStyle = "#4d94c2";
    c.fill(side);
    for (const it of [side, top, front]) inkedIn(c, it, COLD_INK, 1.35);
    inkedIn(
      c,
      new Path2D(
        `M${x + 2.4} ${y + 1.6}H${x + w - 3}M${x + 1.6} ${y + 3}V${-5}`,
      ),
      "#fff",
      0.9,
    );
  });
