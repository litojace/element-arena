import type Phaser from "phaser";
import type { Zone } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor, type Fx } from "../../fx-engine";
import { pawToward } from "../../fx-bits/landmarks";
import { hold } from "../../ultimate-fx/held";
import type { Pt } from "../../ultimate-fx/lightning";
import {
  ARC,
  INK,
  boltTones,
  currentLine,
  drawCurrent,
  drawSpurs,
} from "../../fx-bits/current";
import { ROD_TOP } from "./rod";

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
      to = { x: held.rod.x, y: held.rod.y - ROD_TOP };
    limp(fx, from, to, held.color, shows * (1 - k));
    current(fx, held, from, to, shows * k);
  });
}

/** The current: it crawls, and swells of it run into the rod. */
function current(fx: Fx, l: RodLine, from: Pt, to: Pt, alpha: number) {
  if (alpha <= 0.02) return;
  const now = fx.reduced ? 0 : fx.time,
    run = (now / 620) % 1.3;
  fx.essential(() =>
    // The floor it crosses, as wide as it hits.
    fx.floorSolid
      .lineStyle(l.rod.ability.rod?.width ?? 16, l.color, 0.2 * alpha)
      .lineBetween(l.x, l.y + 12, l.rod.x, l.rod.y),
  );
  const tones = boltTones(l.color),
    seed = l.rod.id * 5.1,
    main = currentLine(from, to, { now, seed, step: 21, stray: 9 });
  // A thin blue strand strays round the gold one.
  if (fx.lavish)
    drawCurrent(
      fx.solid,
      currentLine(from, to, { now, seed: seed + 50, step: 27, stray: 12 }),
      1.6,
      { body: ARC, lit: 0xffffff, shade: ARC },
      0.9 * alpha,
    );
  drawSpurs(fx.solid, main, 11, tones, alpha);
  drawCurrent(
    fx.solid,
    main,
    3.6,
    tones,
    alpha,
    (along) => 1 + 0.9 * Math.exp(-(((along - run) / 0.08) ** 2)),
  );
  fx.glow(to.x, to.y, 15, l.color, 0.5 * alpha);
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
