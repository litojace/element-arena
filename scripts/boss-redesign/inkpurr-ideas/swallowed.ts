// A: the cat that swallowed a lantern. One drop of ink, fat at the foot,
// with a stolen lamp of the yard's burning in it; both paws on its full belly.
import {
  dot,
  line,
  radial,
  wash,
  type Ctx,
} from "../../../apps/client/src/boss-redesign/kit/brush";
import {
  alpha,
  smooth,
} from "../../../apps/client/src/boss-redesign/kit/color";
import { vec, viewAt } from "../../../apps/client/src/boss-redesign/kit/view";
import { LINE } from "./features";
import { ball, flow, limb, mirrored, type Field } from "./field";
import { paintLamp } from "./lamp";
import { paintArm } from "./arm";
import { paintTail, type Tail } from "./tail";
import { paintField } from "./march";
import { outlined } from "./piece";
import { HEAD, earLight, paintFace } from "./head";
import { wetInk, type Glow } from "./wet-ink";

const FRONT = viewAt(0, 0);
const LAMP = { at: vec(-2, 62, 34), turn: -0.16, size: 1.06 };

const foot = ball(vec(50, 13, 66), vec(25, 16, 24));
export const BODY: Field = flow([
  [ball(vec(0, 62, 0), vec(102, 66, 84)), 0.1],
  [ball(vec(0, 116, 4), vec(60, 40, 52)), 24],
  ...HEAD,
  // Ink running down over its flanks from the back.
  [limb(vec(-84, 100, 8), vec(-97, 66, 26), 2.4, 3.6), 6],
  [ball(vec(-97, 62, 27), vec(6, 7.6, 6)), 4],
  [limb(vec(88, 92, 6), vec(98, 70, 22), 2.4, 3.2), 6],
  [ball(vec(98, 67, 23), vec(5, 6.6, 5)), 4],
  [foot, 8],
  [mirrored(foot), 8],
]);
/** A stub of a paw, laid on its full belly. */
const paw: Field = flow([
  [limb(vec(63, 113, 24), vec(77, 84, 60), 18, 16), 0.1],
  [ball(vec(63, 74, 76), vec(21, 18, 17)), 14],
  // It drips.
  [limb(vec(70, 62, 80), vec(71, 47, 82), 5, 2.6), 9],
  [ball(vec(71, 44, 82), vec(4.6, 5.6, 4.6)), 3],
]);
const PAW_ROOT = { x: 74, y: 114, z: 40 };
const TAIL: Tail = {
  root: [
    [56, 20, -50, 19],
    [104, 13, -50, 18.5],
    [144, 32, -46, 16.5],
    [160, 74, -42, 13],
  ],
  up: 0,
  drip: [150, 28, -40],
};

/** The lamp's picture as the shader reads it. */
function lampPicture(scale: number, burns: number): Glow["picture"] {
  const c = document.createElement("canvas"),
    size = Math.ceil(130 * scale);
  c.width = c.height = size;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.filter = `blur(${0.55 * scale}px)`;
  const at = FRONT.at(LAMP.at);
  ctx.setTransform(scale, 0, 0, scale, size / 2, size / 2);
  ctx.rotate(LAMP.turn);
  ctx.scale(LAMP.size, LAMP.size);
  paintLamp(ctx, burns);
  const { data } = ctx.getImageData(0, 0, size, size);
  return (x, y) => {
    const i = Math.round((x - at.x) * scale + size / 2),
      j = Math.round((y - at.y) * scale + size / 2);
    if (i < 0 || j < 0 || i >= size || j >= size) return [0, 0, 0, 0];
    const o = (j * size + i) * 4;
    return [data[o], data[o + 1], data[o + 2], data[o + 3]];
  };
}
/** The pool it stands in, and its light on the paving round it. */
function paintFloor(ctx: Ctx) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.save();
  ctx.scale(1, 0.36);
  ctx.fillStyle = radial(ctx, { x: 0, y: 0 }, 235, [
    [0, "rgba(255,160,60,0.75)"],
    [0.45, "rgba(255,140,60,0.5)"],
    [0.72, "rgba(230,90,90,0.16)"],
    [1, "rgba(200,60,120,0)"],
  ]);
  ctx.beginPath();
  ctx.arc(0, 0, 235, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
  // Its edge runs out in lobes, as spilled ink does.
  const edge = new Path2D();
  for (let i = 0; i <= 120; i++) {
    const a = (i / 120) * Math.PI * 2,
      r = 1 + 0.05 * Math.sin(a * 3 + 0.6) + 0.04 * Math.sin(a * 5 + 2),
      x = Math.cos(a) * 128 * r,
      y = 3 + Math.sin(a) * 35 * r;
    if (i) edge.lineTo(x, y);
    else edge.moveTo(x, y);
  }
  line(ctx, edge, LINE, 5);
  ctx.fillStyle = radial(ctx, { x: 0, y: 4 }, 132, [
    [0, "#7a2a3c"],
    [0.45, "#4a1a54"],
    [0.75, "#25114f"],
    [1, "#170a3a"],
  ]);
  ctx.fill(edge);
  ctx.save();
  ctx.clip(edge);
  // The lantern's light lies on it, broken by the ripples.
  for (const [y, w, a] of [
    [20, 46, 0.75],
    [25.5, 34, 0.55],
    [30.5, 20, 0.4],
  ] as const)
    wash(ctx, 2, y, w, 2.6, alpha("#ffc05e", a), alpha("#ff8a3c", 0));
  line(ctx, edge, "rgba(160,140,255,0.7)", 3.4);
  dot(ctx, -98, -4, 12, 2.4, "rgba(240,235,255,0.75)", -0.22);
  dot(ctx, -80, -9.5, 4, 1.5, "rgba(240,235,255,0.75)", -0.2);
  ctx.restore();
}

export function paintSwallowed(ctx: Ctx, { burns = 1 } = {}) {
  const scale = ctx.getTransform().a,
    glow: Glow = {
      at: LAMP.at,
      core: 20,
      strong: burns,
      picture: lampPicture(scale, burns),
    };
  paintFloor(ctx);
  paintTail(ctx, FRONT, TAIL, glow);
  outlined(ctx, 2.4, (c) =>
    paintField(c, BODY, FRONT, (hit) => {
      // The belly is a window: no hard light across the lantern.
      const gloss = 1 - smooth(118, 96, hit.p.y) * 0.75;
      return earLight(hit, wetInk(hit, glow, { body: BODY, gloss }));
    }),
  );
  for (const side of [-1, 1])
    paintArm(
      ctx,
      FRONT,
      BODY,
      side > 0 ? paw : mirrored(paw),
      vec(PAW_ROOT.x * side, PAW_ROOT.y, PAW_ROOT.z),
      38,
      glow,
    );
  paintFace(ctx, FRONT);
}
