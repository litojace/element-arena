// His body as a view shows it: the ink with its lantern turned low, and the
// belly in full light as a picture of its own, laid over it as strongly as
// the lantern burns. So his belly breathes, gulps and flickers softly while
// the rest of him stays one still picture.
import { canvas2d } from "../../app/canvas2d";
import type { Ctx } from "../kit/brush";
import { smooth, type Rgb } from "../kit/color";
import { VIEWS, type View } from "../kit/view";
import type { InkPaw, InkSide } from "../inkpurr/skeleton";
import { flow, type Field } from "./field";
import { paintLamp } from "./lamp";
import { paintField, type Hit } from "./march";
import { fromBehind } from "./seat";
import { BODY, LAMP, armField, earField, footField, lampAt } from "./solids";
import { INK, wetInk, type Glow } from "./wet-ink";

/** The lantern in each chapter: its flame, its light, and how that swims in him. */
const FURY = [
  { flame: 1, strong: 1, swims: 1 },
  { flame: 1.22, strong: 1.22, swims: 1.7 },
  { flame: 1.45, strong: 1.5, swims: 2.6 },
];
/** Turned low: an ember in the dark. */
const LOW = 0.16;

/** The lamp's picture as the shader reads it. */
function lampPicture(view: View, at: { x: number; y: number }, flame: number) {
  const scale = 2,
    size = 280,
    c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = canvas2d(c, "the swallowed lantern", {
    willReadFrequently: true,
  });
  ctx.filter = "blur(1.1px)";
  ctx.setTransform(scale, 0, 0, scale, size / 2, size / 2);
  ctx.rotate(LAMP.turn);
  // Turned with him, it shows a little narrower.
  ctx.scale(LAMP.size * (1 - 0.12 * Math.abs(Math.sin(view.yaw))), LAMP.size);
  paintLamp(ctx, flame);
  const { data } = ctx.getImageData(0, 0, size, size);
  return (x: number, y: number): [number, number, number, number] => {
    const i = Math.round((x - at.x) * scale + size / 2),
      j = Math.round((y - at.y) * scale + size / 2);
    if (i < 0 || j < 0 || i >= size || j >= size) return [0, 0, 0, 0];
    const o = (j * size + i) * 4;
    return [data[o], data[o + 1], data[o + 2], data[o + 3]];
  };
}
/** What the lantern sheds on him in a view, by chapter. */
export function lampLight(view: number, phase: number, strong = 1): Glow {
  const { flame, strong: burns, swims } = FURY[phase - 1],
    at = lampAt(view),
    V = VIEWS[view];
  return {
    at,
    core: fromBehind(view) ? 8 : 20,
    // Only an ember of it comes through his back.
    strong: strong * burns * (fromBehind(view) ? 0.5 : 1),
    swims,
    picture: fromBehind(view) ? undefined : lampPicture(V, V.at(at), flame),
  };
}
const inkOf = (hit: Hit, glow: Glow) =>
  // The belly is a window: no hard light across the lantern.
  wetInk(hit, glow, {
    body: BODY,
    gloss: smooth(100, 124, hit.p.y),
  });

export function paintBody(ctx: Ctx, view: number) {
  const glow = { ...lampLight(view, 1, LOW), picture: undefined };
  paintField(ctx, BODY, VIEWS[view], (hit) => inkOf(hit, glow));
}
/** Only what the light changes: it fades out where he looks the same without it. */
export function paintBelly(ctx: Ctx, view: number, phase: number) {
  const low = { ...lampLight(view, 1, LOW), picture: undefined },
    full = lampLight(view, phase);
  paintField(ctx, BODY, VIEWS[view], (hit) => {
    const dark = inkOf(hit, low),
      lit = inkOf(hit, full),
      more = Math.max(...lit.map((v, i) => Math.abs(v - dark[i])));
    return [...lit, smooth(10, 38, more)];
  });
}
/** What of a whole stands clear of his own skin (so the fine edge round it doesn't count). */
const risesOver =
  (whole: Field) =>
  ({ p }: Hit) =>
    smooth(0.15, 2.2, BODY(p.x, p.y, p.z) - whole(p.x, p.y, p.z));
/** Inside an ear the ink is thin and lets the sky through. */
function earLight({ p, n }: Hit, base: Rgb): Rgb {
  const side = Math.abs(p.x),
    up = (p.y - 190) / 44;
  if (up < -0.35 || up > 1 || n.z < 0) return base;
  const mid = 51 + up * 23,
    half = 14 * (1 - Math.max(0, up) ** 1.3),
    k =
      Math.max(0, 1 - (Math.abs(side - mid) / half) ** 4) *
      smooth(-0.35, 0.3, up),
    inner = INK(0.6 + 0.3 * up),
    thin = [inner[0] + 50, inner[1] - 4, inner[2] - 14];
  return base.map((v, i) => v + (thin[i] - v) * k * 0.85) as Rgb;
}
/** `behind`: the far one, whole; the near one grows out of the skull. */
export function paintEar(
  ctx: Ctx,
  view: number,
  side: InkSide,
  behind: boolean,
) {
  const ear = earField(side),
    both = flow([
      [BODY, 0.1],
      [ear, 7],
    ]);
  paintField(
    ctx,
    behind ? ear : both,
    VIEWS[view],
    (hit) => earLight(hit, wetInk(hit, undefined, { gloss: 0.45 })),
    { shows: behind ? undefined : risesOver(both) },
  );
}

/** A limb in front of him: only what rises over his own skin. */
function overBody(
  ctx: Ctx,
  view: number,
  part: Field,
  gloss: [number, number],
) {
  const both = flow([
      [BODY, 0.1],
      [part, 15],
    ]),
    glow = lampLight(view, 1, 0.75);
  paintField(
    ctx,
    both,
    VIEWS[view],
    (hit) => {
      const over = BODY(hit.p.x, hit.p.y, hit.p.z);
      // Solid ink in front of the light, as clear as the body at its root.
      return wetInk(hit, glow, {
        body: both,
        clear: 1 - smooth(0.5, 11, over),
        // The glint sits on the paw, not on the slope of the shoulder.
        gloss: smooth(gloss[0], gloss[1], over),
      });
    },
    { shows: risesOver(both) },
  );
}
export function paintArm(
  ctx: Ctx,
  view: number,
  side: InkSide,
  pose: InkPaw,
  behind: boolean,
) {
  const arm = armField(view, pose, side);
  if (behind)
    paintField(ctx, arm, VIEWS[view], (hit) => wetInk(hit, undefined));
  else overBody(ctx, view, arm, [13, 21]);
}
export const paintFoot = (ctx: Ctx, view: number, side: InkSide) =>
  overBody(ctx, view, footField(side), [5, 14]);

/** His shape in one flat color: body and ears. */
export const paintShape = (ctx: Ctx, view: number, color: Rgb) =>
  paintField(
    ctx,
    flow([
      [BODY, 0.1],
      [earField("L"), 6],
      [earField("R"), 6],
    ]),
    VIEWS[view],
    () => color,
  );
