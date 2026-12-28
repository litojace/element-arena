// Its paper: creased, thin, lit through by the fire over its head, burned
// away along the top.
import { line, through, type Ctx } from "../kit/brush";
import { clamp, smooth, type Paint, type Ramp, type Rgb } from "../kit/color";
import { rough } from "../kit/noise";
import { blend, tones } from "../kit/solid";
import { vec } from "../kit/view";
import { ball, type Field } from "../own-kit/field";
import { added, litIn, metal, type Lit } from "../own-kit/light";
import { paintField, type Hit } from "../own-kit/march";
import {
  BRASS,
  CHAR,
  COLD_TONES,
  EMBER,
  GLOW,
  LINE,
  PAPER_TONES,
  SCORCH,
} from "./palette";
import { HOOP, LANTERN, VIEWS, betweenRibs, burntTo, skinAt } from "./shape";

/** Lit by its hair, or with its hair gone out. */
export const LIGHTS = ["lit", "out"] as const;
export type Light = (typeof LIGHTS)[number];
interface Fire {
  tones: Ramp;
  /** How far its light carries down the paper, and how strong it is. */
  carries: number;
  strong: number;
  ember: number;
}
const FIRES: Record<Light, Fire> = {
  lit: { tones: PAPER_TONES, carries: 46, strong: 1.05, ember: 1 },
  out: { tones: COLD_TONES, carries: 20, strong: 0, ember: 0.35 },
};
const FIRE_AT = vec(0, 196, 6);
/** How far down its far wall shows through the hole. */
const WALL_FOOT = 128;
const rgbOf = (c: readonly [number, number, number]): Rgb => [...c];

function paperAt(hit: Hit, lit: Lit, fire: Fire): Rgb {
  const tone = tones(fire.tones),
    { x, y, z } = hit.p,
    crease = rough({ x: x * 0.07, y: y * 0.1, z: z * 0.07 }, 3) - 0.5,
    fold = Math.abs(
      rough({ x: x * 0.045, y: y * 0.06, z: z * 0.045 }, 9) - 0.5,
    ),
    far = Math.hypot(x - FIRE_AT.x, y - FIRE_AT.y, z - FIRE_AT.z),
    through =
      Math.exp(-Math.max(0, far - 40) / fire.carries) *
      fire.strong *
      (0.45 + 0.55 * clamp(hit.seen.z));
  let c = tone(0.2 + lit.light * 0.66 + through * 0.42 + crease * 0.22);
  c = added(c, rgbOf(GLOW), through * 0.55);
  // A sharp fold here and there catches the light on one side.
  c = added(c, [255, 236, 190], smooth(0.03, 0, fold) * 0.08);
  // The bamboo shows through as a shadow.
  return blend(c, tone(0), smooth(0.3, 0.05, betweenRibs(y)) * 0.42);
}
/** Brown, then black, then a thin edge still burning, `left` under the edge. */
function burnt(paper: Rgb, left: number, ember: number): Rgb {
  const scorched = blend(paper, rgbOf(SCORCH), smooth(26, 8, left) * 0.75),
    black = blend(scorched, rgbOf(CHAR), smooth(12, 5, left));
  return blend(black, rgbOf(EMBER), smooth(3.4, 1.6, left) * ember);
}
export function paintPaper(ctx: Ctx, view: number, light: Light) {
  const fire = FIRES[light],
    litBy = litIn(VIEWS[view]);
  paintField(
    ctx,
    LANTERN,
    VIEWS[view],
    (hit) =>
      burnt(
        paperAt(hit, litBy(hit, LANTERN), fire),
        burntTo(view, hit.p) - hit.p.y,
        fire.ember,
      ),
    { shows: ({ p }) => smooth(-0.4, 0.4, burntTo(view, p) - p.y) },
  );
}

/** The far wall from inside, where the hair has burned the paper black. */
export function paintInside(ctx: Ctx, view: number) {
  const { turn } = VIEWS[view],
    far: Field = (x, y, z) =>
      0.6 *
      Math.max(
        Math.abs(Math.hypot(x, z) - skinAt(y) + 3) - 0.6,
        WALL_FOOT - y,
        y - 186,
        // The near side is the paper's own.
        turn(vec(x, y, z)).z,
      );
  paintField(
    ctx,
    far,
    VIEWS[view],
    ({ p }) => {
      const left = burntTo(view, p) - p.y,
        wall = blend([58, 18, 14], [22, 8, 9], smooth(4, 26, left));
      return blend(wall, rgbOf(EMBER), smooth(3, 1.4, left) * 0.6);
    },
    { shows: ({ p }) => smooth(-0.4, 0.4, burntTo(view, p) - p.y) },
  );
}

const ROUND = ball(vec(0, 0, 0), vec(HOOP.thick, HOOP.tall, HOOP.thick));
/** Its near side dips, for we see it a little from above. */
const hoopIn =
  (view: number): Field =>
  (x, y, z) =>
    ROUND(
      Math.hypot(x, z) - HOOP.r,
      y - HOOP.y + HOOP.dips * (VIEWS[view].turn({ x, y, z }).z / HOOP.r),
      0,
    ) * 0.9;
export function paintHoop(ctx: Ctx, view: number, light: Light) {
  const litBy = litIn(VIEWS[view]),
    { turn } = VIEWS[view],
    hoop = hoopIn(view);
  paintField(
    ctx,
    hoop,
    VIEWS[view],
    (hit) => {
      const brass = metal(BRASS, hit, litBy(hit, hoop));
      return light === "lit" ? brass : blend(brass, [92, 70, 58], 0.45);
    },
    { shows: ({ p }) => smooth(-3, 1, turn(p).z) },
  );
  // A line where it sits against the paper.
  const brim = Array.from({ length: 41 }, (_, i) => {
    const a = (i / 40) * Math.PI,
      x = Math.cos(a) * (HOOP.r + HOOP.thick * 0.3);
    return { x, y: -HOOP.y - HOOP.tall * 0.98 + HOOP.dips * Math.sin(a) };
  });
  line(ctx, through(brim), LINE, 2.6);
}

/** A chapter's burns: how far down they reach, how hot, and the holes in them. */
const BURNS: Record<number, { reach: number; hot: number; holes: Hole[] }> = {
  2: {
    reach: 20,
    hot: 0.75,
    holes: [
      { a: -72, y: 128, r: 6.5 },
      { a: 66, y: 134, r: 5 },
      { a: 158, y: 122, r: 7 },
    ],
  },
  3: {
    reach: 36,
    hot: 1,
    holes: [
      { a: -72, y: 128, r: 9.5 },
      { a: 66, y: 134, r: 7.5 },
      { a: 158, y: 122, r: 10 },
      { a: 52, y: 60, r: 7 },
      { a: -78, y: 74, r: 8.5 },
      { a: 112, y: 92, r: 7.5 },
      { a: -140, y: 80, r: 8 },
    ],
  },
};
/** `a`: degrees round it from its face, to its left. */
interface Hole {
  a: number;
  y: number;
  r: number;
}
export const BURNT_CHAPTERS = [2, 3] as const;
/** What a chapter burns more of it, laid over its paper: fire creeping down in tongues, and holes. */
export function paintBurns(ctx: Ctx, view: number, chapter: 2 | 3) {
  const { reach, hot, holes } = BURNS[chapter],
    HOT: Rgb = [255, 150, 46];
  paintField(ctx, LANTERN, VIEWS[view], ({ p }): Paint => {
    const a = Math.atan2(p.x, p.z),
      ragged = rough(
        { x: Math.sin(a) * 5, y: p.y * 0.03, z: Math.cos(a) * 5 },
        12,
      ),
      left = burntTo(view, p) - p.y;
    if (left < 0) return [0, 0, 0, 0];
    // How far inside the burn a point is, in units.
    let deep = reach * (0.45 + 1.1 * ragged) - left;
    for (const hole of holes) {
      const turn = a - (hole.a * Math.PI) / 180,
        across = Math.atan2(Math.sin(turn), Math.cos(turn)) * skinAt(p.y),
        away = Math.hypot(across, p.y - hole.y);
      deep = Math.max(
        deep,
        hole.r *
          (0.75 + 0.5 * rough({ x: across * 0.2, y: p.y * 0.2, z: 1 }, 4)) -
          away,
      );
    }
    // Brown outside it, an edge that burns, black within.
    const glowing = smooth(-1.6, 0, deep) * smooth(3.2, 0.8, deep) * hot,
      black = smooth(0.2, 2.4, deep) * smooth(3, 6, left),
      brown = smooth(-9, 0, deep) * 0.6,
      base = blend(rgbOf(SCORCH), rgbOf(CHAR), black);
    return [
      ...blend(base, HOT, glowing),
      Math.max(brown, black * 0.94, glowing),
    ];
  });
}
