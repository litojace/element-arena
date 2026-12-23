/**
 * A glasshouse's doorstep on the Promenade: its front filling the frame,
 * the door, the steps, and what stands under its windows.
 */
import { FRAME } from "../vale-frame";
import {
  castShade,
  clamp01,
  css,
  hash01,
  mix,
  pen,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { brassRail, sunRelief } from "./brass";
import { marbleBlock, turned } from "./promenade-marble";
import { PROM } from "./promenade-palette";
import { flowerHeap, pottedPalm } from "./promenade-planting";
import { TAU, glint } from "./promenade-props";
import { archHides, glasshouseDoor } from "./promenade-door";
import { boards } from "./promenade-stall";
import { costumeRack } from "./costume-rack";
import { inkAt } from "./promenade-view";

const plain = (col: RGB) => col;
/** Marble in full light, its veins nearly washed out. */
export const bright = (col: RGB) => mix(col, PROM.marbleLit, 0.42);

/** Whose doorstep: Madame Sunny's flowers, or Trinket's shiny things. */
export type Doorstep = "sunny" | "trinket";
const DOOR = { x: 1510, y: 118, w: 360, h: 624 } as const;

/** The marble pavement along a front that fills the frame, from its foot down. */
export function pavement(c: Ctx) {
  const { w, h } = FRAME;
  marbleBlock(c, 1.4, bright, {
    x: w / 2,
    y: h,
    w,
    h: h - 742,
    top: 0,
    seed: 14,
  });
  const g = c.createLinearGradient(0, 742, 0, h);
  g.addColorStop(0, css(PROM.marbleLit, 0));
  g.addColorStop(1, css(PROM.marbleLit, 0.5));
  c.fillStyle = g;
  c.fillRect(0, 742, w, h - 742);
  for (let x = -120; x < w; x += 420) {
    const lean = (x - w / 2) * 0.12;
    c.beginPath();
    c.moveTo(x, 752);
    c.lineTo(x + lean, h);
    c.strokeStyle = css(PROM.gold);
    goldLine(c);
  }
}

/** A glasshouse's front filling the frame, its door, step and window box. */
export const doorstep = (whose: Doorstep) => (c: Ctx) => {
  const curtain = whose === "sunny" ? PROM.curtains[1] : PROM.curtains[3];
  const { w } = FRAME;
  pavement(c);
  front(c, curtain, w, whose === "trinket" ? SHOW_WINDOW : undefined);
  door(c, curtain, whose);
  if (whose === "sunny") {
    windowBox(c, 2230, 560, 420);
    c.save();
    c.translate(1290, 800);
    c.scale(1.1, 1.1);
    pottedPalm(c, 1.1, plain, { h: 520, side: 1, tan: true, seed: 5 });
    c.restore();
  } else {
    shinyShelf(c, 2230, 560, 420);
    shinyShelf(c, 1270, 560, 340);
  }
};
const goldLine = (c: Ctx) => {
  c.lineWidth = pen(4);
  c.stroke();
};

/** The panes Trinket keeps open on its costumes, right of the door. */
const SHOW_WINDOW = { from: 9, to: 13 } as const;
const PANE = { wide: 214, first: 34, bar: 13, head: 150, sill: 566 } as const;
const paneSides = (i: number) =>
  [
    i * PANE.wide + PANE.first + PANE.bar,
    (i + 1) * PANE.wide + PANE.first - PANE.bar,
  ] as const;

/**
 * The wall of panes either side of the door: dwarf wall, glass, curtains;
 * behind the panes of `open`, a rack of costumes.
 */
function front(
  c: Ctx,
  curtain: RGB,
  w: number,
  open?: { from: number; to: number },
) {
  const { wide: pane, head, sill } = PANE,
    foot = 746;
  c.fillStyle = css(PROM.marble);
  c.fillRect(0, 0, w, foot);
  if (open) showWindow(c, curtain, open);
  for (let i = -1; i * pane < w; i++) {
    const [x0, x1] = paneSides(i);
    if (!open || i < open.from || i > open.to)
      closedCurtain(c, x0, head, x1 - x0, sill - head, curtain, i);
    // The light over each pane: clear glass, a corner of sky in it.
    c.beginPath();
    c.rect(x0, 26, x1 - x0, 98);
    const g = c.createLinearGradient(x0, 26, x1, 124);
    g.addColorStop(0, css(mix(PROM.glass, PROM.white, 0.6)));
    g.addColorStop(0.5, css(PROM.glass));
    g.addColorStop(1, css(mix(PROM.glass, PROM.glassDeep, 0.6)));
    c.fillStyle = g;
    c.fill();
    inkAt(c, 1, 2.2);
    // No sun the door's arch would cut: only its tips would show.
    const sun = { x: (x0 + x1) / 2, y: 124, r: 44 };
    if (!archHides(DOOR, sun)) sunRelief(c, 1, plain, sun);
  }
  c.fillStyle = css(PROM.gold);
  c.fillRect(0, 130, w, 12);
  c.fillStyle = css(PROM.goldLit);
  c.fillRect(0, 131, w, 3);
  for (let i = 0; i * 300 < w; i++)
    marbleBlock(c, 1, bright, {
      x: i * 300 + 150,
      y: foot,
      w: 300,
      h: foot - sill - 16,
      top: 0,
      seed: 200 + i,
    });
  marbleBlock(c, 1, bright, {
    x: w / 2,
    y: sill + 16,
    w,
    h: 20,
    top: 0,
    seed: 33,
  });
}

/** The costumes behind their panes, a curtain drawn aside at either end. */
function showWindow(
  c: Ctx,
  curtain: RGB,
  { from, to }: { from: number; to: number },
) {
  const { head: y, sill } = PANE,
    h = sill - y;
  const [left] = paneSides(from),
    [, right] = paneSides(to);
  c.save();
  c.beginPath();
  for (let i = from; i <= to; i++) {
    const [x0, x1] = paneSides(i);
    c.rect(x0, y, x1 - x0, h);
  }
  c.clip();
  const panes = Array.from({ length: to - from + 1 }, (_, i) => {
    const [x0, x1] = paneSides(from + i);
    return (x0 + x1) / 2;
  });
  costumeRack(c, { x: left, y, w: right - left, h, panes });
  for (const [x, k] of [
    [left, 1],
    [right, -1],
  ] as const)
    drawnAside(c, { x, y, h }, k, curtain);
  c.restore();
  for (let i = from; i <= to; i++) {
    const [x0, x1] = paneSides(i);
    paneShine(c, x0, y, x1 - x0, h);
  }
}

/** A curtain tied back at a window's side: wide at the top, nipped, loose. */
function drawnAside(
  c: Ctx,
  { x, y, h }: { x: number; y: number; h: number },
  k: -1 | 1,
  col: RGB,
) {
  const tie = y + h * 0.62;
  const outline = () => {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + k * 118, y);
    c.quadraticCurveTo(x + k * 96, y + h * 0.42, x + k * 26, tie);
    c.quadraticCurveTo(x + k * 62, y + h * 0.8, x + k * 56, y + h);
    c.lineTo(x, y + h);
    c.closePath();
  };
  castShade(
    c,
    (g) => {
      g.translate(k * 10, 6);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + k * 118, y);
      g.quadraticCurveTo(x + k * 96, y + h * 0.42, x + k * 26, tie);
      g.lineTo(x + k * 56, y + h);
      g.lineTo(x, y + h);
      g.fill();
    },
    10,
  );
  outline();
  c.fillStyle = css(col);
  c.fill();
  c.save();
  outline();
  c.clip();
  // Folds, all gathered at the tie.
  for (let i = 0; i < 7; i++) {
    const top = x + k * (8 + i * 18),
      foot = x + k * (4 + i * 9);
    c.beginPath();
    c.moveTo(top, y);
    c.quadraticCurveTo(x + k * (6 + i * 12), y + h * 0.42, x + k * 14, tie);
    c.quadraticCurveTo(x + k * (8 + i * 6), y + h * 0.8, foot, y + h);
    c.lineWidth = 8;
    c.strokeStyle = css(tone(col, i % 2 ? 0.26 : -0.26), 0.7);
    c.stroke();
  }
  c.restore();
  outline();
  inkAt(c, 1, 2);
  brassRail(c, { x: Math.min(x, x + k * 32), y: tie - 5, w: 32, h: 11 }, 1.6);
}

/** Cloth drawn shut behind a pane, its folds, the pane's shine over it. */
function closedCurtain(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  col: RGB,
  seed: number,
) {
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  const folds = 7;
  for (let i = 0; i < folds; i++) {
    const wide = w / folds,
      at = x + i * wide;
    const g = c.createLinearGradient(at, 0, at + wide, 0);
    const own = (hash01(i, seed + 3) - 0.5) * 0.1;
    g.addColorStop(0, css(tone(col, -0.36 + own)));
    g.addColorStop(0.35, css(tone(col, 0.06 + own)));
    g.addColorStop(0.62, css(tone(col, 0.24 + own)));
    g.addColorStop(1, css(tone(col, -0.2 + own)));
    c.fillStyle = g;
    c.fillRect(at, y, wide + 1, h);
    // Small dots woven in.
    for (let k = 0; k < h / 34; k++) {
      c.beginPath();
      c.ellipse(
        at + wide * (k % 2 ? 0.36 : 0.66),
        y + 20 + k * 34,
        4,
        5,
        0,
        0,
        TAU,
      );
      c.fillStyle = css(tone(col, 0.55), 0.6);
      c.fill();
    }
  }
  const shade = c.createLinearGradient(0, y, 0, y + 70);
  shade.addColorStop(0, "rgba(70,40,24,0.42)");
  shade.addColorStop(1, "rgba(70,40,24,0)");
  c.fillStyle = shade;
  c.fillRect(x, y, w, 70);
  c.restore();
  paneShine(c, x, y, w, h);
}

/** Light slanting across a pane of glass, and its edge. */
function paneShine(c: Ctx, x: number, y: number, w: number, h: number) {
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  for (const [a, b] of [
    [0.16, 0.24],
    [0.48, 0.09],
  ]) {
    trace(c, [
      [x + w * (a + 0.24), y],
      [x + w * (a + 0.24 + b), y],
      [x + w * (a - 0.14 + b), y + h],
      [x + w * (a - 0.14), y + h],
    ]);
    c.fillStyle = css(PROM.white, 0.22);
    c.fill();
  }
  c.restore();
  c.beginPath();
  c.rect(x, y, w, h);
  inkAt(c, 1, 2.4);
}

/** The door in its arch (promenade-door.ts), two steps before it. */
function door(c: Ctx, curtain: RGB, whose: Doorstep) {
  const { x, y, w, h } = DOOR;
  glasshouseDoor(c, {
    box: DOOR,
    wood:
      whose === "sunny"
        ? mix(PROM.wood, PROM.gold, 0.35)
        : mix(PROM.bronze, PROM.roseDeep, 0.3),
    curtain: (pane) =>
      closedCurtain(c, pane.x, pane.y, pane.w, pane.h, curtain, 77),
  });
  for (let i = 0; i < 2; i++)
    marbleBlock(c, 1.2, bright, {
      x: x + w / 2,
      y: y + h + 34 + i * 36,
      w: w + 150 + i * 120,
      h: 26,
      top: 12,
      seed: 44 + i,
    });
}

/** A gilt-lipped box of flowers under a window. */
function windowBox(c: Ctx, x: number, y: number, w: number) {
  flowerHeap(c, 1, plain, {
    x,
    y: y + 10,
    w: w * 0.98,
    h: 96,
    n: 84,
    seed: 12,
  });
  boxFront(c, x, y, w);
}
function boxFront(c: Ctx, x: number, y: number, w: number) {
  for (const side of [-1, 1]) boxBracket(c, x + side * w * 0.32, y + 80);
  castShade(c, (g) => g.fillRect(x - w / 2 + 12, y + 74, w, 16), 8);
  boards(c, 1, {
    pts: [
      [x - w / 2 + 12, y + 82],
      [x + w / 2 - 12, y + 82],
      [x + w / 2, y],
      [x - w / 2, y],
    ],
    wide: 28,
    seed: 15,
  });
  castShade(c, (g) => g.fillRect(x - w / 2 + 2, y + 6, w - 4, 7), 4);
  brassRail(c, { x: x - w / 2 - 5, y: y - 6, w: w + 10, h: 13 }, 1.8);
}
/** What holds a window's box up: a gilt bracket on the wall, seen from the front. */
function boxBracket(c: Ctx, x: number, y: number) {
  const outline = () => {
    c.beginPath();
    c.moveTo(x - 13, y);
    c.lineTo(x + 13, y);
    c.quadraticCurveTo(x + 11, y + 32, x + 6, y + 44);
    c.arc(x, y + 49, 8, -0.6, Math.PI + 0.6);
    c.quadraticCurveTo(x - 11, y + 32, x - 13, y);
    c.closePath();
  };
  castShade(
    c,
    (g) => {
      g.translate(9, 7);
      g.fillRect(x - 9, y, 18, 50);
    },
    6,
  );
  const g = c.createLinearGradient(x - 13, 0, x + 13, 0);
  g.addColorStop(0, css(tone(PROM.gold, 0.18)));
  g.addColorStop(1, css(tone(PROM.gold, -0.22)));
  c.fillStyle = g;
  outline();
  c.fill();
  outline();
  inkAt(c, 1, 1.8);
}

/** A cut crystal `tall` high, six-sided: each face its own tone. */
function cutCrystal(c: Ctx, tall: number, col: RGB) {
  const waist = -tall * 0.6,
    tip: [number, number] = [2, -tall];
  const faces: readonly [readonly [number, number][], RGB][] = [
    // The shaft: lit side, front, shaded side.
    [
      [
        [-18, 0],
        [-7, 0],
        [-9, waist + 5],
        [-23, waist],
      ],
      mix(col, PROM.white, 0.72),
    ],
    [
      [
        [-7, 0],
        [9, 0],
        [11, waist + 5],
        [-9, waist + 5],
      ],
      mix(col, PROM.white, 0.28),
    ],
    [
      [
        [9, 0],
        [18, 0],
        [23, waist],
        [11, waist + 5],
      ],
      tone(col, -0.3),
    ],
    // The point, each face a little steeper to the light.
    [[[-23, waist], [-9, waist + 5], tip], mix(col, PROM.white, 0.88)],
    [[[-9, waist + 5], [11, waist + 5], tip], mix(col, PROM.white, 0.5)],
    [[[11, waist + 5], [23, waist], tip], tone(col, -0.16)],
  ];
  for (const [pts, face] of faces) {
    trace(c, pts);
    c.fillStyle = css(face);
    c.fill();
    inkAt(c, 1, 1.1, 0.35);
  }
  trace(c, [[-18, 0], [18, 0], [23, waist], tip, [-23, waist]]);
  inkAt(c, 1, 2);
}

/** Trinket's shelf: jars, cups and crystal, each polished. */
function shinyShelf(c: Ctx, x: number, y: number, w: number) {
  const n = Math.round(w / 64);
  for (let i = 0; i < n; i++) {
    const cx = x - w / 2 + (w * (i + 0.5)) / n,
      k = hash01(i, w);
    c.save();
    c.translate(cx, y - 4);
    if (i % 3 === 0) {
      // A cut crystal.
      const tall = 74 + k * 26;
      cutCrystal(c, tall, PROM.prism[(i + 2) % PROM.prism.length]!);
      glint(c, 12, -tall * 0.8, 13);
    } else
      turned(c, 1, {
        y0: 0,
        y1: -58 - k * 22,
        half: (t) =>
          i % 3 === 1
            ? 9 + 18 * clamp01(t * 1.6 - 0.5) + (t < 0.12 ? 9 : 0)
            : 23 * Math.sin(Math.PI * (0.22 + t * 0.62)),
        side: 1,
        seed: i,
        haze: plain,
        base:
          i % 3 === 1 ? PROM.gold : mix(PROM.curtains[i % 6], PROM.white, 0.2),
        at: (u, _t, col) =>
          mix(col, PROM.white, 0.8 * clamp01(1.6 - Math.abs(u - 0.4) / 0.08)),
      });
    c.restore();
  }
  boxFront(c, x, y, w);
}
