// A: the lantern that burned through its own roof and thinks it is a
// hairstyle: a great quiff of fire, combed with a brass comb.
import {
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
import { rough } from "../../../../apps/client/src/boss-redesign/kit/noise";
import {
  blend,
  tones,
} from "../../../../apps/client/src/boss-redesign/kit/solid";
import { vec } from "../../../../apps/client/src/boss-redesign/kit/view";
import { ball, type Field } from "../../inkpurr-ideas/field";
import type { Hit } from "../../inkpurr-ideas/march";
import { blush, paintEye, paintMouth } from "../shared/face";
import { metal } from "../shared/light";
import { at, contactShadow, paintPart } from "../shared/paint";
import { paintFire, type Lock } from "./fire";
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
  foot: 30,
  top: 186,
  ribs: 7,
  level: true,
  // A round paper lantern, narrow at both hoops.
  radius: (y) => 54 + 35 * Math.sin(clamp((y - 30) / 142) * Math.PI) ** 0.62,
};
const lantern = lanternOf(SKIN);
const PAPER: Paper = {
  tone: tones([
    "#7c1712",
    "#c23416",
    "#f0641f",
    "#ff973a",
    "#ffc266",
    "#ffe9ac",
  ]),
  // Its light is over its head, and comes down into the paper from there.
  fire: vec(0, 196, 6),
  carries: 46,
  strong: 1.05,
};
/** How high the paper still stands, round the hole it burned. */
const burntTo = ({ p }: Hit) => {
  const a = Math.atan2(p.x, p.z);
  return (
    162 +
    5 * Math.sin(a * 5 + 0.7) +
    3.4 * Math.sin(a * 11 + 2) +
    7 * (rough({ x: Math.sin(a) * 7, y: 0, z: Math.cos(a) * 7 }, 5) - 0.5)
  );
};
const CHAR: Rgb = [44, 16, 14],
  EMBER: Rgb = [255, 196, 74];

const hoop: Field = (x, y, z) =>
  ball(vec(0, 0, 0), vec(5.6, 7, 5.6))(Math.hypot(x, z) - 58, y - 31, 0);
/** The quiff: up from the hole, over the brow, every tip swept to one side. */
const QUIFF: Lock[] = [
  [
    [2, 150, 2, 36],
    [6, 180, 8, 32],
    [2, 204, 12, 22],
  ],
  [
    [40, 150, -16, 34],
    [66, 198, -16, 28],
    [54, 236, -12, 17],
    [26, 262, -8, 3],
  ],
  [
    [56, 152, -6, 26],
    [88, 184, -4, 17],
    [96, 206, -2, 8],
    [92, 220, 0, 2.4],
  ],
  [
    [-26, 152, -6, 34],
    [-56, 180, -2, 26],
    [-90, 184, 2, 14],
    [-118, 200, 4, 2.6],
  ],
  [
    [22, 150, 8, 40],
    [34, 192, 14, 38],
    [2, 224, 20, 32],
    [-44, 230, 24, 23],
    [-84, 218, 26, 12],
    [-106, 236, 26, 2.6],
  ],
];
/** A brass comb, its teeth in the fire. */
function paintComb(ctx: Ctx) {
  ctx.save();
  ctx.translate(104, -196);
  ctx.rotate(-0.3);
  ctx.scale(1.3, 1.3);
  const comb = new Path2D();
  comb.moveTo(-6, -25);
  comb.quadraticCurveTo(8, -27, 8, -14);
  comb.lineTo(8, 16);
  comb.quadraticCurveTo(8, 27, -6, 25);
  for (let i = 0; i < 8; i++) {
    const y = 25 - i * 6.6;
    comb.lineTo(-19, y - 1);
    comb.lineTo(-19, y - 3.4);
    comb.lineTo(-4, y - 4.6);
  }
  comb.closePath();
  line(ctx, comb, LINE, 4.2);
  ctx.fillStyle = linear(ctx, { x: -16, y: -10 }, { x: 10, y: 8 }, [
    [0, "#c07a16"],
    [0.45, "#ffd766"],
    [0.7, "#fff4c0"],
    [1, "#b06c12"],
  ]);
  ctx.fill(comb);
  const groove = new Path2D();
  groove.moveTo(3.4, -18);
  groove.lineTo(3.4, 19);
  line(ctx, groove, "#8a4a0a", 1.5);
  ctx.restore();
}
export function paintHairdo(ctx: Ctx, floor = true) {
  if (floor) contactShadow(ctx, "10,5,6", { rx: 92, ry: 26, strong: 0.7 });
  ctx.save();
  // It hangs a hand above the floor; its tassel does not drag.
  ctx.translate(0, -14);
  // The air round its hair is lit.
  wash(
    ctx,
    0,
    -196,
    146,
    84,
    "rgba(255,150,50,0.3)",
    "rgba(255,110,30,0)",
    0,
    0.2,
  );
  paintFire(ctx, QUIFF);
  // Its other streamer hangs, and drifts a little.
  paintStreamer(ctx, [
    { x: -60, y: -50, w: 8 },
    { x: -92, y: -64, w: 9.5 },
    { x: -114, y: -46, w: 9.5 },
    { x: -108, y: -18, w: 9 },
    { x: -122, y: 4, w: 8.4 },
  ]);
  paintPart(
    ctx,
    lantern,
    (hit, lit) => {
      const paper = paperAt(hit, lit, SKIN, PAPER),
        left = burntTo(hit) - hit.p.y,
        // Scorched brown, then black, and a thin edge still burning.
        scorched = blend(paper, [104, 34, 18], smooth(26, 8, left) * 0.75),
        black = blend(scorched, CHAR, smooth(12, 5, left));
      return blend(black, EMBER, smooth(3.4, 1.6, left));
    },
    {
      line: LINE,
      shows: (hit) => smooth(-0.4, 0.4, burntTo(hit) - hit.p.y),
    },
  );
  paintPart(ctx, hoop, (hit, lit) => metal(BRASS, hit, lit), {
    line: LINE,
    shows: ({ p }) => smooth(-3, 1, p.z),
  });
  paintCharm(ctx, at(0, 27, 60));
  for (const side of [-1, 1]) {
    blush(ctx, at(46 * side, 82, 78), 13, 8, "#ff3a3a", 0.42);
    paintEye(ctx, at(29 * side, 104, 84), side, EYES, {
      w: 17,
      h: 20,
      lid: side < 0 ? 0.34 : 0.24,
      slant: 0.03,
      look: { x: 0.16, y: -0.05 },
      lashes: 2,
    });
  }
  const [l, r] = [at(-29, 128, 84), at(29, 128, 84)];
  paintBrow(
    ctx,
    { x: l.x + 13, y: l.y + 3 },
    { x: l.x, y: l.y - 4 },
    { x: l.x - 18, y: l.y + 3 },
  );
  // One brow up: it has seen itself in the mirror.
  paintBrow(
    ctx,
    { x: r.x - 13, y: r.y - 4 },
    { x: r.x + 2, y: r.y - 15 },
    { x: r.x + 19, y: r.y - 3 },
  );
  paintMouth(ctx, at(3, 80, 86), {
    w: 21,
    open: 15,
    tilt: 0.16,
    fangs: [1],
    line: LINE,
  });
  paintStreamer(
    ctx,
    [
      { x: 66, y: -54, w: 8 },
      { x: 100, y: -58, w: 9.5 },
      { x: 126, y: -84, w: 10 },
      { x: 134, y: -130, w: 10 },
      { x: 126, y: -172, w: 9.4 },
      { x: 108, y: -194, w: 8 },
    ],
    { forked: false },
  );
  paintComb(ctx);
  // The end of it, once round the comb's back.
  paintStreamer(
    ctx,
    [
      { x: 118, y: -184, w: 8 },
      { x: 110, y: -198, w: 8.4 },
      { x: 97, y: -204, w: 7.4 },
    ],
    { forked: false },
  );
  ctx.restore();
}
