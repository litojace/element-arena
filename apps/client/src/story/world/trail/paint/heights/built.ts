/** The Heights' small things the comic hasn't painted, in its own light. */
import {
  bloom,
  css,
  ink,
  pen,
  rng,
  trace,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import {
  duskShade,
  form,
  solid,
} from "../../../../comic/scenery/paint/heights-form";
import { crook } from "../../../../comic/scenery/paint/heights-pasture";
import { fence } from "../../../../comic/scenery/paint/heights-field";
import {
  DUSK,
  HEIGHTS,
  type Cloth,
} from "../../../../comic/scenery/paint/heights-light";
import { pillow } from "../../../../comic/scenery/paint/heights-cushions";
import { post } from "../../../../comic/scenery/paint/heights-town";
import { drawComic } from "../comic-prop";
import type { Stand } from "../stand";
import { HEIGHTS_SHAPES } from "./shapes";

/** The crook, in the comic painter's own units, and the lean it rests at. */
const CROOK = {
  box: { x: -16, y: -240, w: 78, h: 244 },
  h: 236,
  lean: 52,
} as const;
/** The fence, whose west end the crook leans on, and the crook's foot. */
const FENCE = { x: 8, w: 112, h: 34 } as const;
const CROOK_FOOT = { x: -54, down: 8, size: 0.35 } as const;

/** A run of the Sheep Field's fence, the shepherd's crook leant on it. */
export function pasture(c: Ctx, s: Stand) {
  const line = {
    x: s.x + FENCE.x * s.k,
    y: s.y,
    rx: (FENCE.w / 2 - 3) * s.k,
    ry: 0,
    depth: 0,
    seed: s.seed,
  };
  const spots = [-1, -0.5, 0, 0.5, 1].map((u) => [u, 0] as const);
  fence(c, line, spots, FENCE.h * s.k, DUSK);
  const x = s.x + CROOK_FOOT.x * s.k,
    y = s.y + CROOK_FOOT.down * s.k,
    k = CROOK_FOOT.size * s.k;
  duskShade(
    c,
    (shade) => {
      shade.beginPath();
      shade.ellipse(x + 5 * s.k, y, 10 * s.k, 2.6 * s.k, 0, 0, Math.PI * 2);
      shade.fill();
    },
    2,
  );
  const { box } = CROOK;
  drawComic(
    c,
    { box, paint: (own) => crook(own, 0, 0, CROOK.h, CROOK.lean, DUSK) },
    { ...s, x: x + (box.x + box.w / 2) * k, y: y + (box.y + box.h) * k },
    box.w * k,
    DUSK.haze,
  );
}

/** A mooring post, a rope made fast round it. */
export function bollard(c: Ctx, s: Stand) {
  const { w, h } = HEIGHTS_SHAPES.bollard;
  post(c, s.x, s.y, h * s.k, w * 0.8 * s.k, DUSK);
  for (let i = 0; i < 3; i++) {
    c.beginPath();
    c.ellipse(
      s.x,
      s.y - (13 + i * 4.4) * s.k,
      w * 0.48 * s.k,
      2.6 * s.k,
      0,
      0,
      Math.PI,
    );
    ink(c, 4.4, 0.7);
    c.lineWidth = pen(2.8);
    c.strokeStyle = css(HEIGHTS.rope);
    c.stroke();
  }
}

/** Amethysts grown up through the turf, no two clusters alike. */
export function crystals(c: Ctx, s: Stand) {
  const r = rng(s.seed + 5);
  bloom(c, s.x, s.y - 14 * s.k, 34 * s.k, 26 * s.k, HEIGHTS.crystal, 0.4);
  const n = 5;
  const shards = Array.from({ length: n }, (_, i) => {
    const u = i - (n - 1) / 2;
    return {
      u,
      lean: u * (0.17 + r() * 0.08),
      h: (41 - Math.abs(u) * 11 - r() * 7) * s.k,
      w: (5.4 + r() * 2.4) * s.k,
    };
  }).sort((a, b) => Math.abs(b.u) - Math.abs(a.u));
  for (const { u, lean, h, w } of shards) {
    const x = s.x + u * 7.5 * s.k;
    const at = (up: number, side: number): [number, number] => [
      x + Math.sin(lean) * up + Math.cos(lean) * side,
      s.y - Math.cos(lean) * up + Math.sin(lean) * side,
    ];
    const outline = [
      at(0, -w * 0.75),
      at(h * 0.74, -w),
      at(h, 0),
      at(h * 0.74, w),
      at(0, w * 0.75),
    ];
    solid(c, outline, HEIGHTS.crystal, DUSK, { line: 0, grain: 0.2 });
    // The face away from the sun.
    trace(c, [at(0, 0), at(h, 0), at(h * 0.74, w), at(0, w * 0.75)]);
    c.fillStyle = css(HEIGHTS.plum, 0.6);
    c.fill();
    trace(c, outline);
    ink(c, 1.7, 0.75);
  }
}

/** The Observatory's star globe: gold rings round a small dark sky. */
export function starGlobe(c: Ctx, s: Stand) {
  const k = s.k;
  const R = 27 * k,
    cy = s.y - 61 * k;
  // A marble foot, wider at the ground.
  const foot = [
    [-19, 0],
    [-15, -7],
    [-7, -10],
    [-6, -34],
    [6, -34],
    [7, -10],
    [15, -7],
    [19, 0],
  ].map(([x, y]) => [s.x + x * k, s.y + y * k] as const);
  solid(c, foot, HEIGHTS.marble, DUSK, { line: 1.8, grain: 0.4 });
  const ring = (rx: number, ry: number, turn: number, from = 0, to = 2) => {
    c.beginPath();
    c.ellipse(s.x, cy, rx, ry, turn, from * Math.PI, to * Math.PI);
    ink(c, 5.4, 0.85);
    c.lineWidth = pen(3.4);
    c.strokeStyle = css(HEIGHTS.gold);
    c.stroke();
  };
  // Each tilted ring passes behind the globe, then in front of it.
  ring(R, R * 0.3, -0.42, 1, 2);
  form(
    c,
    (p) => {
      p.beginPath();
      p.arc(s.x, cy, R * 0.62, 0, Math.PI * 2);
    },
    { x: s.x - R * 0.62, y: cy - R * 0.62, w: R * 1.24, h: R * 1.24 },
    HEIGHTS.plumDeep,
    DUSK,
    {
      line: 1.7,
      grain: 0.2,
      pattern: (p) => {
        const r = rng(9);
        p.fillStyle = css(HEIGHTS.goldLit);
        for (let i = 0; i < 11; i++) {
          p.beginPath();
          p.arc(
            s.x + (r() - 0.5) * R * 1.05,
            cy + (r() - 0.5) * R * 1.05,
            (0.8 + r() * 0.9) * k,
            0,
            Math.PI * 2,
          );
          p.fill();
        }
      },
    },
  );
  ring(R, R * 0.3, -0.42, 0, 1);
  ring(R, R, 0);
}

/** Astrabun's mortar, mochi in it, its mallet stood by. */
export function mortar(c: Ctx, s: Stand) {
  const k = s.k;
  // The mallet leans behind: its handle, then its head at the top.
  c.save();
  c.translate(s.x + 17 * k, s.y - 4 * k);
  c.rotate(0.24);
  post(c, 0, 0, 54 * k, 5 * k, DUSK);
  form(
    c,
    (p) => {
      p.beginPath();
      p.roundRect(-16 * k, -64 * k, 32 * k, 16 * k, 4 * k);
    },
    { x: -16 * k, y: -64 * k, w: 32 * k, h: 16 * k },
    HEIGHTS.woodLit,
    DUSK,
    { line: 1.8, grain: 0.8, wood: 0 },
  );
  c.restore();
  // A waisted tub cut from one log.
  const x = s.x - 5 * k,
    top = s.y - 33 * k;
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(x - 23 * k, top);
      p.quadraticCurveTo(x - 20 * k, s.y - 15 * k, x - 15 * k, s.y - 11 * k);
      p.lineTo(x - 19 * k, s.y - 1 * k);
      p.quadraticCurveTo(x, s.y + 5 * k, x + 19 * k, s.y - 1 * k);
      p.lineTo(x + 15 * k, s.y - 11 * k);
      p.quadraticCurveTo(x + 20 * k, s.y - 15 * k, x + 23 * k, top);
      p.closePath();
    },
    { x: x - 23 * k, y: top, w: 46 * k, h: 37 * k },
    HEIGHTS.wood,
    DUSK,
    { line: 1.8, grain: 0.9, wood: "upright" },
  );
  const oval = (dy: number, rx: number, ry: number, col = HEIGHTS.woodLit) =>
    form(
      c,
      (p) => {
        p.beginPath();
        p.ellipse(x, top + dy * k, rx * k, ry * k, 0, 0, Math.PI * 2);
      },
      { x: x - rx * k, y: top + (dy - ry) * k, w: rx * 2 * k, h: ry * 2 * k },
      col,
      DUSK,
      { line: 1.6, grain: 0.3, round: 0.6 },
    );
  oval(0, 23, 7);
  oval(-1.5, 17, 6.4, HEIGHTS.cream);
}

/** Cushions fallen from the Nest, heaped. */
export function pillows(c: Ctx, s: Stand) {
  const cloth = Object.keys(HEIGHTS.cloth) as Cloth[];
  const heap = [
    [-21, -15, 48, 30, -0.1],
    [22, -14, 48, 29, 0.12],
    [0, -38, 46, 28, -0.06],
  ] as const;
  heap.forEach(([dx, dy, w, h, turn], i) => {
    c.save();
    c.translate(s.x + dx * s.k, s.y + dy * s.k);
    c.rotate(turn);
    const col = HEIGHTS.cloth[cloth[(s.seed + i * 2) % cloth.length]];
    pillow(c, w * s.k, h * s.k, col, DUSK, 0);
    c.restore();
  });
}
