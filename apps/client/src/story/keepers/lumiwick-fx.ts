/**
 * What "A Place to Land" paints on the Sky Terrace (docs/story/chapter-6.md
 * on claude/story-design, section 8), over the raid's own braziers, embers
 * and gusts: your ring marked in cream, a column of light over each brazier
 * that grows with the count to the piers' height, and Pyranda's shiver
 * where it holds its ring alone. Drawn every frame through the effects
 * engine (fx-engine.ts) from the snapshot and the scene's clock.
 *
 * Everything fades (CLAUDE.md, "Effects fade in and out"): the columns
 * follow the braziers' flames, which the room sinks when a go is lost.
 * Reduce motion: three still heights with fades between, a still ring and
 * a still shiver.
 */
import type { Snapshot } from "@arena/shared";
import { A_PLACE_TO_LAND as P } from "../../../../../packages/shared/src/story/a-place-to-land";
import { smoothstep } from "../../animation/fade-curves";
import type { Fx } from "../../fx-engine";
import { landingState } from "./lumiwick";

/** A column at its tallest: the piers' height, from the bowl up (world px). */
const COLUMN = { tall: 230, foot: 26, bowl: 34 } as const;
/** How long your ring's mark takes to come in and go (s). */
const MARK_FADE = 0.3;
const CREAM = 0xfff2d6;
const FLAME = 0xffb45c;
const CORE = 0xfff0c8;

/**
 * How tall a column stands (0-1) at a share of the count. Reduce motion:
 * three still steps, each rising over a twentieth of the count.
 */
export function columnRise(share: number, reduced: boolean): number {
  if (!reduced) return smoothstep(0, 1, share);
  const step = (from: number) => smoothstep(from, from + 0.05, share) / 3;
  return step(0) + step(1 / 3) + step(2 / 3);
}

const marks = new WeakMap<Fx, { clock: number; alpha: number }>();
/** Your ring's mark, eased in and out by the clock. */
function markAlpha(fx: Fx, clock: number, shown: boolean) {
  const last = marks.get(fx) ?? { clock, alpha: 0 };
  const by = Math.min(0.1, Math.max(0, clock - last.clock)) / MARK_FADE;
  const alpha = Math.min(1, Math.max(0, last.alpha + (shown ? by : -by)));
  marks.set(fx, { clock, alpha });
  return alpha;
}

export function drawPlaceToLand(
  fx: Fx,
  state: Snapshot,
  clock: number,
  low: boolean,
  reduced: boolean,
) {
  const landing = landingState(state.raid);
  if (!landing) {
    marks.delete(fx);
    return;
  }
  const { holders, yours, wonAt } = landing;
  const mark = markAlpha(fx, clock, yours !== undefined && wonAt === undefined);
  if (yours !== undefined && mark > 0)
    yourRing(fx, P.rings[yours]!, mark, clock, reduced);
  for (const [i, b] of (state.raid!.braziers ?? []).entries())
    column(fx, b, columnRise(b.progress, reduced), clock + i, low, reduced);
  const shaker = state.players.find(
    (p) => p.character === "pyranda" && holders?.indexOf(p.id) !== yours,
  );
  if (shaker && holders?.includes(shaker.id) && wonAt === undefined)
    shiver(fx, shaker, clock, reduced);
}

/** The ring that is yours: a cream line outside the raid's own. */
function yourRing(
  fx: Fx,
  ring: { x: number; y: number },
  alpha: number,
  clock: number,
  reduced: boolean,
) {
  const swell = reduced ? 0 : Math.sin(clock * 3) * 2;
  const r = P.radius + 11 + swell;
  fx.floorSolid
    .lineStyle(8, 0x140b1c, 0.55 * alpha)
    .strokeCircle(ring.x, ring.y, r)
    .lineStyle(4, CREAM, alpha)
    .strokeCircle(ring.x, ring.y, r);
}

/** Light standing up out of a bowl, wide at its foot and thinning out. */
function column(
  fx: Fx,
  bowl: { x: number; y: number },
  rise: number,
  clock: number,
  low: boolean,
  reduced: boolean,
) {
  if (rise <= 0) return;
  const breath = reduced ? 1 : 1 + Math.sin(clock * 5) * 0.04;
  const top = COLUMN.tall * rise * breath;
  const foot = bowl.y - COLUMN.bowl;
  fx.at(bowl.y);
  // Slices that thin and fade upward: no hard top edge.
  const slices = low ? 6 : 12;
  for (const [width, color, light] of [
    [COLUMN.foot, FLAME, 0.34],
    [COLUMN.foot * 0.45, CORE, 0.42],
  ] as const)
    for (let i = 0; i < slices; i++) {
      const u = i / slices,
        v = (i + 1) / slices,
        half = (k: number) => width * (0.5 + 0.5 * rise) * (1 - 0.55 * k);
      fx.g.fillStyle(color, light * (1 - u) * (0.5 + 0.5 * rise)).fillPoints(
        [
          { x: bowl.x - half(u), y: foot - top * u },
          { x: bowl.x + half(u), y: foot - top * u },
          { x: bowl.x + half(v), y: foot - top * v },
          { x: bowl.x - half(v), y: foot - top * v },
        ],
        true,
      );
    }
  fx.glow(bowl.x, foot, 46 + 30 * rise, FLAME, 0.4 * rise);
  fx.at(null);
}

/** Two small shake lines on each side of a fighter that trembles and stays. */
function shiver(
  fx: Fx,
  at: { x: number; y: number },
  clock: number,
  reduced: boolean,
) {
  const shake = reduced ? 0 : Math.sin(clock * 16) * 1.5;
  for (const side of [-1, 1])
    for (const [out, tall] of [
      [30, 9],
      [38, 6],
    ] as const) {
      const x = at.x + side * (out + shake),
        y = at.y - 26;
      const line = Array.from({ length: 5 }, (_, i) => ({
        x: x + side * (i % 2 ? 2.5 : -1),
        y: y - tall + (i * tall) / 2,
      }));
      fx.solid.lineStyle(4.5, 0x140b1c, 0.7).strokePoints(line);
      fx.solid.lineStyle(2, CREAM, 1).strokePoints(line);
    }
}
