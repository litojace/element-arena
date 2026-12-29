/**
 * The Storm Twins' shape, for the card that says what comes next (chapter
 * 6's last page): the game's own 2.0 drawings of the two
 * in the gold of a storm's edge, their faces only just there, and the
 * ribbon of charge that holds them together.
 */
import { drawKeeper } from "../../../stickers/paint/keeper-figure";
import { css, hex, mix, type Ctx } from "./brush";
import type { ScenerySet } from "./scene-picture";

/** Their roster gold (#ffd65b) seen through cloud, and the dark under it. */
const EDGE = hex("#c08f2c");
const CLOUD = hex("#43306a");
/** How much of the drawing the cloud hides. */
const HIDES = 0.84;

const SIZE = { w: 900, h: 560 } as const;
/** Where the two float, and their size over the rig's. */
const AT = { xs: [222, 678], cy: 536, k: 3.2 };

/** The ribbon: from one to the other in a slow S, twisting thin at its middle. */
function ribbon(c: Ctx) {
  const [from, to] = AT.xs;
  const steps = 60;
  const at = (t: number) => ({
    x: from + (to - from) * t,
    y: 236 + Math.sin(t * Math.PI * 2) * 40,
    half: 8 + 16 * Math.abs(Math.cos(t * Math.PI * 2)),
  });
  c.beginPath();
  for (let i = 0; i <= steps; i++) {
    const p = at(i / steps);
    c.lineTo(p.x, p.y - p.half);
  }
  for (let i = steps; i >= 0; i--) {
    const p = at(i / steps);
    c.lineTo(p.x, p.y + p.half);
  }
  c.closePath();
  c.fillStyle = css(mix(EDGE, hex("#ffffff"), 0.25));
  c.fill();
}

export const STORM_TWINS_SHAPE_SET: ScenerySet = {
  id: "storm-twins-shape",
  pictures: {
    "storm-twins-shape": {
      ...SIZE,
      paint(c) {
        ribbon(c);
        // Each turned a little to the other.
        drawKeeper(
          c,
          { id: "fizz", pose: {}, facing: 1 },
          { x: AT.xs[0], y: AT.cy, scale: AT.k },
        );
        drawKeeper(
          c,
          { id: "crackle", pose: {}, facing: 7 },
          { x: AT.xs[1], y: AT.cy, scale: AT.k },
        );
        c.globalCompositeOperation = "source-atop";
        c.globalAlpha = HIDES;
        const cloud = c.createLinearGradient(0, 40, 0, SIZE.h);
        cloud.addColorStop(0, css(EDGE));
        cloud.addColorStop(1, css(CLOUD));
        c.fillStyle = cloud;
        c.fillRect(0, 0, SIZE.w, SIZE.h);
      },
    },
  },
};
