// B: the snail that shines too much. Its shell is a ball of the hall's broken
// mirrors, so dazzling that it has to wear sunglasses itself, on its stalks.
import {
  inside,
  line,
  linear,
  type Ctx,
} from "../../../../apps/client/src/boss-redesign/kit/brush";
import {
  clamp,
  rgb,
  seeded,
  smooth,
  type Rgb,
} from "../../../../apps/client/src/boss-redesign/kit/color";
import {
  blend,
  tones,
} from "../../../../apps/client/src/boss-redesign/kit/solid";
import { vec, unit } from "../../../../apps/client/src/boss-redesign/kit/view";
import { ball, curve, flow, tube, type Field } from "../../inkpurr-ideas/field";
import type { Hit } from "../../inkpurr-ideas/march";
import { blush, paintEye, paintMouth } from "../shared/face";
import { added, FRONT, metal, type Lit } from "../shared/light";
import {
  at,
  contactShadow,
  heartOf,
  paintPart,
  shine,
  sparkle,
} from "../shared/paint";
import { bodyOf, EYES, HEAD, LINE, paintSkin } from "./snail";

const BALL = { at: vec(0, 104, -44), r: 83 };
const GOLD = tones(["#6a3206", "#b56c10", "#eda726", "#ffd95e", "#fff7c8"]);
/** What a mirror can see: the hall's floor, its walls, the glass roof. */
const ROOM = tones([
  "#5a3f86",
  "#8a6cc0",
  "#c9a9d8",
  "#f3d3b4",
  "#fff1cf",
  "#ffffff",
]);
/** The colors a mirror catches now and then. */
const FLASHES = ["#ff8fc4", "#ffd257", "#7fe9c4", "#7fd0ff", "#b79bff"].map(
  rgb,
);
const TILE = 11.5;
/** The gold band that winds in to the heart, on the face of the ball. */
const HEART = at(0, 146, 40);
const BAND = { gap: 34, wide: 3.1 };
const offBand = (x: number, y: number) => {
  const dx = x - HEART.x,
    dy = y - HEART.y,
    r = Math.hypot(dx, dy),
    a = Math.atan2(dy, dx) / (Math.PI * 2),
    k = (r - 21) / BAND.gap - a;
  return Math.abs(k - Math.round(k)) * BAND.gap;
};
const mirrorBall: Field = ball(BALL.at, vec(BALL.r, BALL.r, BALL.r));
function mirrors(hit: Hit, lit: Lit): Rgb {
  if (offBand(hit.x, hit.y) < BAND.wide) return metal(GOLD, hit, lit);
  // Rows of square mirrors round a leaning axis, each flat and a hair askew.
  const n = hit.n,
    tilt = 0.32,
    up = n.y * Math.cos(tilt) + n.z * Math.sin(tilt),
    ahead = n.z * Math.cos(tilt) - n.y * Math.sin(tilt),
    high = Math.acos(clamp(up, -1, 1)),
    rows = Math.round((Math.PI * BALL.r) / TILE),
    row = Math.min(rows - 1, Math.floor((high / Math.PI) * rows)),
    mid = ((row + 0.5) / rows) * Math.PI,
    around = Math.max(
      3,
      Math.round((2 * Math.PI * BALL.r * Math.sin(mid)) / TILE),
    ),
    turn = (Math.atan2(n.x, ahead) / (2 * Math.PI) + 1) * around,
    column = Math.floor(turn),
    across = Math.abs(turn - column - 0.5) * 2,
    down = Math.abs((high / Math.PI) * rows - row - 0.5) * 2,
    random = seeded(row * 131 + (column % around) * 7919),
    [a, b, c, d] = [random(), random(), random(), random()];
  if (Math.max(across, down) > 0.88) return blend(ROOM(0.1), [60, 40, 90], 0.5);
  // Its own flat facing, on screen.
  const way = ((column + 0.5) / around) * Math.PI * 2,
    flat = vec(
      Math.sin(way) * Math.sin(mid),
      Math.cos(mid) * Math.cos(tilt) -
        Math.cos(way) * Math.sin(mid) * Math.sin(tilt),
      Math.cos(mid) * Math.sin(tilt) +
        Math.cos(way) * Math.sin(mid) * Math.cos(tilt),
    ),
    seen = unit(
      FRONT.turn(
        vec(
          flat.x + (a - 0.5) * 0.3,
          flat.y + (b - 0.5) * 0.3,
          flat.z + (c - 0.5) * 0.12,
        ),
      ),
    ),
    // Where we look by way of it.
    y = 2 * seen.z * seen.y,
    x = 2 * seen.z * seen.x,
    glass = smooth(0.12, 0.05, Math.abs(((x * 2.2 + 9) % 1) - 0.5));
  let color = ROOM(
    clamp(0.36 + y * 0.42 - x * 0.12 + (d - 0.5) * 0.36) *
      (0.5 + 0.5 * lit.open),
  );
  if (d > 0.62)
    color = blend(color, FLASHES[Math.floor(a * FLASHES.length)], 0.55);
  color = added(color, [255, 250, 230], glass * smooth(0, 0.6, y) * 0.5);
  // The far side of each mirror's bevel.
  if (across + down > 1.5) color = added(color, [255, 255, 255], 0.22);
  return added(
    color,
    [255, 255, 255],
    smooth(0.9, 0.985, -seen.x * 0.42 + seen.y * 0.43 + seen.z * 0.8) * 0.9,
  );
}
function paintHeart(ctx: Ctx) {
  ctx.save();
  ctx.translate(HEART.x, HEART.y);
  const setting = heartOf(20);
  line(ctx, setting, LINE, 3.6);
  ctx.fillStyle = linear(ctx, { x: -14, y: -16 }, { x: 14, y: 18 }, [
    [0, "#fff2a8"],
    [0.5, "#f0ad2c"],
    [1, "#a85e0c"],
  ]);
  ctx.fill(setting);
  const heart = heartOf(15);
  line(ctx, heart, "#7a1650", 2);
  ctx.fillStyle = "#ff6cab";
  ctx.fill(heart);
  inside(ctx, heart, () => {
    // Cut like a gem: four faces round a flat table.
    const face = (points: [number, number][], color: string) => {
      const p = new Path2D();
      for (const [x, y] of points) p.lineTo(x, y);
      p.closePath();
      ctx.fillStyle = color;
      ctx.fill(p);
    };
    face(
      [
        [-16, -16],
        [0, -7],
        [-7, -4],
        [-9, 1],
        [-17, 2],
      ],
      "#ffc4de",
    );
    face(
      [
        [16, -16],
        [0, -7],
        [7, -4],
        [9, 1],
        [17, 2],
      ],
      "#ff94c2",
    );
    face(
      [
        [-17, 2],
        [-9, 1],
        [0, 9],
        [0, 17],
      ],
      "#f2539a",
    );
    face(
      [
        [17, 2],
        [9, 1],
        [0, 9],
        [0, 17],
      ],
      "#c92c78",
    );
  });
  sparkle(ctx, { x: -6, y: -6 }, 6);
  ctx.restore();
}
const EYE = { x: 36, y: 256, z: 46 };
const stalk = (side: number): Field => {
  const stem = tube(
    curve(
      [
        [15, 112, 48, 10],
        [23, 152, 52, 7.6],
        [31, 192, 52, 7],
        [EYE.x, EYE.y - 14, EYE.z, 8.4],
      ].map(([x, y, z, r]) => ({ ...vec(x * side, y, z), r })),
      10,
    ),
  );
  return flow([
    [stem.field, 0.1],
    [ball(vec(EYE.x * side, EYE.y, EYE.z), vec(26, 25, 23)), 7],
  ]);
};
/** Heart sunglasses, slid down so it can look over them at you. */
function paintGlasses(ctx: Ctx) {
  const y = at(0, EYE.y - 24, EYE.z + 24).y,
    bridge = new Path2D();
  bridge.moveTo(-14, y - 5);
  bridge.quadraticCurveTo(0, y - 13, 14, y - 5);
  line(ctx, bridge, LINE, 9);
  line(ctx, bridge, "#ff5fa2", 5);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(EYE.x * side, y);
    ctx.rotate(0.08 * side);
    ctx.scale(1.12, 0.92);
    const frame = heartOf(26),
      lens = heartOf(20.5);
    line(ctx, frame, LINE, 4.2);
    ctx.fillStyle = linear(ctx, { x: -20, y: -24 }, { x: 16, y: 24 }, [
      [0, "#ffb3d6"],
      [0.4, "#ff5fa2"],
      [1, "#c42a74"],
    ]);
    ctx.fill(frame);
    line(ctx, lens, "#7a1650", 2);
    ctx.fillStyle = linear(ctx, { x: 0, y: -20 }, { x: 0, y: 20 }, [
      [0, "#2a1250"],
      [0.55, "#6a2f9e"],
      [1, "#ffa25e"],
    ]);
    ctx.fill(lens);
    inside(ctx, lens, () => {
      ctx.fillStyle = "rgba(255,255,255,0.72)";
      const streak = new Path2D();
      for (const [px, py] of [
        [-15, 6],
        [-1, -20],
        [4, -20],
        [-10, 9],
      ])
        streak.lineTo(px, py);
      streak.closePath();
      ctx.fill(streak);
      const thin = new Path2D();
      for (const [px, py] of [
        [-7, 11],
        [7, -20],
        [9, -20],
        [-5, 12.5],
      ])
        thin.lineTo(px, py);
      thin.closePath();
      ctx.fill(thin);
    });
    ctx.restore();
  }
}
/** Spots of light thrown off the ball. */
function paintSpots(ctx: Ctx) {
  const spots: [number, number, number, string][] = [
    [-128, 2, 11, "255,240,190"],
    [-150, 16, 8, "170,235,255"],
    [-104, 22, 9, "255,205,225"],
    [118, 6, 11, "255,235,170"],
    [148, 14, 8, "180,245,215"],
    [98, 24, 8, "185,225,255"],
    [158, -10, 6, "255,245,205"],
    [-162, -8, 6, "255,235,190"],
  ];
  for (const [x, y, r, color] of spots)
    shine(ctx, { x, y }, r, r * 0.5, color, 0.75);
}
export function paintDisco(ctx: Ctx, floor = true) {
  if (floor) contactShadow(ctx, "46,24,58", { rx: 122, ry: 36, strong: 0.55 });
  paintSpots(ctx);
  paintPart(ctx, mirrorBall, mirrors, { line: LINE });
  paintHeart(ctx);
  for (const side of [-1, 1]) paintSkin(ctx, stalk(side));
  paintSkin(ctx, bodyOf(0.82));
  const { y, z } = HEAD;
  for (const side of [-1, 1]) {
    paintEye(ctx, at(EYE.x * side, EYE.y + 4, EYE.z + 22), side, EYES, {
      w: 17,
      h: 17,
      lid: 0.2,
      look: { x: 0.05, y: 0.02 },
      lashes: 3,
    });
    blush(ctx, at(31 * side, y - 5, z + 30), 11, 7, "#ff7fb0", 0.65);
  }
  paintGlasses(ctx);
  paintMouth(ctx, at(0, y + 2, z + 38), {
    w: 22,
    open: 17,
    tilt: 0.12,
    line: LINE,
  });
  for (const [x, up, r] of [
    [-66, 166, 11],
    [74, 108, 9],
    [-84, 92, 7],
  ])
    sparkle(ctx, at(x, up, 0), r);
}
