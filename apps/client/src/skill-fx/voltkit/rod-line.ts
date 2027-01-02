import type Phaser from "phaser";
import type { Zone } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";
import { floorLane } from "../../fx-bits/floor-lane";
import { fxFor, type Fx } from "../../fx-engine";
import { pawToward } from "../../fx-bits/landmarks";
import { hold } from "../../ultimate-fx/held";
import type { Pt } from "../../ultimate-fx/lightning";
import { INK, currentLine } from "../../fx-bits/current";
import { liveContact, liveCurrent } from "../../fx-bits/live-current";
import { under } from "../../skill-light/lamp";
import { litLine } from "../../skill-light/line";
import { rodBall } from "./rod";

/**
 * Lightning Rod's line from Voltkit to a rod. Live, a current runs along it
 * into the rod. Out of reach or behind a wall it goes limp: a sagging row of
 * dots, so the player sees why it isn't hitting.
 */
export interface RodLine {
  /** Voltkit's id, and where it is drawn. */
  owner: string;
  x: number;
  y: number;
  rod: Zone;
  color: number;
  /** It hits whoever crosses it. */
  live: boolean;
}
/** Seconds to go from limp to live, and to die away with the rod. */
const TURNS = 0.14,
  GOES = 0.16;
/** How live each line is now (0..1): it swells and slackens, never switches. */
const lit = new WeakMap<Phaser.Scene, Map<string, { k: number; at: number }>>();

function liveness(
  scene: Phaser.Scene,
  key: string,
  live: boolean,
  now: number,
) {
  let mine = lit.get(scene);
  if (!mine) lit.set(scene, (mine = new Map()));
  for (const [other, l] of mine) if (now - l.at > 1000) mine.delete(other);
  const last = mine.get(key) ?? { k: live ? 1 : 0, at: now },
    step = (now - last.at) / 1000 / TURNS,
    k = Math.max(0, Math.min(1, last.k + (live ? step : -step)));
  mine.set(key, { k, at: now });
  return k;
}

export function holdRodLine(scene: Phaser.Scene, line: RodLine) {
  const key = `rod-line${line.rod.id}`,
    k = liveness(scene, key, line.live, fxFor(scene).time);
  hold(scene, key, line, GOES, (fx, { held, age, gone }) => {
    const shows = smoothstep(0, 0.12, age) * (1 - smoothstep(0, 1, gone)),
      // From the paw on the rod's side, so it never crosses the face.
      from = pawToward(
        fx.follow(held.owner),
        "voltkit",
        Math.atan2(held.rod.y - held.y, held.rod.x - held.x),
      ) ?? { x: held.x, y: held.y },
      to = rodBall(fx, held.rod);
    limp(fx, from, to, held.color, shows * (1 - k));
    current(fx, held, from, to, shows * k);
    litLine(scene, "lightning", held.color, under(held), held.rod, shows * k);
  });
}

/** World units across the current. */
const WIDE = 6.4;

/** One current, thick and bright: it crawls, swells of it run into the rod,
 * and it spits where it leaves the paw and where it meets the ball. */
function current(fx: Fx, l: RodLine, from: Pt, to: Pt, alpha: number) {
  if (alpha <= 0.02) return;
  const now = fx.reduced ? 0 : fx.time,
    run = (now / 620) % 1.3;
  fx.essential(() =>
    // The floor it crosses, as wide as it hits.
    floorLane(
      fx,
      {
        from: { x: l.x, y: l.y + 12 },
        to: { x: l.rod.x, y: l.rod.y },
        width: l.rod.ability.rod?.width ?? 16,
        color: l.color,
      },
      0.24 * alpha,
      alpha,
    ),
  );
  const seed = l.rod.id * 5.1,
    main = currentLine(from, to, { now, seed, step: 21, stray: 9 }),
    // Behind whoever crosses it, clear of every face; up to a rod on a block
    // it runs over that block.
    foot = fx.resting(l.rod),
    g = foot.up ? fx.restLayer(foot) : fx.stand(Math.min(l.y, l.rod.y) - 2);
  liveCurrent(
    g,
    main,
    WIDE,
    l.color,
    alpha,
    (along) => 1 + 0.9 * Math.exp(-(((along - run) / 0.08) ** 2)),
  );
  const way = Math.atan2(to.y - from.y, to.x - from.x);
  for (const [end, at, into] of [
    ["paw", from, way],
    ["ball", to, way + Math.PI],
  ] as const)
    liveContact(
      fx,
      { key: `rod-spit${l.rod.id}-${end}`, at, into, color: l.color },
      alpha,
    );
}

function limp(fx: Fx, from: Pt, to: Pt, color: number, alpha: number) {
  if (alpha <= 0.02) return;
  const n = Math.max(
      4,
      Math.round(Math.hypot(to.x - from.x, to.y - from.y) / 13),
    ),
    sag = Math.min(34, n * 1.6);
  for (let i = 1; i < n; i++) {
    const k = i / n,
      x = from.x + (to.x - from.x) * k,
      y = from.y + (to.y - from.y) * k + sag * 4 * k * (1 - k);
    fx.solid.fillStyle(INK, 0.6 * alpha).fillCircle(x, y, 3.2);
    fx.solid.fillStyle(color, 0.9 * alpha).fillCircle(x, y, 1.9);
  }
}
