/**
 * The Mirror Garden's gate from the road (chapter 5): marble piers and gilt
 * leaves standing open in a tall hedge, and right behind them the Glare, a
 * wall of white from hedge to hedge that nobody walks through. Over the
 * garden's own sky (mirror-garden-far).
 */
import { FRAME } from "../vale-frame";
import { brass, sunRelief } from "./brass";
import {
  bloom,
  castShade,
  clamp01,
  css,
  fbm,
  mix,
  texture,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { gardenMirror, gravelAt, petals, topiary } from "./mirror-garden-parts";
import { marbleBlock } from "./promenade-marble";
import { PROM } from "./promenade-palette";
import { flowerHeap, hedgeFill } from "./promenade-planting";
import { inkAt } from "./promenade-view";

const plain = (col: RGB) => col;
/** The opening in the hedge, and where everything stands. */
const GATE = { x0: 1960, x1: 2620, top: 210, foot: 676 } as const;
const PIER = { w: 104, h: 410 } as const;
const MID = (GATE.x0 + GATE.x1) / 2;

const at = (c: Ctx, x: number, y: number, k: number, draw: () => void) => {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  draw();
  c.restore();
};

/** What the light does to the ground: blinding at the gate, thinning out. */
const lightOn = (x: number, y: number) => {
  const deep = (y - GATE.foot) / (FRAME.h - GATE.foot);
  const half = (GATE.x1 - GATE.x0) / 2 + deep * 330;
  const across = clamp01((half - Math.abs(x - MID)) / 70);
  return across * clamp01(1.05 - deep * 0.95);
};

function road(c: Ctx) {
  texture(
    c,
    0,
    GATE.foot - 20,
    FRAME.w,
    FRAME.h - GATE.foot + 20,
    1.5,
    (x, y) => {
      const s = (y - 504) / 234;
      const col = gravelAt((x - MID) / s, 900 / s, s);
      return [...mix(col, PROM.white, 0.86 * lightOn(x, y)), 255];
    },
  );
}

/** The wall of light itself, with two mirrors half lost in it. */
function wallOfLight(c: Ctx) {
  const { x0, x1, foot } = GATE;
  c.save();
  c.beginPath();
  c.rect(x0, 0, x1 - x0, foot + 6);
  c.clip();
  const g = c.createLinearGradient(0, 196, 0, foot);
  g.addColorStop(0, css(PROM.white, 0));
  g.addColorStop(0.22, css(PROM.white, 0.86));
  g.addColorStop(0.4, css(PROM.white, 1));
  g.addColorStop(1, css(PROM.white, 1));
  c.fillStyle = g;
  c.fillRect(x0, 0, x1 - x0, foot + 6);
  const lost = (col: RGB) => mix(col, PROM.white, 0.8);
  c.globalAlpha = 0.7;
  at(c, MID - 130, foot - 26, 0.56, () =>
    gardenMirror(c, 0.56, lost, { turn: 1, seed: 560 }),
  );
  at(c, MID + 160, foot - 40, 0.46, () =>
    gardenMirror(c, 0.46, lost, { turn: -1, seed: 561 }),
  );
  c.globalAlpha = 1;
  // It hangs in the air as dust does, in slow upright folds.
  texture(c, x0, 250, x1 - x0, foot - 244, 3, (x, y) => {
    const fold = fbm(x / 46, y / 420, 563, 3);
    const down = clamp01((y - 250) / 120);
    return [...PROM.glareHaze, 150 * down * clamp01((fold - 0.46) * 3.4)];
  });
  c.restore();
}

/** One tall hedge beside the gate, its cut end lit by what stands there. */
function hedge(c: Ctx, side: -1 | 1) {
  const inner = side < 0 ? GATE.x0 - PIER.w * 0.5 : GATE.x1 + PIER.w * 0.5,
    outer = side < 0 ? -20 : FRAME.w + 20;
  const foot = GATE.foot - 6,
    top = GATE.top + 96;
  castShade(
    c,
    (g) =>
      g.fillRect(Math.min(inner, outer), foot - 6, Math.abs(outer - inner), 24),
    12,
  );
  for (const [y0, y1, seed, k] of [
    [foot, top, 570, 0],
    [top + 40, top - 14, 574, 0.12],
  ] as const)
    hedgeFill(c, 1, (col) => tone(col, k), {
      pts: [
        [inner, y0],
        [inner, y1],
        [outer, y1],
        [outer, y0],
      ],
      side: -side,
      seed: seed + side,
      leaf: 12,
      tan: side > 0,
    });
}

/** A marble pier with a gilt ball on it. */
function pier(c: Ctx, x: number) {
  const y = GATE.foot + 10;
  marbleBlock(c, 1, plain, { x, y, w: PIER.w + 34, h: 40, top: 8, seed: 580 });
  marbleBlock(c, 1, plain, {
    x,
    y: y - 46,
    w: PIER.w,
    h: PIER.h,
    top: 0,
    seed: 581,
  });
  marbleBlock(c, 1, plain, {
    x,
    y: y - 44 - PIER.h,
    w: PIER.w + 30,
    h: 28,
    top: 10,
    seed: 582,
  });
  const cy = y - 44 - PIER.h - 28 - 48;
  const g = c.createRadialGradient(x - 14, cy - 16, 3, x, cy, 42);
  g.addColorStop(0, css(mix(PROM.goldLit, PROM.white, 0.6)));
  g.addColorStop(0.5, css(PROM.gold));
  g.addColorStop(1, css(PROM.goldShade));
  c.beginPath();
  c.arc(x, cy, 40, 0, Math.PI * 2);
  c.fillStyle = g;
  c.fill();
  inkAt(c, 1, 2.2);
}

/** A gate leaf folded back against the hedge: gilt bars, a half sun. */
function leaf(c: Ctx, side: -1 | 1) {
  const hinge = side < 0 ? GATE.x0 - PIER.w * 0.5 : GATE.x1 + PIER.w * 0.5;
  const wide = 236,
    foot = GATE.foot + 6;
  const high = (u: number) => 300 - 74 * u ** 2;
  const px = (u: number) => hinge + side * u * wide;
  const bar = (pts: readonly (readonly [number, number])[], facing: number) => {
    trace(c, pts);
    c.fillStyle = css(brass(facing));
    c.fill();
    inkAt(c, 1, 1.5);
  };
  castShade(
    c,
    (g) => g.fillRect(Math.min(px(0.05), px(1.05)), foot - 4, wide, 12),
    7,
  );
  for (let i = 1; i <= 7; i++) {
    const u = i / 7,
      x = px(u),
      top = foot - 14 - high(u);
    bar(
      [
        [x - 4.5, foot - 14],
        [x + 4.5, foot - 14],
        [x + 4.5, top],
        [x, top - 26],
        [x - 4.5, top],
      ],
      i % 2 ? 0.3 : 0,
    );
  }
  for (const [up, thick] of [
    [14, 13],
    [150, 11],
  ])
    bar(
      [
        [px(0), foot - up],
        [px(1.03), foot - up],
        [px(1.03), foot - up - thick],
        [px(0), foot - up - thick],
      ],
      0.5,
    );
  // The top rail follows the bars down.
  const rail: [number, number][] = [];
  for (let i = 0; i <= 10; i++)
    rail.push([px(i / 10), foot - 14 - high(i / 10) + 18]);
  for (let i = 10; i >= 0; i--)
    rail.push([px(i / 10), foot - 14 - high(i / 10) + 30]);
  bar(rail, 0.6);
  sunRelief(c, 1, plain, { x: px(0.5), y: foot - 162, r: 62 });
}

export function gardenGate(c: Ctx) {
  road(c);
  wallOfLight(c);
  for (const side of [-1, 1] as const) hedge(c, side);
  for (const x of [760, 1000, 1240, 1480, 3010, 3230])
    flowerHeap(c, 1, plain, { x, y: 706, w: 226, h: 58, n: 52, seed: 590 + x });
  for (const [x, h, i] of [
    [1560, 250, 0],
    [3070, 260, 1],
  ])
    at(c, x, 722, 1, () => {
      castShade(c, (g) => {
        g.beginPath();
        g.ellipse(0, 4, 74, 12, 0, 0, Math.PI * 2);
        g.fill();
      });
      topiary(c, 1, (col) => tone(col, 0.16), {
        shape: i ? "cone" : "balls",
        h,
        side: i ? -1 : 1,
        seed: 600 + i,
      });
    });
  for (const side of [-1, 1] as const) leaf(c, side);
  pier(c, GATE.x0 - PIER.w * 0.5);
  pier(c, GATE.x1 + PIER.w * 0.5);
  // It spills over the piers' inner edges and lies on the road.
  bloom(c, MID, 430, 520, 380, PROM.white, 0.5);
  bloom(c, MID, GATE.foot + 30, 560, 90, PROM.white, 0.6);
  petals(c, { x: 620, y: 730, w: 1100, h: 130, n: 40, seed: 610 });
}
