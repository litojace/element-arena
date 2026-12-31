// The pot's lid, which it wears as a hat: tipped a little, resting on the
// crown of its head between the ears.
import type { Ctx } from "../kit/brush";
import { VIEWS, vec } from "../kit/view";
import { ball, flow, type Field } from "../solids/field";
import { clayAt, goldAt } from "./glaze";
import { paintField } from "../solids/march";
import { ring } from "./vessel";

/** Where the middle of its rim rests, and its tilt: over one eye, and back. */
export const LID = { at: vec(4, 209, 12), roll: 0.2, back: 0.08 };
/** Into the lid's own space, standing level on its rim. */
const inLid = (x: number, y: number, z: number) => {
  const dx = x - LID.at.x,
    dy = y - LID.at.y,
    dz = z - LID.at.z,
    c = Math.cos(LID.roll),
    s = Math.sin(LID.roll),
    u = dx * c - dy * s,
    v = dx * s + dy * c,
    cb = Math.cos(LID.back),
    sb = Math.sin(LID.back);
  return vec(u, v * cb + dz * sb, dz * cb - v * sb);
};
const dome = ball(vec(0, 2, 0), vec(36, 16, 36)),
  gold: Field = (x, y, z) =>
    Math.min(ring(0, 35, 5, 4.6)(x, y, z), knob(x, y, z)),
  knob = ball(vec(0, 24, 0), vec(8, 8.4, 8));
const upright = flow([
  [dome, 0.1],
  [ring(0, 35, 5, 4.6), 1],
  [knob, 3],
]);
const lid: Field = (x, y, z) => {
  const p = inLid(x, y, z);
  return upright(p.x, p.y, p.z);
};
export const paintLid = (ctx: Ctx, view: number, gilded = false) =>
  paintField(ctx, lid, VIEWS[view], (hit) => {
    const { x, y, z } = inLid(hit.p.x, hit.p.y, hit.p.z);
    if (gold(x, y, z) < dome(x, y, z)) return goldAt(hit);
    const out = Math.hypot(x, z),
      painted = Math.abs(out - 24.5) < 1.4 || Math.abs(out - 20.5) < 0.7;
    return painted && gilded ? goldAt(hit) : clayAt(hit, painted ? 1 : 0, 0);
  });
