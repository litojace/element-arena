/**
 * The Promenade close to: a glasshouse's doorstep, a lamp post, the photo
 * spot. Each is cut to its box in the frame and laid over the boulevard out
 * of focus.
 */
import { PROMENADE_BOXES } from "../promenade-places";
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
import { marbleBlock, turned } from "./promenade-marble";
import { PROM } from "./promenade-palette";
import { flowerHeap, pottedPalm } from "./promenade-planting";
import {
  LAMP_GLOBE,
  TAU,
  glint,
  lampPost,
  photoFrame,
  sunburst,
} from "./promenade-props";
import { boards } from "./promenade-stall";
import { inkAt } from "./promenade-view";

const plain = (col: RGB) => col;
/** Marble in full light, its veins nearly washed out. */
const bright = (col: RGB) => mix(col, PROM.marbleLit, 0.42);

export const CLOSE_LAMP = { x: 170, foot: 760, k: 1.22 } as const;
export function closeLamp(c: Ctx) {
  const { x, foot, k } = CLOSE_LAMP;
  castShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x + 16, foot + 6, 96, 13, 0, 0, TAU);
      g.fill();
    },
    12,
  );
  c.save();
  c.translate(x, foot);
  c.scale(k, k);
  lampPost(c, k, plain, { side: 1, on: true, seed: 3 });
  c.restore();
}
export function lampGlow(c: Ctx) {
  const x = PROMENADE_BOXES.lamp.x + CLOSE_LAMP.x - PROMENADE_BOXES.lampGlow.x,
    y =
      PROMENADE_BOXES.lamp.y +
      CLOSE_LAMP.foot -
      LAMP_GLOBE * CLOSE_LAMP.k -
      PROMENADE_BOXES.lampGlow.y;
  const g = c.createRadialGradient(x, y, 20, x, y, 240);
  g.addColorStop(0, "rgba(255,247,206,0.85)");
  g.addColorStop(0.3, "rgba(255,226,150,0.42)");
  g.addColorStop(1, "rgba(255,206,110,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, PROMENADE_BOXES.lampGlow.w, PROMENADE_BOXES.lampGlow.h);
}

export function photoSpot(c: Ctx) {
  const k = 1.12;
  castShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(430, 536, 410, 16, 0, 0, TAU);
      g.fill();
    },
    12,
  );
  c.save();
  c.translate(430, 536);
  c.scale(k, k);
  photoFrame(c, k, plain);
  for (const [x, y] of [
    [-268, -300],
    [262, -160],
  ])
    glint(c, x, y, 20);
  c.restore();
}

/** Whose doorstep: Madame Sunny's flowers, or Trinket's shiny things. */
export type Doorstep = "sunny" | "trinket";
const DOOR = { x: 1510, w: 360, top: 118, step: 742 } as const;

/** A glasshouse's front filling the frame, its door, step and window box. */
export const doorstep = (whose: Doorstep) => (c: Ctx) => {
  const curtain = whose === "sunny" ? PROM.curtains[1] : PROM.curtains[3];
  const { w, h } = { w: 3600, h: 900 };
  // The pavement before the house.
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
  front(c, curtain, w);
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

/** The wall of panes either side of the door: dwarf wall, glass, curtains. */
function front(c: Ctx, curtain: RGB, w: number) {
  const sill = 566,
    foot = 746,
    head = 150,
    pane = 214;
  c.fillStyle = css(PROM.marble);
  c.fillRect(0, 0, w, foot);
  for (let i = -1; i * pane < w; i++) {
    const x0 = i * pane + 34 + 13,
      x1 = (i + 1) * pane + 34 - 13;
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
    sunburst(c, 1, plain, (x0 + x1) / 2, 124, 44);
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

/** The door: gilt-framed, curtained like the rest, two steps before it. */
function door(c: Ctx, curtain: RGB, whose: Doorstep) {
  const { x, w, top, step } = DOOR;
  const mid = x + w / 2;
  // Its marble surround and round head.
  c.beginPath();
  c.moveTo(x - 44, step);
  c.lineTo(x - 44, top + w / 2);
  c.arc(mid, top + w / 2, w / 2 + 44, Math.PI, 0);
  c.lineTo(x + w + 44, step);
  c.closePath();
  const g = c.createLinearGradient(x - 44, 0, x + w + 44, 0);
  g.addColorStop(0, css(PROM.marbleLit));
  g.addColorStop(1, css(tone(PROM.marbleMid, -0.05)));
  c.fillStyle = g;
  c.fill();
  inkAt(c, 1, 2.6);
  sunburst(c, 1, plain, mid, top + w / 2 - 2, w / 2 + 8);
  c.fillStyle = css(PROM.gold);
  c.fillRect(x - 4, top + w / 2, w + 8, 14);
  boards(c, 1, {
    pts: [
      [x, step],
      [x + w, step],
      [x + w, top + w / 2 + 14],
      [x, top + w / 2 + 14],
    ],
    wide: 46,
    upright: true,
    col:
      whose === "sunny"
        ? mix(PROM.wood, PROM.gold, 0.35)
        : mix(PROM.bronze, PROM.roseDeep, 0.3),
    seed: 41,
  });
  closedCurtain(c, x + 52, top + w / 2 + 52, w - 104, 190, curtain, 77);
  // Panels below the glass, a bell pull, a knob.
  c.beginPath();
  c.rect(x + 52, step - 132, w - 104, 92);
  c.fillStyle = css(tone(PROM.woodDeep, 0.12), 0.5);
  c.fill();
  inkAt(c, 1, 2);
  c.beginPath();
  c.arc(x + w - 30, step - 186, 13, 0, TAU);
  c.fillStyle = css(PROM.goldLit);
  c.fill();
  inkAt(c, 1, 2);
  for (let i = 0; i < 2; i++)
    marbleBlock(c, 1.2, bright, {
      x: mid,
      y: step + 34 + i * 36,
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
  c.fillStyle = css(PROM.gold);
  c.fillRect(x - w / 2 - 5, y - 6, w + 10, 13);
  c.beginPath();
  c.rect(x - w / 2 - 5, y - 6, w + 10, 13);
  inkAt(c, 1, 1.8);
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
      const cut: [number, number][] = [
        [-18, 0],
        [18, 0],
        [23, -tall * 0.6],
        [0, -tall],
        [-23, -tall * 0.6],
      ];
      trace(c, cut);
      c.fillStyle = css(
        mix(PROM.prism[(i + 2) % PROM.prism.length], PROM.white, 0.25),
      );
      c.fill();
      inkAt(c, 1, 2);
      trace(c, [
        [-18, 0],
        [-6, 0],
        [-8, -tall * 0.62],
        [0, -tall],
        [-23, -tall * 0.6],
      ]);
      c.fillStyle = css(PROM.white, 0.5);
      c.fill();
      inkAt(c, 1, 1.4, 0.5);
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
          Math.abs(u - 0.4) < 0.12 ? mix(col, PROM.white, 0.8) : col,
      });
    c.restore();
  }
  boxFront(c, x, y, w);
}
