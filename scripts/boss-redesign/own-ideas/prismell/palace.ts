// A: the snail that built itself a palace. Its shell winds up like a stair of
// the Sun Atrium: cream marble, arched windows of stained glass, gold at every
// seam and a sun on top.
import {
  inside,
  line,
  radial,
  type Ctx,
} from "../../../../apps/client/src/boss-redesign/kit/brush";
import {
  clamp,
  rgb,
  smooth,
  type Rgb,
} from "../../../../apps/client/src/boss-redesign/kit/color";
import {
  blend,
  tones,
} from "../../../../apps/client/src/boss-redesign/kit/solid";
import { vec } from "../../../../apps/client/src/boss-redesign/kit/view";
import {
  ball,
  curve,
  flow,
  limb,
  tube,
  type Field,
} from "../../inkpurr-ideas/field";
import type { Hit } from "../../inkpurr-ideas/march";
import { blush, paintEye, paintMouth } from "../shared/face";
import { added, finished, metal, type Lit } from "../shared/light";
import {
  at,
  contactShadow,
  heartOf,
  paintPart,
  shine,
  sparkle,
} from "../shared/paint";
import { winding } from "../shared/spiral";
import { bodyOf, EYES, HEAD, LINE, paintSkin } from "./snail";

const MARBLE = tones(["#8a6a72", "#c39f8e", "#ecd6b4", "#fff4dc", "#fffdf4"]),
  GOLD = tones(["#6a3206", "#b56c10", "#eda726", "#ffd95e", "#fff7c8"]);
const LEAD = rgb("#7a430c");
/** Its windows, in the order of the rainbow: deep glass, then lit glass. */
const GLASS: [Rgb, Rgb][] = [
  ["#d23a7c", "#ff9cc4"],
  ["#e8791f", "#ffc46a"],
  ["#d9a70f", "#fff08a"],
  ["#1f9e78", "#8df0c0"],
  ["#1d7fcb", "#8fdcff"],
  ["#6a42d0", "#c6a8ff"],
].map(([a, b]) => [rgb(a), rgb(b)]);

const SHELL = winding({
  at: vec(0, 74, -56),
  lean: 0.1,
  back: 0.06,
  radius: 56,
  tube: 45,
  tall: 150,
  shrink: 0.64,
  turns: 3.25,
  squash: 0.94,
});
/** Its foot, where the lowest turn begins, tucked away behind. */
const shell: Field = flow([
  [SHELL.field, 0.1],
  [ball(vec(0, 58, -112), vec(74, 40, 44)), 14],
]);
/** Windows to a turn. */
const WINDOWS = 11;
/** Where a window begins and ends on the wall, round the tube. */
const SILL = -0.55,
  TOP = 0.86;
/** The gold cord along the seam between two turns. */
const CORD = 1.08;

/** How far inside an arched window a point is (u across, v up: −1 to 1). */
const arched = (u: number, v: number) => {
  const spring = 0.1,
    side = 0.68 - Math.abs(u);
  return v < spring
    ? Math.min(side, (v + 1) * 0.8)
    : 0.68 - Math.hypot(u, (v - spring) * 0.8);
};
function wall(hit: Hit, lit: Lit): Rgb {
  const { turn, round, size } = SHELL.on(hit.p),
    cell = turn * WINDOWS,
    n = Math.floor(cell),
    u = (cell - n) * 2 - 1,
    v = ((round - SILL) / (TOP - SILL)) * 2 - 1,
    cord = Math.abs(round - CORD) * 45 * size;
  if (cord < 4.2 * size + 0.9) return metal(GOLD, hit, lit);
  const marble = finished(MARBLE, lit, { soft: 0.35, rim: [214, 180, 235] });
  const depth = arched(u, v);
  if (round > CORD || depth < -0.1)
    // Shallow flutes on the piers between the windows.
    return blend(marble, MARBLE(0.2), smooth(-0.1, -0.3, depth) * 0.12);
  if (depth < 0.06) return metal(GOLD, hit, lit);
  // The glass: a rose in the arch over two tall lights.
  const upper = v > 0.12,
    bar =
      Math.min(
        Math.abs(v - 0.12) * 0.9,
        upper ? Math.abs(Math.hypot(u, v - 0.12) - 0.3) : Math.abs(u),
      ) < 0.055,
    pick = upper && Math.hypot(u, v - 0.12) < 0.3 ? n + 3 : upper ? n + 1 : n,
    [deep, clear] = GLASS[((pick % 6) + 6) % 6];
  if (bar) return blend(LEAD, GOLD(lit.light), 0.45);
  // The sun has come in at the top and goes out through the panes: brightest
  // low in each, with a streak of it across.
  const through = clamp(
      0.42 + 0.34 * lit.light - v * 0.3 + (depth < 0.16 ? -0.22 : 0),
    ),
    streak = smooth(0.16, 0.02, Math.abs(u * 0.8 + v * 0.55 + 0.12));
  let c = blend(deep, clear, through);
  c = added(c, [255, 255, 255], streak * 0.42 * (0.4 + lit.light));
  return added(c, [255, 255, 255], smooth(0.93, 0.99, lit.glint) * 0.6);
}
const TIP = SHELL.axis(0.86);
/** A gold cap closes the last turn, with a post for the sun. */
const cap: Field = flow([
  [ball(vec(TIP.x, TIP.y - 3, TIP.z), vec(27, 11, 27)), 0.1],
  [ball(vec(TIP.x, TIP.y + 8, TIP.z), vec(17, 13, 17)), 9],
  [
    limb(
      vec(TIP.x, TIP.y + 16, TIP.z),
      vec(TIP.x + 2, TIP.y + 34, TIP.z),
      7,
      3,
    ),
    9,
  ],
]);
/** The sun it has set on the very top. */
function paintSun(ctx: Ctx) {
  const spot = at(TIP.x + 2, TIP.y + 45, TIP.z);
  ctx.save();
  ctx.translate(spot.x, spot.y);
  ctx.scale(0.86, 0.86);
  const rays = new Path2D(),
    COUNT = 12;
  for (let i = 0; i < COUNT * 2; i++) {
    const a = (i / (COUNT * 2)) * Math.PI * 2 - Math.PI / 2,
      r = i % 2 ? 14 : i % 4 ? 22 : 27;
    rays.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  rays.closePath();
  line(ctx, rays, LINE, 4.2);
  ctx.fillStyle = radial(ctx, { x: 0, y: 0 }, 27, [
    [0, "#ffe88a"],
    [0.6, "#f6b52e"],
    [1, "#c9760f"],
  ]);
  ctx.fill(rays);
  // Each ray has a lit side and a shaded one.
  inside(ctx, rays, () => {
    for (let i = 0; i < COUNT; i++) {
      const a = (i / COUNT) * Math.PI * 2 - Math.PI / 2,
        half = new Path2D(),
        b = a + Math.PI / COUNT;
      half.moveTo(0, 0);
      half.lineTo(Math.cos(a) * 28, Math.sin(a) * 28);
      half.lineTo(Math.cos(b) * 28, Math.sin(b) * 28);
      half.closePath();
      ctx.fillStyle = "rgba(140,70,6,0.32)";
      ctx.fill(half);
    }
  });
  const gem = new Path2D();
  gem.arc(0, 0, 11, 0, Math.PI * 2);
  line(ctx, gem, "#8a4a0a", 3);
  ctx.fillStyle = radial(
    ctx,
    { x: 0, y: 0 },
    13,
    [
      [0, "#ffffff"],
      [0.4, "#fff6c0"],
      [1, "#ffc94a"],
    ],
    { x: -3, y: -4 },
  );
  ctx.fill(gem);
  ctx.restore();
}
/** The heart in the coil, behind the great window over its door. */
function paintHeart(ctx: Ctx) {
  const spot = at(1, 158, 4);
  ctx.save();
  ctx.translate(spot.x, spot.y);
  const frame = new Path2D();
  frame.arc(0, 0, 23, 0, Math.PI * 2);
  line(ctx, frame, LINE, 4);
  ctx.fillStyle = radial(
    ctx,
    { x: 4, y: 6 },
    27,
    [
      [0, "#c37a14"],
      [0.75, "#f5b93a"],
      [1, "#ffe68a"],
    ],
    { x: 9, y: 10 },
  );
  ctx.fill(frame);
  const pane = new Path2D();
  pane.arc(0, 0, 17.5, 0, Math.PI * 2);
  ctx.fillStyle = "#fff3f8";
  ctx.fill(pane);
  inside(ctx, pane, () => {
    // Petals of glass round it.
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2,
        [deep, clear] = GLASS[i % 6],
        petal = new Path2D();
      petal.moveTo(0, 0);
      petal.arc(0, 0, 18, a, a + Math.PI / 6);
      petal.closePath();
      ctx.fillStyle = `rgb(${blend(deep, clear, 0.78 - Math.sin(a) * -0.18)})`;
      ctx.fill(petal);
      line(ctx, petal, "#8a4a0a", 1);
    }
  });
  line(ctx, pane, "#8a4a0a", 2);
  const heart = heartOf(11.5);
  line(ctx, heart, "#8a1650", 3);
  ctx.fillStyle = radial(
    ctx,
    { x: 0, y: 1 },
    14,
    [
      [0, "#fff0f6"],
      [0.5, "#ff8cc0"],
      [1, "#e8327e"],
    ],
    { x: -3, y: -4 },
  );
  ctx.fill(heart);
  sparkle(ctx, { x: -4.4, y: -5 }, 4.4);
  ctx.restore();
}
const feeler = (side: number): Field => {
  const stem = tube(
    curve(
      [
        [20, 128, 52, 6.4],
        [30, 146, 56, 5],
        [44, 160, 62, 4.4],
        [58, 163, 66, 4.2],
      ].map(([x, y, z, r]) => ({ ...vec(x * side, y, z), r })),
      10,
    ),
  );
  return flow([
    [stem.field, 0.1],
    [ball(vec(63 * side, 165, 68), vec(10.5, 10.5, 10.5)), 4],
  ]);
};
/** The palace's windows throw their colors on the floor beside it. */
function paintLightOnFloor(ctx: Ctx) {
  const patches: [number, number, number, string][] = [
    [96, 6, 15, "255,214,110"],
    [121, 9, 13, "150,240,200"],
    [143, 5, 11, "150,220,255"],
    [112, -8, 11, "255,190,215"],
  ];
  for (const [x, y, r, color] of patches)
    shine(ctx, { x, y }, r, r * 0.42, color, 0.5, -0.12);
}
export function paintPalace(ctx: Ctx, floor = true) {
  if (floor) contactShadow(ctx, "46,24,58", { rx: 128, ry: 36, strong: 0.55 });
  paintLightOnFloor(ctx);
  paintPart(ctx, shell, wall, { line: LINE });
  paintPart(ctx, cap, (hit, lit) => metal(GOLD, hit, lit), { line: LINE });
  paintSun(ctx);
  paintHeart(ctx);
  for (const side of [-1, 1]) paintSkin(ctx, feeler(side));
  paintSkin(ctx, bodyOf());
  const { y, z } = HEAD;
  for (const side of [-1, 1]) {
    blush(ctx, at(37 * side, y - 17, z + 34), 13, 8, "#ff7fb0", 0.6);
    paintEye(ctx, at(24 * side, y + 3, z + 40), side, EYES, {
      w: 13.5,
      h: 17,
      lid: 0.24,
      slant: 0.02,
      look: { x: 0.12, y: 0.1 },
      lashes: 3,
    });
  }
  paintMouth(ctx, at(0, y - 17, z + 46), {
    w: 13,
    open: 10,
    tilt: 0.1,
    line: LINE,
  });
  for (const [x, up, r] of [
    [-84, 150, 8],
    [62, 214, 7],
    [92, 118, 6],
  ])
    sparkle(ctx, at(x, up, 0), r);
}
