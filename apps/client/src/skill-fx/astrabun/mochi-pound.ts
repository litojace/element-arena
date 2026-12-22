import type Phaser from "phaser";
import type { Ability } from "@arena/shared";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor } from "../../fx-engine";
import { ease, hash, type G } from "../../fx-kits";
import type { MoveFx } from "../move";
import { FEET, flour, flouredFan, lump, stretch } from "./dough";
import { BARREL, mallet } from "./mallet";

/**
 * Mochi Pound: "Three mallet pounds. The third stuns and knocks back." The
 * mallet comes down upright on a lump of dough: it is squashed flat, sticks
 * to the wood in strings as the mallet lifts, and plumps up again. Each
 * pound has more dough under it than the one before.
 */
const LANDS = 0.07,
  LIFTS = 0.17,
  LASTS = 0.62;
/** How far above the dough the mallet starts its fall (px). */
const RAISED = 78;
/** The streaks' dark edge. */
const STREAK = 0x4a2f55;
/** The dough's half width at each pound (px). */
const DOUGH = [23, 30, 39];

/**
 * Which pound of the chain this is, for its size alone. The server's own
 * count comes with its burst, after a cast this phone has already predicted.
 */
const chains = new WeakMap<
  Phaser.Scene,
  Map<string, { step: number; at: number }>
>();
function nextPound(scene: Phaser.Scene, who: string, a: Ability, now: number) {
  const all =
      chains.get(scene) ?? new Map<string, { step: number; at: number }>(),
    was = all.get(who),
    goesOn =
      was &&
      was.step < (a.strikes?.length ?? 1) &&
      now - was.at <= (a.chainWindow ?? 0) * 1000,
    step = goesOn ? was.step + 1 : 1;
  chains.set(scene, all.set(who, { step, at: now }));
  return step;
}

/** Three streaks where the barrel fell, from `top`, thicker nearer to it. */
function fallen(
  g: G,
  x: number,
  top: number,
  bottom: number,
  color: number,
  alpha: number,
) {
  if (alpha <= 0.02 || bottom - top < 6) return;
  [-0.62, 0, 0.62].forEach((side, i) => {
    const at = x + side * BARREL.wide,
      from = top + (i === 1 ? 0 : 14);
    if (from > bottom) return;
    for (const [half, tone, strength] of [
      [4.4, STREAK, 0.7],
      [2.8, mixColour(color, 0xffffff, 0.72), 1],
    ])
      g.fillStyle(tone, strength * alpha).fillPoints(
        [
          { x: at, y: from },
          { x: at + half, y: bottom },
          { x: at - half, y: bottom },
        ],
        true,
      );
  });
}

const cast: MoveFx["cast"] = (scene, a, x, y, angle, color, shot, at) => {
  const fx = fxFor(scene),
    // Copied: `at` hands out the fighter's own live place.
    here = { ...(at?.() ?? { x, y }) },
    step = nextPound(scene, at?.id ?? "", a, fx.time),
    half = DOUGH[Math.min(step, DOUGH.length) - 1],
    spread = Math.acos(a.arc ?? 0.3),
    reach = a.range * 0.7,
    foot = {
      x: here.x + Math.cos(angle) * reach,
      y: here.y + FEET + Math.sin(angle) * reach,
    },
    // Behind whoever stands on the spot: never over a face.
    behind = foot.y - 10,
    seed = hash(x + y * 3) * 60,
    once = { landed: false };
  shot(LASTS * 1000, (k) => {
    // The dough lies where it was pounded; paws and reach go with the rabbit.
    const now = at?.() ?? here,
      t = k * LASTS,
      down = fx.reduced ? 1 : smoothstep(0, LANDS, t) ** 2,
      since = Math.max(0, t - LANDS),
      up = smoothstep(LIFTS, 0.36, t),
      gone = 1 - smoothstep(0.42, LASTS, t),
      // Flat under the blow, then it plumps up, and past, and settles.
      flat =
        t < LANDS
          ? 0
          : (1 - smoothstep(LIFTS, 0.32, t)) * smoothstep(0, 0.03, since),
      high = half * (0.62 - 0.44 * flat),
      wide = half * (1 + 0.3 * flat),
      wood = 1 - smoothstep(0.26, 0.38, t),
      bottom = foot.y - half * 0.2 - RAISED * (1 - down) - 30 * ease(up),
      head = { x: foot.x, y: bottom - BARREL.long };
    if (!once.landed && t >= LANDS) {
      once.landed = true;
      fx.shake(110 + 30 * step, 0.003 + 0.001 * step);
    }
    flouredFan(
      fx,
      now,
      a.range,
      angle,
      spread,
      color,
      smoothstep(0, LANDS, t) * (1 - smoothstep(0.2, 0.5, t)),
    );
    fx.floorSolid
      .fillStyle(0x17132b, 0.26 * gone)
      .fillEllipse(foot.x + 2, foot.y + half * 0.16, wide * 2.3, half * 0.8);
    lump(
      fx.stand(behind),
      foot,
      wide,
      high,
      color,
      gone * smoothstep(-0.03, 0.03, t),
    );
    // Strings from the dough up to the wood, thinner till they part.
    if (up > 0 && !fx.reduced)
      for (let i = 0; i < 1 + step; i++) {
        const off = (i - step / 2) * 8;
        stretch(
          fx.stand(behind),
          { x: foot.x + off * 1.5, y: foot.y - high * 0.6 },
          { x: foot.x + off * 0.8, y: bottom },
          4.2 * (1 - up) + 0.4,
          color,
          wood * (1 - smoothstep(0.75, 1, up)),
        );
      }
    // The way it came down, a moment longer than the fall: it is a quick one.
    if (!fx.reduced)
      fallen(
        fx.stand(behind),
        head.x,
        foot.y - half * 0.2 - RAISED - 2 * BARREL.long,
        head.y - BARREL.long,
        color,
        smoothstep(0, 0.03, t) * (1 - smoothstep(LANDS, LIFTS, t)),
      );
    mallet(
      fx.stand(behind),
      {
        x: now.x + Math.cos(angle) * 22,
        y: now.y + Math.sin(angle) * 22 + 6 - 12 * (1 - down) - 10 * up,
      },
      head,
      Math.PI / 2,
      color,
      wood * smoothstep(-0.03, 0.02, t),
    );
    if (t >= LANDS)
      flour(
        fx,
        { x: foot.x, y: foot.y + 2 },
        half * 1.7,
        4.5 + step,
        fx.lavish ? 4 + 2 * step : 2 + step,
        since / (LASTS - LANDS),
        color,
        seed,
      );
  });
};
/** The dough and its flour are the blow: `cast` has drawn them. */
const drawnByCast = () => undefined;

export const mochiPound: MoveFx = {
  cast,
  impact: drawnByCast,
  hit: drawnByCast,
};
