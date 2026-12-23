// Shared Meteor: a boulder veined with magma gathers over its mark, lighting
// the floor more the nearer it is, then drops. Shared or not, it splits: dark
// crust outside, molten within, which sets as it lies there.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import { AFTERMATH, clearsAt, leftOf } from "../kit/aftermath";
import { fracture, type Fracture } from "../kit/court";
import type { Landing } from "../kit/landings";
import { clamp, easeOut, hash, mix, smooth } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { thrownRound, type Throw } from "../kit/thrown";
import { breakLight, drawBroken, drawRim, drawShock, drawStones } from "./rock";

export const METEOR_LIFE = AFTERMATH;
/** It gathers overhead, hangs there, then falls (s). */
const FORMS = 1.05,
  FALLS = 0.45,
  HIGH = 290;
/** Bits of its crust. */
const CRUST = 0x9a8583;
/** The middle of the mark, left whole (px). */
const CLEAR = 24;
/** When the melt starts to set, and how long it takes (s). */
const SETS = 0.25,
  SETTING = 0.35;

export function meteorWarning(stage: Stage, w: RaidWarning) {
  const left = w.at - stage.time;
  if (left <= 0 || left > FORMS + FALLS) return;
  const formed = smooth((FORMS + FALLS - left) / FORMS),
    fall = clamp(1 - left / FALLS),
    near = fall ** 2,
    up = HIGH * (1 - fall ** 3) + 26,
    { fx } = stage;
  fx.floorSolid
    .fillStyle(0x1c0f08, 0.42 * formed)
    .fillEllipse(w.x, w.y, mix(70, 130, near), mix(40, 80, near));
  // Its light on the floor says how near it is: a warning, whole on Low too.
  fx.essential(() =>
    stage.glow(
      w.x,
      w.y,
      w.radius * mix(0.5, 1, near),
      0xffa040,
      mix(0.3, 0.8, near) * formed,
      true,
    ),
  );
  // Fire drawn out behind it as it drops.
  if (fall > 0)
    stage.put(`fire-${Math.floor(stage.sway * 14) % 3}`, w.x, w.y, up, {
      scale: 0.86,
      tall: mix(0.5, 1.1, near),
      alpha: smooth(fall / 0.25),
      under: true,
    });
  stage.put(`meteor-${Math.floor(stage.sway * 7 + w.id) % 6}`, w.x, w.y, up, {
    scale: 0.92 * (0.4 + 0.6 * formed),
    alpha: formed,
  });
}
/** The pieces it splits into: where each comes to lie, from its middle (px). */
const PARTS = [
  { half: 0, x: -64, y: 20, scale: 1, turn: -0.12, extra: false },
  { half: 1, x: 64, y: 20, scale: 1, turn: 0.12, extra: false },
  { half: 1, x: 18, y: -56, scale: 0.6, turn: 0.5, extra: true },
] as const;
/** How far the floor cracks round a half where it came to lie (px). */
const CRACKS = 74;
/** Tipped plates over the whole mark, and cracks only round each half: none
 * run in to the middle, where whoever shared it stands. */
export function brokenUnder(
  x: number,
  y: number,
  radius: number,
  low: boolean,
  seed: number,
): Fracture {
  return {
    plates: fracture(x, y, radius, low ? 7 : 10, 0, seed).plates,
    cracks: PARTS.filter((part) => !part.extra).flatMap((part, i) =>
      fracture(
        x + part.x,
        y + part.y,
        CRACKS,
        low ? 5 : 7,
        7,
        seed + i * 97,
      ).cracks.filter((crack) =>
        crack.points.every((p) => Math.hypot(p.x - x, p.y - y) > CLEAR),
      ),
    ),
  };
}
interface Landed {
  floor: Fracture;
  stones: Throw[];
}
export function drawMeteor(stage: Stage, hit: Landing<Landed>) {
  const { cast, age, kept } = hit,
    { x, y, radius } = cast,
    { low, fx } = stage,
    seed = cast.id * 17;
  kept.floor ??= brokenUnder(x, y, radius, low, seed);
  kept.stones ??= thrownRound(
    x,
    y,
    radius * 0.4,
    low ? 4 : fx.lavish ? 11 : 6,
    [70, 170],
    [240, 440],
    seed,
  );
  const clears = clearsAt(hit, stage.state),
    fade = leftOf(age, clears);
  drawBroken(stage, kept.floor, smooth(age / 0.07), fade, age);
  drawShock(stage, x, y, radius, age);
  drawRim(stage, x, y, radius, age, 18);
  const light = breakLight(age, 0.4);
  if (light > 0.02)
    stage.glow(x, y, radius * (low ? 0.6 : 0.95), 0xffb050, 0.8 * light, true);
  // It falls open in two, which rock on their backs and lie there; a smaller
  // piece is thrown behind. The middle is left to whoever shared it.
  const cold = smooth((age - SETS) / SETTING),
    opened = easeOut(age / 0.3),
    hop = age < 0.3 ? Math.sin((age / 0.3) * Math.PI) * 20 : 0,
    rocking = Math.sin(age * 17) * 0.12 * smooth((0.6 - age) / 0.5);
  for (const [i, part] of PARTS.entries()) {
    if (low && part.extra) continue;
    const place = {
      x: x + part.x * mix(0.3, 1, opened),
      y: y + part.y * mix(0.3, 1, opened) + 6 * hash(seed + i),
    };
    // Its cold self comes up over its hot one: nothing blinks.
    for (const [picture, seen] of [
      [part.half, 1 - smooth((cold - 0.6) / 0.4)],
      [part.half + 2, cold],
    ] as const)
      if (seen > 0.01)
        stage.put(`split-${picture}`, place.x, place.y, hop, {
          scale: part.scale,
          turn: part.turn + rocking,
          tall: 1 - 0.5 * (1 - fade),
          alpha: seen * fade,
        });
  }
  // Chips of its crust.
  drawStones(stage, kept.stones, age, clears + 0.35, 0.62, { tint: CRUST });
}
