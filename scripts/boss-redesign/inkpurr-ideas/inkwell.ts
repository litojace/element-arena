// B: the cat in the inkwell. A round porcelain well far too small for it: it
// swells over the gold rim on its elbows, the lid worn as a tilted hat.
import {
  dot,
  line,
  linear,
  type Ctx,
} from "../../../apps/client/src/boss-redesign/kit/brush";
import {
  clamp,
  smooth,
  type Rgb,
} from "../../../apps/client/src/boss-redesign/kit/color";
import { blend, tones } from "../../../apps/client/src/boss-redesign/kit/solid";
import { vec, viewAt } from "../../../apps/client/src/boss-redesign/kit/view";
import { LINE, paintCrescent, paintDrop } from "./features";
import { ball, curve, flow, hose, limb, mirrored, type Field } from "./field";
import { HEAD, earLight, paintFace } from "./head";
import { paintField, type Hit } from "./march";
import { outlined } from "./piece";
import { wetInk } from "./wet-ink";

const FRONT = viewAt(0, 0);
const CLAY = tones(["#5b5f9c", "#8f97cf", "#c9cdec", "#f3efe9", "#fffdf6"]),
  GOLD = tones(["#6b3206", "#b06a0e", "#eaa523", "#ffd75c", "#fff6c4"]),
  COBALT: Rgb = [38, 58, 168];

/** A ring round the upright axis at height `y`. */
const ring =
  (y: number, radius: number, thick: number, tall = thick): Field =>
  (px, py, pz) =>
    ball(vec(0, 0, 0), vec(thick, tall, thick))(
      Math.hypot(px, pz) - radius,
      py - y,
      0,
    );
const RIM_Y = 92;
const well: Field = flow([
  [ball(vec(0, 48, 0), vec(90, 46, 84)), 0.1],
  [ring(84, 58, 9, 10), 14],
]);
const rimGold = ring(RIM_Y, 64, 7.5),
  footGold = ring(5, 56, 7, 6);
const pot: Field = flow([
  [well, 0.1],
  [rimGold, 1],
  [footGold, 1],
]);

const paw: Field = flow([
  [limb(vec(58, 118, 38), vec(56, 106, 66), 15, 16), 0.1],
  [limb(vec(56, 106, 66), vec(48, 90, 82), 16, 17), 8],
  [ball(vec(46, 84, 85), vec(20, 18, 15)), 9],
]);
/** Ink that has run over the rim and down the glaze. */
const run = (
  x: number,
  z: number,
  down: number,
  r: number,
): [Field, number][] => [
  [limb(vec(x, 98, z * 0.82), vec(x * 1.1, down, z), r + 2, r), 9],
  [ball(vec(x * 1.1, down, z), vec(r * 1.3, r * 1.6, r * 1.2)), 4],
];
const BODY: Field = flow([
  [ball(vec(0, 114, 2), vec(88, 18, 66)), 0.1],
  [ball(vec(0, 124, 4), vec(64, 30, 52)), 16],
  ...HEAD,
  ...run(6, 80, 78, 4.4),
  ...run(-16, 78, 86, 3.2),
]);
const TAIL = curve(
  [
    { ...vec(56, 104, -40), r: 19 },
    { ...vec(112, 100, -46), r: 17 },
    { ...vec(144, 128, -42), r: 14 },
    { ...vec(136, 166, -38), r: 11 },
    { ...vec(128, 192, -36), r: 8 },
    { ...vec(140, 212, -36), r: 4.8 },
  ],
  5,
);
const tail = hose(TAIL, 5);

/** What is painted on the well: a night of crescents over a band of clouds. */
function porcelain() {
  const c = document.createElement("canvas"),
    k = 8,
    w = 300,
    h = 100;
  c.width = w * k;
  c.height = h * k;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.setTransform(k, 0, 0, k, (w * k) / 2, 0);
  ctx.strokeStyle = ctx.fillStyle = "#000";
  ctx.lineCap = "round";
  const curl = (x: number, y: number, s: number, flip = 1) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s * flip, s);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-20, 8);
    ctx.bezierCurveTo(-24, -4, -8, -8, -6, 2);
    ctx.moveTo(-9, -4);
    ctx.bezierCurveTo(-8, -18, 14, -18, 13, -3);
    ctx.bezierCurveTo(12, 5, 2, 4, 3, -2);
    ctx.moveTo(12, -8);
    ctx.bezierCurveTo(22, -12, 28, 0, 20, 8);
    ctx.lineTo(-20, 8);
    ctx.stroke();
    ctx.restore();
  };
  for (const x of [-150, -75, 75, 150]) curl(x, 66, 0.95, x > 0 ? -1 : 1);
  for (const x of [-112, 112]) curl(x, 48, 0.7);
  // The big moon in the middle, with rays of stars.
  ctx.beginPath();
  ctx.arc(0, 50, 19, -0.75, 0.75, true);
  ctx.arc(10, 50, 13.8, 1.3, -1.3, false);
  ctx.fill();
  for (const [x, y, r] of [
    [28, 38, 5],
    [-34, 46, 4],
    [36, 62, 3.4],
    [-28, 66, 3],
  ]) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2,
        q = i % 2 ? r * 0.35 : r * 1.4;
      ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    ctx.fill();
  }
  for (const y of [84, 88.5]) {
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-160, y);
    ctx.lineTo(160, y);
    ctx.stroke();
  }
  const { data } = ctx.getImageData(0, 0, c.width, c.height);
  /** How much cobalt lies at an angle round the well and a height. */
  return (turn: number, y: number) => {
    const i = Math.round((turn * 84 + w / 2) * k),
      j = Math.round((96 - y) * k);
    return i < 0 || j < 0 || i >= c.width || j >= c.height
      ? 0
      : data[(j * c.width + i) * 4 + 3] / 255;
  };
}
const LIGHT = { x: -0.46, y: 0.74, z: 0.49 };
const litBy = ({ seen }: Hit) => {
  const d = clamp(
      0.5 + 0.5 * (seen.x * LIGHT.x + seen.y * LIGHT.y + seen.z * LIGHT.z),
    ),
    hl = Math.hypot(LIGHT.x, LIGHT.y, LIGHT.z + 1),
    h = clamp(
      (seen.x * LIGHT.x + seen.y * LIGHT.y + seen.z * (LIGHT.z + 1)) / hl,
    );
  return { d, h };
};
const goldAt = (hit: Hit): Rgb => {
  const { d, h } = litBy(hit),
    band = 0.5 + 0.5 * Math.sin(hit.seen.y * 7 + hit.seen.x * 3);
  return blend(
    GOLD(d ** 1.6 * 0.8 + band * 0.16),
    [255, 253, 235],
    smooth(0.96, 0.99, h),
  );
};
function clayAt(hit: Hit, painted: number, shadow: number): Rgb {
  const { d, h } = litBy(hit),
    edge = 1 - clamp(hit.seen.z);
  let c = CLAY(d ** 1.4 * (1 - shadow * 0.55));
  c = blend(c, blend(COBALT, [16, 20, 84], 1 - d), painted * 0.9);
  // The violet yard along its far side, and the glaze's own shine.
  c = blend(c, [150, 130, 235], smooth(0.55, 1, edge) * 0.55);
  return blend(c, [255, 255, 255], smooth(0.984, 0.992, h) * 0.95);
}

/** The lid, as it sits on its head. */
const LID = { x: 14, y: 208, z: 10, turn: 0.3 };
const inLid = (x: number, y: number, z: number) => {
  const c = Math.cos(LID.turn),
    s = Math.sin(LID.turn),
    dx = x - LID.x,
    dy = y - LID.y;
  return vec(dx * c - dy * s, dx * s + dy * c, z - LID.z);
};
const lidDome = ball(vec(0, 2, 0), vec(39, 17, 37)),
  lidRim = ring(-2, 38, 5, 4.4),
  lidKnob = ball(vec(0, 24, 0), vec(7.5, 8, 7.5));
const lidLocal = flow([
  [lidDome, 0.1],
  [lidRim, 1],
  [lidKnob, 3],
]);
const lid: Field = (x, y, z) => {
  const p = inLid(x, y, z);
  return lidLocal(p.x, p.y, p.z);
};

function paintFloor(ctx: Ctx) {
  ctx.save();
  ctx.scale(1, 0.33);
  const g = ctx.createRadialGradient(10, 10, 50, 10, 10, 128);
  g.addColorStop(0, "rgba(12,5,31,0.75)");
  g.addColorStop(1, "rgba(12,5,31,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(10, 10, 128, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  const pool = new Path2D();
  for (let i = 0; i <= 80; i++) {
    const a = (i / 80) * Math.PI * 2,
      r = 1 + 0.1 * Math.sin(a * 3 + 1) + 0.06 * Math.sin(a * 5);
    pool.lineTo(-58 + Math.cos(a) * 62 * r, 17 + Math.sin(a) * 15 * r);
  }
  pool.closePath();
  line(ctx, pool, LINE, 4.6);
  ctx.fillStyle = linear(ctx, { x: 0, y: 6 }, { x: 0, y: 30 }, [
    [0, "#1a0c45"],
    [1, "#43279a"],
  ]);
  ctx.fill(pool);
  ctx.save();
  ctx.clip(pool);
  line(ctx, pool, "rgba(160,140,255,0.75)", 3.2);
  ctx.restore();
  dot(ctx, -88, 17, 10, 2, "rgba(240,235,255,0.8)", -0.1);
  // One more drop on its way there.
  paintDrop(ctx, { x: -108, y: -34 }, 4.6, 1.5);
}

export function paintInkwell(ctx: Ctx) {
  const at = (x: number, y: number, z: number) => FRONT.at(vec(x, y, z)),
    paint = porcelain();
  paintFloor(ctx);
  outlined(ctx, 2.4, (c) =>
    paintField(c, tail, FRONT, (hit) => wetInk(hit, undefined)),
  );
  paintCrescent(ctx, at(135, 242, -36), 26, -2.5, 3.9);
  for (const [x, y, r] of [
    [162, 196, 4.2],
    [108, 216, 3.2],
  ])
    paintDrop(ctx, at(x, y, -34), r, 1.3, true);
  outlined(ctx, 2.4, (c) =>
    paintField(c, pot, FRONT, (hit) => {
      const { x, y, z } = hit.p,
        w = well(x, y, z);
      if (rimGold(x, y, z) < w || footGold(x, y, z) < w) return goldAt(hit);
      // The ink that hangs over it keeps the light off.
      return clayAt(hit, paint(Math.atan2(x, z), y), smooth(56, 88, y));
    }),
  );
  outlined(ctx, 2.4, (c) =>
    paintField(c, BODY, FRONT, (hit) => earLight(hit, wetInk(hit, undefined))),
  );
  for (const side of [-1, 1])
    outlined(
      ctx,
      2.4,
      (c) =>
        paintField(c, side > 0 ? paw : mirrored(paw), FRONT, (hit) =>
          wetInk(hit, undefined),
        ),
      { ...at(57 * side, 130, 38), r: 25 },
    );
  outlined(ctx, 2.4, (c) =>
    paintField(c, lid, FRONT, (hit) => {
      const p = inLid(hit.p.x, hit.p.y, hit.p.z),
        dome = lidDome(p.x, p.y, p.z);
      if (lidRim(p.x, p.y, p.z) < dome || lidKnob(p.x, p.y, p.z) < dome)
        return goldAt(hit);
      const r = Math.hypot(p.x, p.z);
      return clayAt(
        hit,
        Math.abs(r - 27) < 1.2 || Math.abs(r - 23.5) < 0.6 ? 1 : 0,
        0,
      );
    }),
  );
  paintFace(ctx, FRONT);
}
