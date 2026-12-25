// Fan Display: glass feathers open round its shell one by one, each in its
// slice's color; the one it means lights up, and its whole slice of the floor
// flashes, pane after pane, from the shell outward.
import { PRISM_COLORS } from "../../../../../packages/shared/src/raid-prismatail";
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { clearsAt, leftOf } from "../kit/aftermath";
import type { Landing } from "../kit/landings";
import { overshoot, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import type { Throw } from "../kit/thrown";
import { drawPanes, drawSplinters, flare, FOOT, lit, shellOf } from "./glass";
import { deep, GLASS } from "./palette";

export const FAN_LIFE = 1.25;
/** Where a feather's quill starts from its middle (px). */
const QUILL = 46;
/**
 * When the light has reached the slice's far edge, and is gone (s): on whoever
 * stands in it by the first frames, as the hit is.
 */
const REACHES = 0.04,
  GONE = 0.7;

const slotsOf = (w: RaidWarning | undefined) => ({
  count: w?.prismCount ?? 6,
  hot: w?.prismIndex ?? 0,
});
/** One feather, lying out from under the shell in its slice's direction. */
function feather(
  stage: Stage,
  i: number,
  count: number,
  o: { open: number; scale: number; tint: number; alpha: number },
) {
  if (o.open < 0.03 || o.alpha < 0.02) return;
  const a = (i / count) * TAU,
    { x, y } = stage.boss;
  stage.put(
    "plume-0",
    x + Math.cos(a) * QUILL,
    y + FOOT - 8 + Math.sin(a) * QUILL * 0.8,
    0,
    {
      scale: o.scale,
      tall: o.open,
      turn: a + Math.PI / 2,
      tint: o.tint,
      alpha: o.alpha,
      // Each lies under the shell, whichever way it points.
      depth: Math.min(stage.behindBoss(), stage.fx.standDepth(y)),
    },
  );
}
export function fanWarning(stage: Stage, w: RaidWarning) {
  const u = stage.progress(w),
    { count, hot } = slotsOf(w),
    light = smooth((u - 0.55) / 0.4);
  for (let i = 0; i < count; i++) {
    // They open round from the one opposite, so that the one it means is last.
    const turn = (i - hot + count) % count,
      late = Math.abs(((turn + count / 2) % count) - count / 2),
      order = 1 - late / (count / 2),
      open = overshoot((u - 0.02 - 0.3 * order) / 0.22),
      mine = i === hot;
    feather(stage, i, count, {
      open: Math.max(0, open),
      scale: mine ? 1.1 + 0.25 * light : 1,
      tint: mine ? lit(PRISM_COLORS[i], 0.5 * light) : PRISM_COLORS[i],
      alpha: mine ? 1 : 1 - 0.4 * light,
    });
  }
  const { shell } = shellOf(stage);
  flare(
    stage.fx.solid,
    shell.x,
    shell.y,
    14 + 26 * light,
    deep(PRISM_COLORS[hot], 0.25),
    light,
    u,
  );
}
export function drawFan(stage: Stage, hit: Landing<{ glass: Throw[] }>) {
  const { cast, age, kept, warning } = hit,
    { count, hot } = slotsOf(warning),
    a = (hot / count) * TAU,
    half = Math.PI / count,
    color = PRISM_COLORS[hot],
    seed = cast.id * 23,
    left = leftOf(age, clearsAt(hit, stage.state));
  if (age < GONE)
    drawPanes(
      stage,
      cast,
      { inner: 0, outer: cast.radius, from: a - half, to: a + half },
      {
        size: 92,
        seed,
        color: (_, chance) =>
          chance > 0.8
            ? lit(color, 1.2 - age * 1.6)
            : deep(color, 0.12 + 0.36 * chance),
        alpha: (far, chance) => {
          const since = age - far * REACHES;
          return since < -0.03
            ? 0
            : 0.86 *
                smooth((since + 0.03) / 0.05) *
                (1 - smooth((since - 0.1 - 0.16 * chance) / 0.3));
        },
      },
    );
  // The feather that struck is spent; the others fold away.
  for (let i = 0; i < count; i++)
    if (i !== hot)
      feather(stage, i, count, {
        open: 1 - 0.7 * smooth(age / 0.3),
        scale: 1,
        tint: PRISM_COLORS[i],
        alpha: 0.6 * (1 - smooth(age / 0.3)),
      });
  const { shell } = shellOf(stage);
  flare(
    stage.fx.solid,
    shell.x,
    shell.y,
    76 * (1 - smooth(age / 0.4)),
    deep(color, 0.25),
    1 - smooth(age / 0.4),
    age,
  );
  kept.glass ??= Array.from({ length: stage.low ? 6 : 12 }, (_, i) => ({
    from: {
      x: cast.x + Math.cos(a) * (70 + (i % 4) * 22),
      y: cast.y + FOOT + Math.sin(a) * (70 + (i % 4) * 22),
    },
    angle: a + (((i * 7) % 12) / 12 - 0.46) * half * 1.7,
    speed: 170 + ((i * 5) % 12) * 26,
    up: 120 + ((i * 3) % 7) * 30,
    seed: seed + i * 11,
  }));
  drawSplinters(stage, kept.glass, age, {
    colors: [color, deep(color, 0.3), GLASS.white],
    left,
  });
}
