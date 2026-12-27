// Its shell: a ball of the hall's broken mirrors, a gold band winding in to
// the heart. Each mirror is flat, a hair askew, and shows its own piece of
// the room; turned one way, or all one color, it is an attack's tell.
import type { Ctx } from "../kit/brush";
import {
  clamp,
  lerp,
  rgb,
  seeded,
  smooth,
  type Paint,
  type Rgb,
} from "../kit/color";
import { blend, tones } from "../kit/solid";
import { VIEWS, unit, vec, type Vec, type View } from "../kit/view";
import { JOINTS } from "../prismell/shape";
import { added, lightIn, metal, type Lit } from "../solids/light";
import { paintField, type Hit } from "../solids/march";
import { FLASHES, GOLD, LEAD, ROOMS, type Mood } from "./palette";
import { BALL, MIRROR_BALL } from "./solids";

const WHITE: Rgb = [255, 255, 255];
const [GOLD_AT, LEAD_AT] = [GOLD, LEAD].map(tones);
const TILE = 9.7;
const ROWS = Math.round((Math.PI * BALL.r) / TILE);
/** The rows run round an axis that leans at us, so none shows its pole. */
const LEAN = { c: Math.cos(0.32), s: Math.sin(0.32) };

/** The gold band that winds in to the heart: it faces us from every side. */
const BAND = { gap: 28.5, wide: 2.7, first: 17.5, ends: 2.02 };
function offBand(view: View, { x, y }: Hit) {
  const heart = view.at(JOINTS.core),
    dx = x - heart.x,
    dy = y - heart.y,
    round = Math.atan2(dy, dx) / (Math.PI * 2),
    turns = (Math.hypot(dx, dy) - BAND.first) / BAND.gap,
    turn = Math.round(turns - round),
    // It thins to a point where it runs out.
    left = BAND.ends - (turn + round);
  return left <= 0
    ? BAND.gap
    : Math.abs(turns - round - turn) * BAND.gap +
        BAND.wide * smooth(0.22, 0, left);
}
/** The mirror a point of the ball lies on. */
function mirrorAt(n: Vec) {
  const up = n.y * LEAN.c + n.z * LEAN.s,
    ahead = n.z * LEAN.c - n.y * LEAN.s,
    high = (Math.acos(clamp(up, -1, 1)) / Math.PI) * ROWS,
    row = Math.min(ROWS - 1, Math.floor(high)),
    mid = ((row + 0.5) / ROWS) * Math.PI,
    count = Math.max(
      3,
      Math.round((2 * Math.PI * BALL.r * Math.sin(mid)) / TILE),
    ),
    turn = (Math.atan2(n.x, ahead) / (2 * Math.PI) + 1) * count,
    column = Math.floor(turn),
    way = ((column + 0.5) / count) * Math.PI * 2,
    [out, z] = [Math.cos(way) * Math.sin(mid), Math.cos(mid)];
  return {
    seed: row * 131 + (column % count) * 7919,
    /** From its middle, 0, to its edge, 1. */
    across: Math.abs(turn - column - 0.5) * 2,
    down: Math.abs(high - row - 0.5) * 2,
    /** The way it faces, flat. */
    flat: vec(
      Math.sin(way) * Math.sin(mid),
      z * LEAN.c - out * LEAN.s,
      z * LEAN.s + out * LEAN.c,
    ),
  };
}
/** How much of a mirror's own glass a point is: 0 in the lead round it. */
const glassAt = (mirror: { across: number; down: number }, facing: number) =>
  // Edge-on the lead is finer than a pixel: it runs together with the glass.
  lerp(
    0.7,
    smooth(0.94, 0.82, Math.max(mirror.across, mirror.down)),
    smooth(0.12, 0.42, facing),
  );
/** How much of a point is the gold band. */
const bandAt = (view: View, hit: Hit) =>
  smooth(BAND.wide + 0.5, BAND.wide - 0.4, offBand(view, hit));

function mirrors(view: View, mood: Mood) {
  const room = tones(ROOMS[mood]),
    flashes = FLASHES[mood].map(rgb),
    // The hotter the hall, the more of them catch a color.
    often = mood === "blazing" ? 0.48 : 0.62,
    bright = mood === "dim" ? 0.18 : 1,
    band = mood === "dim" ? LEAD_AT : GOLD_AT,
    lead = blend(room(0.05), [40, 24, 70], 0.45);
  return (hit: Hit, lit: Lit): Rgb => {
    const gold = bandAt(view, hit);
    if (gold === 1) return metal(band, hit, lit);
    const mirror = mirrorAt(hit.n),
      { seed, across, down, flat } = mirror,
      random = seeded(seed),
      [a, b, c, d] = [random(), random(), random(), random()],
      seen = unit(
        view.turn(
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
    let color = room(
      clamp(0.36 + y * 0.42 - x * 0.12 + (d - 0.5) * 0.36) *
        (0.5 + 0.5 * lit.open),
    );
    if (flashes.length && d > often)
      color = blend(color, flashes[Math.floor(a * flashes.length)], 0.58);
    color = added(
      color,
      [255, 250, 230],
      glass * smooth(0, 0.6, y) * 0.5 * bright,
    );
    // The far side of each mirror's bevel.
    if (across + down > 1.5) color = added(color, WHITE, 0.22 * bright);
    color = added(
      color,
      WHITE,
      smooth(0.9, 0.985, -seen.x * 0.42 + seen.y * 0.43 + seen.z * 0.8) *
        0.9 *
        bright,
    );
    color = blend(lead, color, glassAt(mirror, hit.seen.z));
    return gold ? blend(color, metal(band, hit, lit), gold) : color;
  };
}
export function paintBall(ctx: Ctx, v: number, mood: Mood) {
  const view = VIEWS[v],
    lit = lightIn(view, MIRROR_BALL),
    color = mirrors(view, mood);
  paintField(ctx, MIRROR_BALL, view, (hit) => color(hit, lit(hit)));
}
/** Laid over it: every mirror turned the same way, as one sheet of light. */
export function paintAimed(ctx: Ctx, v: number) {
  const view = VIEWS[v];
  paintField(ctx, MIRROR_BALL, view, (hit): Paint => {
    const streak = 0.5 + 0.5 * Math.cos((hit.x - hit.y * 0.7) * 0.055 + 0.5);
    return [
      ...blend([196, 226, 255], WHITE, streak),
      (0.5 + 0.45 * streak) *
        smooth(0.1, 0.4, hit.seen.z) *
        glassAt(mirrorAt(hit.n), hit.seen.z) *
        (1 - bandAt(view, hit)),
    ];
  });
}
/** The light in its gold band once it is cross. */
export function paintBandLight(ctx: Ctx, v: number) {
  const view = VIEWS[v];
  paintField(ctx, MIRROR_BALL, view, (hit): Paint => {
    const off = offBand(view, hit),
      core = smooth(BAND.wide + 0.6, BAND.wide * 0.3, off),
      halo = smooth(BAND.wide * 3, 0, off);
    return [
      ...blend([255, 120, 60], [255, 246, 190], core),
      Math.min(1, core * 0.85 + halo * 0.45) * smooth(0, 0.35, hit.seen.z),
    ];
  });
}
