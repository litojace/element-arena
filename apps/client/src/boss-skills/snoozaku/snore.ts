// Thunder Snore: with every breath a thunderhead rolls out over the court,
// and the Quiet Zone is the eye of it. It hurts all four seconds, so the
// storm stands all four seconds.
import {
  quietZoneAt,
  SOMNARA,
  type RaidWarning,
} from "../../../../../packages/shared/src/raid";
import { ringLine } from "../../../../../packages/shared/src/raid-safe-place";
import type { Landing } from "../kit/landings";
import { easeOut, hash, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import {
  drawGloom,
  drawPuff,
  drawBreath,
  drawRollOut,
  type Round,
} from "./clouds";
import { DREAM } from "./palette";

export const CLEARS_LIFE = 0.8;
/** One snore, in and out (s), and how long its cloud rolls. */
const BREATH = 1,
  ROLLS = 1.25;
/** How long a bolt is seen (s): one or two to a breath, never quicker. */
const BOLT = 0.34;
/** Where the heads of the storm stand: round the court, clear of its middle. */
const HEADS = [
  [190, 170],
  [560, 120],
  [1030, 125],
  [1410, 180],
  [1470, 520],
  [1330, 800],
  [800, 850],
  [270, 810],
  [110, 500],
] as const;

const eyeOf = (w: RaidWarning, time: number): Round => ({
  ...quietZoneAt(
    { x: w.x, y: w.y, startedAt: w.startedAt ?? w.at - SOMNARA.song.seconds },
    time,
  ),
  radius: w.radius,
});
/** How much of a cloud is left as the eye comes near: it parts, over 40 px. */
const clearOf = (eye: Round, x: number, y: number, room: number) =>
  smooth((Math.hypot(x - eye.x, y - eye.y) - eye.radius - room) / 40);

/** The wall of cloud that turns about the eye, just outside its edge. */
function wall(stage: Stage, eye: Round, show: number, surge: number) {
  const count = Math.round((eye.radius * TAU) / (stage.low ? 128 : 72));
  for (let i = 0; i < count; i++) {
    const a = (i / count) * TAU + stage.sway * 0.3,
      s = i * 5,
      // Two rows, one behind the other, so no gap shows.
      far = eye.radius + (i % 2 ? 54 : 36) + 8 * surge,
      x = eye.x + Math.cos(a) * far,
      y = eye.y + Math.sin(a) * far;
    if (stage.sees(x, y, 60, 80))
      drawPuff(stage, x, y + 14, 0, s, {
        scale:
          ((i % 2 ? 0.98 : 0.66) + 0.18 * hash(s + 2)) *
          (1 + 0.1 * surge) *
          show,
        alpha: show,
        tint: DREAM.storm,
      });
  }
}
/** How hard it is blowing, `t` seconds in (0 to 1): each breath swells and sinks. */
const blowing = (t: number) => {
  const u = (t % BREATH) / BREATH;
  return smooth(u / 0.22) * (1 - smooth((u - 0.3) / 0.6));
};
/** A little bolt out of one of the heads: up and gone in a third of a second. */
function bolt(
  { fx }: Stage,
  x: number,
  ground: number,
  age: number,
  seed: number,
) {
  const show = smooth(age / 0.08) * smooth((BOLT - age) / 0.2);
  if (show <= 0.01) return;
  const down = [0, 26, 22, 56],
    side = [6, -10, 4, -8].map((s) => (hash(seed) > 0.5 ? s : -s)),
    top = ground - 30;
  for (const [wide, color] of [
    [9, DREAM.gold[0]],
    [4.5, DREAM.gold[3]],
  ]) {
    fx.solid.lineStyle(wide, color, show).beginPath();
    down.forEach((d, i) =>
      i
        ? fx.solid.lineTo(x + side[i], top + d)
        : fx.solid.moveTo(x + side[i], top + d),
    );
    fx.solid.strokePath();
  }
}
/** How wide the Quiet Zone's rim is on Low (px). */
const RIM = 5;
/**
 * On Low no dark sets the Quiet Zone off, and its pale teal is lost on the
 * pale court: there its water is deeper, in a deep rim that ends at its edge.
 */
function deepenEye(stage: Stage, eye: Round, show: number) {
  if (!stage.low) return;
  const [deep, water] = DREAM.quiet;
  stage.fx.essential(() =>
    stage.fx.floorSolid
      .fillStyle(water, 0.24 * show)
      .fillCircle(eye.x, eye.y, eye.radius)
      .lineStyle(RIM, deep, 0.9 * show)
      .strokeCircle(eye.x, eye.y, eye.radius + ringLine(0, RIM)),
  );
}
export function snoreWarning(stage: Stage, w: RaidWarning) {
  const start = w.startedAt ?? w.at - SOMNARA.song.seconds,
    t = stage.time - start,
    eye = eyeOf(w, stage.state.time),
    show = smooth(t / 0.3),
    surge = blowing(t);
  drawGloom(stage, eye, (0.46 + 0.14 * surge) * show);
  deepenEye(stage, eye, show);
  for (const [i, [x, y]] of HEADS.entries()) {
    if (stage.low && i % 2) continue;
    const parted = clearOf(eye, x, y - 50, 100);
    if (!parted || !stage.sees(x, y, 130, 160)) continue;
    const grown = easeOut((t - 0.05 * i) / 0.45);
    if (grown > 0.02)
      stage.put(`head-${i % 3}`, x, y, 0, {
        scale: (stage.low ? 0.8 : 0.94) * (1 + 0.05 * surge),
        tall: grown,
        flip: i % 2 > 0,
        alpha: smooth(grown * 2) * parted,
        tint: DREAM.storm,
      });
    // They thunder in turn, on the breath.
    if (!stage.calm && (i + Math.floor(t / BREATH)) % 4 === 0)
      bolt(stage, x, y + 6, (t % BREATH) - 0.12, i + t / BREATH);
  }
  const now = Math.floor(t / BREATH),
    breaths = [now - 1, now].filter((n) => n >= 0);
  for (const n of breaths)
    drawRollOut(
      stage,
      stage.boss.x,
      stage.boss.y + 20,
      [70, 700],
      (t - n * BREATH) / ROLLS,
      {
        count: stage.low ? 4 : 10,
        size: [0.7, 1.25],
        tint: DREAM.storm,
        seed: n * 40 + 1,
        seen: (x, y) => clearOf(eye, x, y, 50),
      },
    );
  wall(stage, eye, show, surge);
  // The snore itself.
  for (const n of breaths)
    drawBreath(stage, t - n * BREATH, {
      picture: (i) => `zee-${(i + n) % 2}`,
      count: stage.low ? 2 : 3,
      far: 125,
      high: 150,
      life: 1.3,
      scale: 1.15,
    });
}
/** Woken by its own snore: the storm tears open from the eye and is gone. */
export function drawClears(stage: Stage, { age, warning }: Landing) {
  if (!warning) return;
  const eye = eyeOf(warning, Infinity),
    u = age / CLEARS_LIFE,
    out = 260 * easeOut(u);
  // The dark draws back from the eye: its opening grows.
  drawGloom(
    stage,
    { ...eye, radius: eye.radius + out * 0.8 },
    0.46 * (1 - smooth(u * 1.5)),
  );
  const count = stage.low ? 6 : 12;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * TAU + warning.id,
      r = eye.radius + 30 + out * 0.6,
      x = eye.x + Math.cos(a) * r,
      y = eye.y + Math.sin(a) * r;
    if (stage.sees(x, y, 60, 60))
      drawPuff(stage, x, y + 12, 18 * u, i * 5, {
        scale: 0.8 * (1 - 0.75 * u),
        alpha: 1 - smooth(u * 1.2),
        tint: DREAM.storm,
      });
  }
  // Each head of the storm thins out and shrinks as it stands.
  const goes = smooth(u * 1.15);
  for (const [i, [x, y]] of HEADS.entries())
    if (!(stage.low && i % 2) && stage.sees(x, y, 130, 160))
      stage.put(`head-${i % 3}`, x, y - 10 * goes, 0, {
        scale: (stage.low ? 0.8 : 0.94) * (1 - 0.4 * goes),
        flip: i % 2 > 0,
        alpha: (1 - goes) * clearOf(eye, x, y - 50, 100),
        tint: DREAM.storm,
      });
}
