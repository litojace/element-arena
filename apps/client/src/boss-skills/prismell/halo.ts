// Halo Crush: cut gems hang in a ring that closes on its mark, hold still for
// a beat, and come down as a ring of glass. They leave its gap open all along.
import { PRISMATAIL } from "../../../../../packages/shared/src/raid-prismatail";
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { clearsAt, goneBy, leftOf } from "../kit/aftermath";
import type { Landing } from "../kit/landings";
import { smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import type { Throw } from "../kit/thrown";
import { breaks, drawPanes, drawSplinters, drawTeeth, lit } from "./glass";
import { deep, GLASS, SPECTRUM } from "./palette";

/** Its crystals start to go this long after they strike, or stand there as if
 * they still hurt (s). */
const CLEARS = 0.3;
export const HALO_LIFE = goneBy(CLEARS) + 0.08;
const { width: BAND, gap: GAP } = PRISMATAIL.halo;
/** How far out the ring starts from where it lands (raid-prismatail-art.ts). */
const CLOSES = 170;
/** How high the gems hang (px), and when they drop (of its wind-up). */
const HANGS = 44,
  DROPS = 0.93;

/** Places round the ring, none of them over the gap. */
function* round(stage: Stage, gap: number, drift = 0) {
  const count = stage.low ? 6 : 9,
    open = TAU - 2 * GAP;
  for (let i = 0; i < count; i++)
    yield {
      i,
      a: gap + GAP + (open * (i + 0.5 + drift)) / count,
      // The colors in their order, as they lie in the ring of glass.
      color: SPECTRUM[Math.floor(((i + 0.5) / count) * 6)],
    };
}
export function haloWarning(stage: Stage, w: RaidWarning) {
  const u = stage.progress(w),
    radius = w.radius + (1 - u) * CLOSES,
    // They sway round the ring, and are still for the last beat.
    drift = 0.42 * Math.sin(u * 13) * (1 - smooth((u - 0.45) / 0.3)),
    up =
      HANGS * smooth(u / 0.25) * (1 - smooth((u - DROPS) / (1 - DROPS)) ** 2) +
      18;
  for (const { i, a, color } of round(stage, w.gapAngle ?? 0, drift)) {
    const x = w.x + Math.cos(a) * radius,
      y = w.y + Math.sin(a) * radius,
      show = smooth((u - 0.02 * i) / 0.14);
    if (show < 0.02 || !stage.sees(x, y, 40, 90)) continue;
    stage.fx.floorSolid
      .fillStyle(GLASS.line, 0.2 * show)
      .fillEllipse(x, y, 26 - up * 0.16, 13 - up * 0.08);
    stage.put(
      `gem-${Math.floor(u * 22 * (1 - 0.5 * u) + i) % 4}`,
      x,
      y,
      up + 4 * Math.sin(u * 16 + i) * (1 - u),
      {
        scale: 0.85 * show,
        tint: color,
        alpha: show,
      },
    );
  }
}
export function drawHalo(stage: Stage, hit: Landing<{ glass: Throw[] }>) {
  const { cast, age, kept, warning } = hit,
    gap = warning?.gapAngle ?? 0,
    seed = cast.id * 29,
    left = leftOf(age, Math.min(CLEARS, clearsAt(hit, stage.state)));
  if (age < 0.6)
    drawPanes(
      stage,
      cast,
      {
        inner: cast.radius - BAND,
        outer: cast.radius + BAND,
        from: gap + GAP,
        to: gap + TAU - GAP,
      },
      {
        size: 40,
        seed,
        color: (across, chance) =>
          chance > 0.8
            ? GLASS.white
            : deep(SPECTRUM[Math.floor(across * 6) % 6], 0.3 * chance),
        alpha: (_, chance) =>
          0.88 *
          smooth(age / 0.04) *
          (1 - smooth((age - 0.1 - 0.15 * chance) / 0.3)),
      },
    );
  for (const { i, a, color } of round(stage, gap))
    drawTeeth(
      stage,
      cast.x + Math.cos(a) * cast.radius,
      cast.y + Math.sin(a) * cast.radius + 10,
      age - 0.012 * (i % 3),
      {
        scale: 0.78,
        tint: lit(color, 0.15),
        left,
        seed: seed + i * 3,
      },
    );
  kept.glass ??= breaks(stage, cast.x, cast.y, cast.radius, 14, seed).filter(
    (t) => {
      const a = Math.atan2(t.from.y - cast.y, t.from.x - cast.x);
      return Math.cos(a - gap) < Math.cos(GAP);
    },
  );
  drawSplinters(stage, kept.glass, age, { colors: SPECTRUM, left });
}
