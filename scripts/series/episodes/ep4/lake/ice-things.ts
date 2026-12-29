/** On the ice: dry reeds, the fishing hole and its flag, the frozen boat.
 *  Painted flat in cm about their foot; light from the upper left. */
import { fbm, rng } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import type { Picture } from "../../../engine/paint";
import {
  EDGE,
  INK,
  SEAM,
  grain,
  shade,
  type Area,
  type Pen,
} from "../../ep2/kitchen/materials";
import { painted } from "../../ep2/kitchen/surfaces";
import { across, drawnAt, inked } from "./shore-things";
import { heapAt, snowOn } from "./snow";

const REED_AREA: Area = { x: -58, y: -128, w: 116, h: 138 };
/** A tuft of dry reeds, each stalk with its own bend; some carry a brown head
 *  with snow on it. */
export const paintReeds = (seed: number): Picture =>
  drawnAt(REED_AREA, 6, (c) => {
    const r = rng(seed);
    heapAt(c, 0, 1, 40, 6);
    const stalks = Array.from({ length: 22 }, () => ({
      x: (r() - 0.5) * 46,
      tall: 56 + r() * 56,
      lean: (r() - 0.35) * 26,
      tone: r(),
      head: r() < 0.42,
    }));
    for (const { x, tall, lean, tone, head } of stalks) {
      const tip = [x + lean, -tall] as const,
        mid = [x + lean * 0.22, -tall * 0.6] as const,
        line = new Path2D(`M${x} 0Q${mid[0]} ${mid[1]} ${tip[0]} ${tip[1]}`);
      c.strokeStyle = INK;
      c.lineWidth = 2.9;
      c.stroke(line);
      c.strokeStyle = tone < 0.5 ? "#d8b878" : "#b9925a";
      c.lineWidth = 1.7;
      c.stroke(line);
      if (!head) {
        // A dry leaf that has bent over.
        const side = lean > 0 ? 1 : -1,
          leaf = new Path2D(
            `M${mid[0]} ${mid[1]}q${side * 10} -20 ${side * 23} -9q${-side * 12} -3 ${-side * 23} 9Z`,
          );
        c.fillStyle = tone < 0.5 ? "#c9a765" : "#e2c78d";
        c.fill(leaf);
        inked(c, leaf, SEAM);
        continue;
      }
      c.save();
      c.translate(...tip);
      c.rotate(Math.atan2(lean, tall) * 1.3);
      const spike = new Path2D();
      spike.roundRect(-3.1, -19, 6.2, 21, 3.1);
      c.fillStyle = across(
        c,
        [-3, 3],
        [
          [0, "#a86a42"],
          [1, "#57301f"],
        ],
      );
      c.fill(spike);
      inked(c, spike, SEAM * 1.2);
      snowOn(c, [-2.8, 2.8], -17.5, 4, { hangs: 0.6, lines: false });
      c.restore();
    }
    heapAt(c, -8, 5, 34, 5);
  });

/** The hole lies in the ice: seen from above, `HOLE_ART` cm across. */
export const HOLE_ART = 60;
export const paintHole = () =>
  painted(HOLE_ART, HOLE_ART, 8, (c) => {
    c.translate(HOLE_ART / 2, HOLE_ART / 2);
    const ring = (r: number, wobble: number, seed: number) => {
      const path = new Path2D();
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * Math.PI * 2,
          far =
            r +
            (fbm(Math.cos(a) * 2 + 4, Math.sin(a) * 2 + 4, seed, 3) - 0.5) *
              wobble;
        path.lineTo(Math.cos(a) * far, Math.sin(a) * far);
      }
      path.closePath();
      return path;
    };
    // Shavings of ice round it, the cut's bright wall, then black water.
    c.fillStyle = "rgba(240,248,255,.9)";
    c.fill(ring(22, 13, 4));
    c.fillStyle = "#9fc9dc";
    c.fill(ring(13.5, 2, 9));
    c.save();
    c.translate(0, 2.2);
    const water = ring(11, 1.2, 11),
      g = c.createRadialGradient(0, -5, 1, 0, 0, 12);
    g.addColorStop(0, "#1d4560");
    g.addColorStop(1, "#071625");
    c.fillStyle = g;
    c.fill(water);
    inked(c, water, SEAM);
    c.restore();
    c.strokeStyle = "rgba(220,242,255,.8)";
    c.lineWidth = 0.9;
    c.beginPath();
    c.ellipse(-1, 0, 6.5, 2.4, 0, 3.4, 5.6);
    c.stroke();
  });
const FLAG_AREA: Area = { x: -22, y: -66, w: 62, h: 76 };
export const paintFlag = (): Picture =>
  drawnAt(FLAG_AREA, 8, (c) => {
    heapAt(c, 0, 1, 13, 5);
    const stick = new Path2D("M0 0L2 -60");
    c.strokeStyle = INK;
    c.lineWidth = 3.6;
    c.stroke(stick);
    c.strokeStyle = "#a8784c";
    c.lineWidth = 2.3;
    c.stroke(stick);
    const cloth = new Path2D(
      "M2 -59C12 -63 20 -53 33 -57C31 -50 31 -45 34 -38C22 -34 13 -44 1.5 -38Z",
    );
    const g = c.createLinearGradient(0, -60, 0, -36);
    g.addColorStop(0, "#f2584b");
    g.addColorStop(1, "#b3262f");
    c.fillStyle = g;
    c.fill(cloth);
    c.strokeStyle = "rgba(90,10,24,.45)";
    c.lineWidth = 1.3;
    c.stroke(
      new Path2D("M13 -58C15 -52 14 -46 12 -41M24 -54C25 -49 25 -44 23 -39"),
    );
    inked(c, cloth);
  });

const BOAT_AREA: Area = { x: -150, y: -108, w: 300, h: 122 };
/** Seen from its side, nose up at the right, its stern sunk into the ice. */
const HULL =
  "M-124 -22C-92 -28 -20 -46 60 -70C88 -79 112 -90 130 -100C129 -72 112 -36 84 -14C60 2 -60 8 -104 4C-116 -2 -124 -12 -124 -22Z";
const WOOD = ["#a5503f", "#8f4337", "#7a382f"] as const;
export const paintBoat = (): Picture =>
  drawnAt(BOAT_AREA, 5, (c) => {
    // Inside it, over the near side: the far side, a bench, and snow.
    const inner = new Path2D(
      "M-124 -22C-104 -38 -30 -62 50 -86C86 -97 112 -102 130 -100C112 -90 88 -79 60 -70C-20 -46 -92 -28 -124 -22Z",
    );
    c.fillStyle = "#5d3a30";
    c.fill(inner);
    inked(c, inner);
    c.save();
    c.clip(inner);
    c.fillStyle = "#e4edf9";
    c.beginPath();
    c.moveTo(-126, -20);
    c.bezierCurveTo(-80, -52, -20, -54, 24, -70);
    c.bezierCurveTo(60, -82, 80, -78, 96, -84);
    c.lineTo(60, -60);
    c.lineTo(-120, -10);
    c.fill();
    c.restore();
    const hull = new Path2D(HULL);
    c.save();
    c.clip(hull);
    // Three wide boards that lap over one another, following its line.
    WOOD.forEach((color, i) => {
      c.fillStyle = color;
      c.beginPath();
      const d = i * 24;
      c.moveTo(-140, -24 + d);
      c.bezierCurveTo(-92, -28 + d, -20, -46 + d, 60, -72 + d * 0.92);
      c.bezierCurveTo(
        90,
        -82 + d * 0.8,
        112,
        -92 + d * 0.6,
        140,
        -108 + d * 0.5,
      );
      c.lineTo(140, 30);
      c.lineTo(-140, 30);
      c.fill();
      c.strokeStyle = "rgba(255,206,178,.5)";
      c.lineWidth = 1.8;
      c.stroke();
      c.strokeStyle = INK;
      c.lineWidth = EDGE * 0.8;
      c.stroke();
    });
    grain(
      c,
      { x: -150, y: -108, w: 300, h: 122 },
      0.3,
      (x, y) => fbm((x + y * 0.4) / 46, (y + x * 0.32) / 3.4, 17, 4),
      0.9,
    );
    // Rime climbs up from the ice, and its lower side is in the shade.
    shade(c, { x: -150, y: -6, w: 300, h: 26 }, 0.42, 9);
    c.fillStyle = "rgba(226,240,252,.6)";
    c.beginPath();
    c.moveTo(-140, 16);
    for (let x = -140; x <= 120; x += 6)
      c.lineTo(x, -2 - 13 * fbm(x / 17, 2, 23, 3));
    c.lineTo(120, 16);
    c.fill();
    c.restore();
    inked(c, hull);
    // The rubbing rail, pale with wear, and an oar left in it.
    const rail = new Path2D(
      "M-125 -22C-92 -28 -20 -46 60 -70C88 -79 112 -90 131 -101",
    );
    c.strokeStyle = INK;
    c.lineWidth = 6.4;
    c.stroke(rail);
    c.strokeStyle = "#d3a077";
    c.lineWidth = 4.6;
    c.stroke(rail);
    snowOn(c, [-112, -52], -30, 8, { hangs: 3 });
    c.save();
    c.translate(62, -73);
    c.rotate(-0.31);
    snowOn(c, [-18, 46], 0, 7, { hangs: 3 });
    c.restore();
    // The ice has closed round it: snow blown against it, in soft heaps.
    for (const [x, y, half, tall] of [
      [-104, 5, 40, 13],
      [-52, 6, 46, 9],
      [6, 6, 44, 8],
      [58, 5, 42, 12],
    ] as const)
      heapAt(c, x, y, half, tall);
  });
