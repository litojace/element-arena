// B: the lantern that hung a brazier under itself so it need never land: a
// striped paper balloon, a bowl of coals on chains, both arms round it.
import {
  dot,
  line,
  linear,
  wash,
  type Ctx,
} from "../../../../apps/client/src/boss-redesign/kit/brush";
import {
  clamp,
  smooth,
  type Rgb,
} from "../../../../apps/client/src/boss-redesign/kit/color";
import {
  cell,
  rough,
} from "../../../../apps/client/src/boss-redesign/kit/noise";
import {
  blend,
  tones,
} from "../../../../apps/client/src/boss-redesign/kit/solid";
import {
  vec,
  type Vec,
} from "../../../../apps/client/src/boss-redesign/kit/view";
import { ball, flow, type Field } from "../../inkpurr-ideas/field";
import { blush, paintEye, paintMouth } from "../shared/face";
import { added, finished, metal } from "../shared/light";
import { at, contactShadow, paintPart } from "../shared/paint";
import { paintFire } from "./fire";
import {
  BRASS,
  EYES,
  LINE,
  lanternOf,
  paintBrow,
  paintCharm,
  paintStreamer,
  paperAt,
  type Paper,
  type Skin,
} from "./lantern";

const SKIN: Skin = {
  foot: 110,
  top: 262,
  ribs: 12,
  radius: (y) => {
    const t = clamp((y - 110) / 152);
    // A neck, a wide shoulder, closed over the top.
    return (
      46 +
      46 * Math.sin(Math.min(1, t * 1.7) * 1.57) -
      94 * (1 - Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.45) / 0.55) ** 2)))
    );
  },
};
const lantern = lanternOf(SKIN);
/** Its fire is outside, under its open foot. */
const FIRE = vec(0, 92, 18);
const RED: Paper = {
  tone: tones([
    "#5c0f14",
    "#96201a",
    "#d23c20",
    "#f56a2c",
    "#ff9a48",
    "#ffd48a",
  ]),
  fire: FIRE,
  carries: 44,
  strong: 0.95,
};
const CREAM: Paper = {
  ...RED,
  tone: tones([
    "#9a4a26",
    "#dc8c48",
    "#ffc877",
    "#ffe7ae",
    "#fff5d2",
    "#fffdf0",
  ]),
};
const ring =
  (y: number, radius: number, thick: number, tall: number): Field =>
  (px, py, pz) =>
    ball(vec(0, 0, 0), vec(thick, tall, thick))(
      Math.hypot(px, pz) - radius,
      py - y,
      0,
    );
const hoop = ring(111, 48, 5.4, 6.4);
/** The crown over the closed top, and its pennant's post. */
const crown = flow([
  [ball(vec(0, 257, 0), vec(27, 8, 27)), 0.1],
  [ball(vec(0, 266, 0), vec(7, 8, 7)), 5],
]);
const IRON = tones(["#1c1418", "#43363c", "#74656a", "#a8979a", "#e0cfc4"]);
const RIM_Y = 48;
const bowl: Field = flow([
  [
    (x, y, z) =>
      Math.max(ball(vec(0, RIM_Y, 0), vec(54, 42, 54))(x, y, z), y - RIM_Y),
    0.1,
  ],
  [ball(vec(0, 10, 0), vec(17, 6, 17)), 6],
  [ball(vec(0, 3, 0), vec(25, 5, 25)), 3],
]);
const rim = ring(RIM_Y, 54, 4.6, 4.8);
const belt = ring(13, 31, 2.4, 2.8);
const COALS: Field = ball(vec(0, 47, 0), vec(50, 15, 50));
const coalAt = (p: Vec): Rgb => {
  const { gap, id } = cell({ x: p.x * 0.11, y: p.y * 0.11, z: p.z * 0.11 }),
    hot = smooth(0.34, 0.04, gap);
  // Each lump is dark on its back and white hot where two touch.
  const lump = blend([58, 18, 20], [176, 52, 22], id);
  return added(
    blend(lump, [255, 138, 34], hot),
    [255, 226, 120],
    hot * hot * 0.8,
  );
};
/** Links of chain from the hoop down to the bowl. */
function paintChain(ctx: Ctx, from: Vec, to: Vec) {
  const a = at(from.x, from.y, from.z),
    b = at(to.x, to.y, to.z),
    long = Math.hypot(b.x - a.x, b.y - a.y),
    count = Math.round(long / 7.4),
    turn = Math.atan2(b.y - a.y, b.x - a.x);
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count,
      x = a.x + (b.x - a.x) * t,
      y = a.y + (b.y - a.y) * t,
      link = new Path2D();
    link.ellipse(x, y, 5, i % 2 ? 1.3 : 3, turn, 0, Math.PI * 2);
    line(ctx, link, LINE, 5);
    line(ctx, link, i % 2 ? "#c98a26" : "#f0bc4a", 2.2);
  }
}
function paintPennant(ctx: Ctx) {
  const foot = at(0, 270, 0),
    post = new Path2D();
  post.moveTo(foot.x, foot.y);
  post.lineTo(foot.x, foot.y - 26);
  line(ctx, post, LINE, 6);
  line(ctx, post, "#e2a02a", 2.4);
  const flag = new Path2D();
  flag.moveTo(foot.x + 1.5, foot.y - 27);
  flag.quadraticCurveTo(foot.x + 14, foot.y - 32, foot.x + 34, foot.y - 19);
  flag.quadraticCurveTo(foot.x + 14, foot.y - 18, foot.x + 1.5, foot.y - 9);
  flag.closePath();
  line(ctx, flag, LINE, 4.2);
  ctx.fillStyle = "#ffcf5a";
  ctx.fill(flag);
  dot(ctx, foot.x, foot.y - 28, 3, 3, "#fff0b0");
}
/** On a stick, held out over the coals, toasted underneath. */
function paintMarshmallow(ctx: Ctx) {
  const stick = new Path2D();
  stick.moveTo(126, -50);
  stick.lineTo(8, -75);
  line(ctx, stick, LINE, 6.4);
  line(ctx, stick, "#b9743a", 2.6);
  ctx.save();
  ctx.translate(20, -72.5);
  ctx.rotate(0.21);
  const puff = new Path2D();
  puff.roundRect(-15, -11.5, 30, 23, 8.5);
  line(ctx, puff, LINE, 4.2);
  ctx.fillStyle = linear(ctx, { x: 0, y: -11 }, { x: 0, y: 12 }, [
    [0, "#ffffff"],
    [0.45, "#fff1dc"],
    [0.75, "#f2b872"],
    [1, "#a85a24"],
  ]);
  ctx.fill(puff);
  dot(ctx, -6, -5.5, 4.6, 2.2, "rgba(255,255,255,0.95)");
  ctx.restore();
}
export function paintBalloon(ctx: Ctx, floor = true) {
  if (floor) contactShadow(ctx, "10,5,6", { rx: 84, ry: 24, strong: 0.7 });
  // The chain behind.
  paintChain(ctx, vec(0, 110, -46), vec(0, RIM_Y, -50));
  paintPart(ctx, COALS, ({ p }) => coalAt(p), { line: LINE });
  paintFire(ctx, [
    [
      [-20, 60, -2, 8],
      [-26, 71, -2, 6.5],
      [-21, 87, -2, 2],
    ],
    [
      [22, 60, -2, 8],
      [27, 71, -2, 6.5],
      [32, 88, -2, 2],
    ],
    [
      [0, 60, 2, 13],
      [2, 76, 2, 12],
      [-4, 98, 2, 7],
      [2, 114, 2, 2],
    ],
  ]);
  paintPennant(ctx);
  paintPart(
    ctx,
    lantern,
    (hit, lit) => {
      const turn = (Math.atan2(hit.p.x, hit.p.z) * SKIN.ribs) / (Math.PI * 2),
        gore = Math.round(turn),
        off = turn - gore,
        skirt = smooth(133, 131, hit.p.y),
        // The three gores its face is on are one bright panel.
        dyed = (which: number) =>
          Math.abs(which) < 2 || which % 2 ? CREAM : RED,
        at = (paper: Paper) => paperAt(hit, lit, SKIN, paper),
        here = dyed(gore),
        next = dyed(gore + Math.sign(off));
      let c = at(here);
      if (next !== here)
        c = blend(c, at(next), smooth(0.47, 0.53, Math.abs(off)));
      if (skirt > 0) c = blend(c, at(RED), skirt);
      // A printed edge between the skirt and the panels.
      c = blend(
        c,
        [255, 214, 104],
        smooth(3.2, 2, Math.abs(hit.p.y - 132)) * 0.9,
      );
      return c;
    },
    { line: LINE },
  );
  paintPart(ctx, crown, (hit, lit) => metal(BRASS, hit, lit), { line: LINE });
  paintPart(ctx, hoop, (hit, lit) => metal(BRASS, hit, lit), {
    line: LINE,
    shows: ({ p }) => smooth(-3, 1, p.z),
  });
  paintPart(
    ctx,
    bowl,
    (hit, lit) => {
      const worn = rough({
          x: hit.p.x * 0.09,
          y: hit.p.y * 0.09,
          z: hit.p.z * 0.09,
        }),
        c = finished(
          IRON,
          { ...lit, light: lit.light + (worn - 0.5) * 0.3 },
          {
            soft: 0.5,
            rim: [255, 140, 70],
            back: 0.6,
          },
        ),
        turn = Math.atan2(hit.p.x, hit.p.z) / 0.42,
        off = turn - Math.round(turn),
        up = (hit.p.y - 27) / 12,
        // Flame-shaped windows cut in the iron, the coals behind them.
        slot = Math.hypot(off * 4.6, up * (up < 0 ? 3 : 1.1));
      return blend(c, [255, 176, 58], smooth(1, 0.8, slot));
    },
    // Its open top is the coals'.
    {
      line: LINE,
      shows: ({ p, n }) => Math.min(smooth(-6, -2, p.z), smooth(0.9, 0.7, n.y)),
    },
  );
  paintPart(ctx, belt, (hit, lit) => metal(BRASS, hit, lit), {
    line: LINE,
    width: 1.6,
    shows: ({ p }) => smooth(-6, -2, p.z),
  });
  paintPart(ctx, rim, (hit, lit) => metal(BRASS, hit, lit), {
    line: LINE,
    // Only its near half: the coals stand in front of the far one.
    shows: ({ p }) => smooth(-8, -4, p.z),
  });
  for (const side of [-1, 1])
    paintChain(ctx, vec(40 * side, 108, 28), vec(45 * side, RIM_Y + 4, 30));
  paintCharm(ctx, at(0, 111, 52), false);
  for (const side of [-1, 1]) {
    blush(ctx, at(42 * side, 160, 80), 12, 7.5, "#ff5a3a", 0.5);
    paintEye(ctx, at(25 * side, 181, 86), side, EYES, {
      w: 15.5,
      h: 18.5,
      lid: 0.3,
      slant: -0.05,
      look: { x: 0, y: 0.25 },
      lashes: 2,
    });
    const b = at(25 * side, 204, 84);
    paintBrow(
      ctx,
      { x: b.x - 10 * side, y: b.y - 1 },
      { x: b.x + 2 * side, y: b.y - 9 },
      { x: b.x + 17 * side, y: b.y + 1 },
      3,
    );
  }
  paintMouth(ctx, at(1, 159, 88), {
    w: 17,
    open: 11,
    tilt: 0.1,
    fangs: [-1, 1],
    line: LINE,
  });
  // One arm trails; the other has a marshmallow over the coals.
  paintStreamer(ctx, [
    { x: -44, y: -99, w: 7 },
    { x: -78, y: -108, w: 9 },
    { x: -102, y: -84, w: 9.4 },
    { x: -96, y: -52, w: 9 },
    { x: -118, y: -26, w: 8.6 },
  ]);
  paintMarshmallow(ctx);
  paintStreamer(
    ctx,
    [
      { x: 44, y: -99, w: 7 },
      { x: 80, y: -106, w: 9 },
      { x: 112, y: -92, w: 9.4 },
      { x: 116, y: -66, w: 9 },
      { x: 98, y: -56, w: 8 },
    ],
    { forked: false },
  );
  wash(
    ctx,
    0,
    -76,
    84,
    46,
    "rgba(255,170,60,0.16)",
    "rgba(255,130,40,0)",
    0,
    0.1,
  );
}
