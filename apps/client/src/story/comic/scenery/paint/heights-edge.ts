/**
 * Over the edge of Pillow Port (chapter 4, panel 6a), seen from above: the
 * end of the turf, nothing after it but the sea of cloud far below, and the
 * slow whirl where lost dreams go down. The whirl is a picture of its own,
 * painted from straight above: the comic turns it, then lays it down
 * (story-scenery.css, is-whirl), so it turns as a flat thing does.
 */
import { FRAME } from "../vale-frame";
import { blob, css, ink, mix, rng, type Ctx } from "./brush";
import { fence } from "./heights-field";
import { duskShade, form, groundShade } from "./heights-form";
import { HEIGHTS, type HeightsLight } from "./heights-light";
import { cotton } from "./heights-sky";
import {
  flagPath,
  floatingStone,
  meadow,
  on,
  onTop,
  type Stone,
} from "./heights-stones";
import {
  house,
  houseShade,
  puffTree,
  streetLamp,
  type House,
} from "./heights-town";

const { w: W, h: H } = FRAME;

/** The sea of cloud from above: no horizon, hazier the farther away. */
export function cloudsBelow(c: Ctx, light: HeightsLight) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, css(mix(light.haze, light.cloudShade, 0.35)));
  g.addColorStop(1, css(light.cloudDeep));
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  const r = rng(811);
  const rows = 19;
  for (let i = 0; i < rows; i++) {
    const t = i / (rows - 1);
    const y = -10 + (H + 70) * t;
    const s = 52 + 40 * t;
    for (let x = -s; x < W + s; x += s * (0.9 + r() * 1.5))
      cotton(
        c,
        x,
        y + (r() - 0.5) * s * 1.3,
        // Heaps of every size, or from above they read as rows.
        s * (0.5 + r() ** 2 * 1.35),
        811 + i * 997 + Math.round(x),
        light,
        0.3 + t * 0.45,
      );
  }
}

const END: Stone = {
  x: W * 0.262,
  y: 402,
  rx: 960,
  ry: 236,
  depth: 380,
  seed: 214,
  crystals: [
    { at: 0.7, down: 0.16, shards: 4, size: 1.6, lean: 0.24 },
    { at: 0.44, down: 0.34, shards: 2, size: 1.1, lean: -0.2 },
  ],
};
const HOUSE: House = {
  x: 960,
  y: 326,
  s: 206,
  roof: "butter",
  pattern: "stripes",
  chimney: "nightcap",
  seed: 33,
};

export function portEdge(c: Ctx, light: HeightsLight) {
  floatingStone(c, END, light);
  // Along the back, as far as anyone thought to build it.
  const rail = Array.from({ length: 9 }, (_, i) => {
    const a = Math.PI * (1.52 + (i / 8) * 0.36);
    return [Math.cos(a) * 0.93, Math.sin(a) * 0.9] as const;
  });
  fence(c, END, rail, 62, light);
  // In from the street, to the door.
  flagPath(
    c,
    [
      on(END, -0.8, 0.42),
      on(END, -0.3, 0.44),
      on(END, 0.0, 0.2),
      on(END, 0.017, -0.18),
    ],
    54,
    light,
    23,
  );
  const lamp = on(END, 0.33, -0.3);
  const tree = on(END, 0.52, -0.52);
  onTop(c, END, () =>
    duskShade(c, (s) => {
      houseShade(s, HOUSE, light);
      groundShade(s, ...lamp, 16, 90, light);
      groundShade(s, ...tree, 70, 90, light);
      groundShade(s, LEANING.x, LEANING.y, 96, 80, light);
    }),
  );
  puffTree(c, ...tree, 214, 14, light);
  house(c, HOUSE, light);
  streetLamp(c, ...lamp, 170, light, 1);
  meadow(
    c,
    END,
    420,
    light,
    (x, y) => y > on(END, 0, 0.62)[1] || x > on(END, 0.2, 0)[0],
  );
}

/** Where Astrabun leans out: its feet, for its shade on the turf. */
const LEANING = { x: 1735, y: 506 };

export const BELL_BOX = { w: 72, h: 84 } as const;

/** Dew's hand bell, hanging from its paw: brass, a wooden grip. */
export function handBell(c: Ctx, light: HeightsLight) {
  const x = BELL_BOX.w / 2;
  form(
    c,
    (p) => {
      p.beginPath();
      p.roundRect(x - 6, 5, 12, 30, 6);
    },
    { x: x - 6, y: 5, w: 12, h: 30 },
    HEIGHTS.woodLit,
    light,
    { wood: "upright", line: 2.2, lineAlpha: 1 },
  );
  // The clapper, under the lip.
  c.beginPath();
  c.arc(x + 3, 74, 6, 0, Math.PI * 2);
  c.fillStyle = css(HEIGHTS.goldDeep);
  c.fill();
  ink(c, 2, 1);
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(x - 11, 32);
      p.bezierCurveTo(x - 24, 38, x - 19, 58, x - 29, 70);
      p.quadraticCurveTo(x, 78, x + 29, 70);
      p.bezierCurveTo(x + 19, 58, x + 24, 38, x + 11, 32);
      p.quadraticCurveTo(x, 28, x - 11, 32);
      p.closePath();
    },
    { x: x - 29, y: 28, w: 58, h: 50 },
    HEIGHTS.gold,
    light,
    { grain: 0.25, line: 2.2, lineAlpha: 1 },
  );
  blob(c, x + light.side * 9, 48, 5, 13, HEIGHTS.goldLit, 0.8);
}

export const WHIRL_BOX = { w: 760, h: 760 } as const;

/** The whirl from straight above: arms of cloud that wind in to a deep. */
export function cloudWhirl(c: Ctx, light: HeightsLight) {
  const m = WHIRL_BOX.w / 2;
  const R = m * 0.94;
  // The deep, darker to the middle, nothing at the rim.
  const g = c.createRadialGradient(m, m, 0, m, m, R);
  g.addColorStop(0, css(HEIGHTS.plumDeep));
  g.addColorStop(0.3, css(mix(HEIGHTS.plumDeep, light.cloudDeep, 0.55), 0.95));
  g.addColorStop(0.7, css(light.cloudDeep, 0.6));
  g.addColorStop(1, css(light.cloudDeep, 0));
  c.fillStyle = g;
  c.fillRect(0, 0, WHIRL_BOX.w, WHIRL_BOX.h);
  const r = rng(97);
  const arms = 4,
    steps = 120;
  const puffs = Array.from({ length: arms * steps }, (_, i) => {
    const t = Math.floor(i / arms) / (steps - 1);
    const turn = ((i % arms) / arms + t * 0.92) * Math.PI * 2;
    // In from the rim, finer as it goes.
    const d = R * (0.93 - 0.76 * t) + (r() - 0.5) * 26;
    return {
      x: m + Math.cos(turn) * d,
      y: m + Math.sin(turn) * d,
      size: (1 - t * 0.74) * (28 + r() * 26),
      a: Math.min(1, t * 6 + 0.12) * (1 - t * 0.25),
    };
  });
  for (const { x, y, size, a } of puffs)
    blob(c, x, y, size * 1.25, size * 1.25, light.cloudShade, 0.34 * a);
  for (const { x, y, size, a } of puffs)
    blob(c, x, y, size, size, light.cloud, 0.34 * a);
  for (const { x, y, size, a } of puffs)
    blob(
      c,
      x + light.side * size * 0.24,
      y - size * 0.24,
      size * 0.6,
      size * 0.6,
      light.cloudLit,
      0.24 * a,
    );
}
