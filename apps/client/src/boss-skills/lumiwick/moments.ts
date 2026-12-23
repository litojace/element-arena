// Lumiwick's own moments: scraps knocked off it, flames that go round it when
// it is dizzy, one more tier of its shade for a new chapter, and the sky
// lanterns it lets go, one by one, when it is beaten.
import type { Moment, MomentKind } from "../kit/moments";
import { clamp, easeOut, hash, mix, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { thrownRound } from "../kit/thrown";
import { drawFlame, drawScraps, hemOf } from "./lantern";
import { LANTERN } from "./palette";

export const MOMENT_LIFE: Record<MomentKind, number> = {
  chapter: 2,
  hurt: 0.7,
  stagger: 1.4,
  beaten: 3.4,
};
/** When the tier starts to open, is whole, and folds away (s). */
const OPENS = 0.15,
  WHOLE = 0.6,
  FOLDS = 1.45;

function chapter(stage: Stage, m: Moment) {
  const hem = hemOf(stage),
    up = stage.boss.y - hem.y,
    out = clamp((m.age - OPENS) / (WHOLE - OPENS)),
    show = smooth((m.age - OPENS) / 0.1) * (1 - smooth((m.age - FOLDS) / 0.4)),
    frame = Math.min(3, Math.floor(out * 4)),
    // Each frame grows into the next.
    grows = 1 + 0.12 * (out * 4 - frame) * (out < 1 ? 1 : 0),
    look = { scale: 0.8 * grows, alpha: show };
  if (show > 0.01) {
    stage.put(`tier-far-${frame}`, hem.x, stage.boss.y, up - 8, {
      ...look,
      depth: stage.behindBoss(),
    });
    stage.put(`tier-near-${frame}`, hem.x, stage.boss.y, up - 8, {
      ...look,
      depth: stage.beforeBoss(),
    });
  }
  // A breath of its fire blows the scraps out of the folds.
  drawScraps(
    stage,
    thrownRound(
      m.x,
      m.y,
      70,
      stage.low ? 7 : 16,
      [120, 330],
      [60, 260],
      m.seed,
    ),
    m.age - 0.4,
    1.3,
    up,
  );
}
/** Its sky lanterns: the first from round it, the rest from all over the terrace. */
function skyLanterns(low: boolean, grand: boolean) {
  const own = low ? 6 : 10;
  return Array.from({ length: grand ? 22 : own }, (_, i) =>
    i < own
      ? { far: [40, 70], after: i * 0.15, bright: false }
      : // They answer it, farther and farther out.
        { far: [130, 260], after: 0.5 + (i - own) * 0.09, bright: i % 2 > 0 },
  );
}
function beaten(stage: Stage, m: Moment) {
  const grand = stage.fx.lavish && !stage.calm;
  for (const [i, { far: ring, after, bright }] of skyLanterns(
    stage.low,
    grand,
  ).entries()) {
    const s = m.seed + i * 7,
      since = m.age - 0.12 - after;
    if (since <= 0) continue;
    const a = ((i * 0.38) % 1) * TAU,
      far = ring[0] + ring[1] * hash(s),
      up = 10 + since * (74 + 34 * hash(s + 1)),
      size = (0.5 + 0.16 * hash(s + 2)) * easeOut(since / 0.35),
      x = m.x + Math.cos(a) * far + Math.sin(since * 1.5 + i) * 9 + since * 12,
      y = m.y + 14 + Math.sin(a) * far * 0.55,
      show = smooth(since / 0.2) * (1 - smooth((m.age - 2.6) / 0.8));
    stage.put("lantern-0", x, y, up, {
      scale: size,
      turn: Math.sin(since * 1.9 + i * 2) * 0.09,
      alpha: show,
      clear: true,
    });
    if (bright) stage.glow(x, y - up - 14, 46, LANTERN.flame[1], 0.4 * show);
  }
  drawScraps(
    stage,
    thrownRound(m.x, m.y, 40, stage.low ? 5 : 10, [60, 190], [90, 240], m.seed),
    m.age,
    1.2,
    60,
  );
}
export function drawMoment(stage: Stage, m: Moment) {
  if (m.kind === "chapter") return chapter(stage, m);
  if (m.kind === "beaten") return beaten(stage, m);
  const hem = hemOf(stage),
    up = m.y - hem.y,
    dizzy = m.kind === "stagger",
    count = dizzy ? (stage.low ? 5 : 10) : 3;
  drawScraps(
    stage,
    thrownRound(hem.x, m.y, 40, count, [60, 170], [50, 170], m.seed),
    m.age,
    MOMENT_LIFE.hurt,
    up + 40,
  );
  if (!dizzy) return;
  // Three sparks of its own fire go round it.
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + m.age * 5;
    drawFlame(
      stage,
      hem.x + Math.cos(a) * 66,
      m.y,
      mix(up + 70, up + 84, Math.sin(a) * -0.5 + 0.5),
      {
        size: 0.45 * smooth(m.age / 0.15) * smooth((1.4 - m.age) / 0.35),
        seed: i,
        depth: Math.sin(a) > 0 ? stage.beforeBoss() : stage.behindBoss(),
      },
    );
  }
}
