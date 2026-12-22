import type Phaser from "phaser";
import { smoothstep } from "../../animation/fade-curves";
import { PLUME, feather, flutter, plume } from "../../fx-bits/feather";
import { fxFor } from "../../fx-engine";
import { TAU, ease, type Shot } from "../../fx-kits";
import { onRing, type Pt } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { loose } from "./nib";

/**
 * Halcyon Rewind: "Dive back to where you were 2 seconds ago." A clock laid
 * out in her feathers opens on the floor round her feet as she lands, and
 * goes with her; its hands run backwards and fold the hours away behind them,
 * twelve to one.
 */
const FEET = 17,
  HOURS = 12,
  /** How wide the clock is (px): it has no reach, it only says "back". */
  DIAL = 47;
const CLOCK = 0.8;

function dial(scene: Phaser.Scene, at: Pt, color: number, t: number) {
  const fx = fxFor(scene),
    g = fx.ground,
    opens = fx.reduced ? 1 : ease(Math.min(1, t / 0.12)),
    shown = smoothstep(-0.02, 0.08, t) * (1 - smoothstep(0.62, CLOCK, t)),
    // The long hand goes once round, backwards, and slows at the top.
    turned = fx.reduced ? 0 : smoothstep(0.06, 0.66, t),
    top = -Math.PI / 2,
    spot = (r: number, a: number) => onRing(at.x, at.y, r, a);
  g.fillStyle(PLUME.ink, 0.2 * shown * (1 - 0.7 * turned)).fillEllipse(
    at.x,
    at.y,
    DIAL * 2 * opens,
    DIAL * 1.64 * opens,
    40,
  );
  for (let i = 0; i < HOURS; i++) {
    // Hours go as the hand passes them: eleven first, twelve last.
    const passed = i === 0 ? 1 : 1 - i / HOURS,
      folds = smoothstep(passed - 0.02, passed + 0.1, turned),
      a = top + (i / HOURS) * TAU,
      main = i % 3 === 0,
      r0 = (main ? 25 : 30) * opens,
      r1 = r0 + (DIAL * opens - r0) * (1 - folds);
    if (r1 - r0 < 2) continue;
    feather(
      g,
      spot(r0, a),
      spot(r1, a),
      main ? 5 : 3.6,
      main ? PLUME.rust : i % 2 ? PLUME.sky : color,
      shown * (1 - folds),
    );
  }
  const hand = (r: number, a: number, half: number) =>
    plume(g, spot(5, a + Math.PI), spot(r * opens, a), half, color, shown);
  hand(DIAL * 0.62, top - (turned * TAU) / 4, 5);
  hand(DIAL * 0.92, top - turned * TAU, 5.5);
  g.fillStyle(PLUME.ink, shown).fillEllipse(at.x, at.y, 10, 8);
  g.fillStyle(PLUME.pale, shown).fillEllipse(at.x - 0.6, at.y - 0.8, 6, 4.6);
}

/** The way back: feathers in a line, pulled tail first to where she was. */
export function rewindDive(
  scene: Phaser.Scene,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    long = Math.hypot(toX - fromX, toY - fromY);
  if (long < 30) return;
  const angle = Math.atan2(toY - fromY, toX - fromX),
    n = Math.min(fx.lavish ? 7 : 4, Math.ceil(long / 34)),
    lasts = 0.42;
  shot(lasts * 1000, (k) => {
    const t = k * lasts;
    for (let i = 0; i < n; i++) {
      const u = ease(Math.min(1, Math.max(0, (t - i * 0.022) / 0.26))),
        side = Math.sin(u * Math.PI) * (i % 2 ? 1 : -1) * (5 + 2 * i),
        p = {
          x: fromX + (toX - fromX) * u - Math.sin(angle) * side,
          y: fromY + 7 + (toY - fromY) * u + Math.cos(angle) * side,
        },
        half = 10 - 0.6 * i;
      feather(
        fx.stand(p.y + 10),
        { x: p.x + Math.cos(angle) * half, y: p.y + Math.sin(angle) * half },
        { x: p.x - Math.cos(angle) * half, y: p.y - Math.sin(angle) * half },
        4.4,
        i % 3 === 2 ? PLUME.rust : i % 2 ? PLUME.sky : color,
        smoothstep(-0.02, 0.1, u) * (1 - smoothstep(0.86, 1, u)),
      );
    }
  });
}

export const halcyonRewind: MoveFx = {
  // Where she leaves from: a few feathers are all that stays.
  cast: (scene, _a, x, y, _angle, color, shot) => {
    const fx = fxFor(scene),
      lasts = 0.7;
    shot(lasts * 1000, (k) =>
      flutter(
        fx,
        { x, y: y + 2 },
        15,
        fx.lavish ? 6 : 3,
        fx.reduced ? 14 : 26,
        k * lasts,
        lasts,
        loose(color),
        x + y,
      ),
    );
  },
  impact: (scene, _a, x, y, color, shot, at) =>
    shot(CLOCK * 1000, (k) => {
      const now = at?.() ?? { x, y };
      dial(scene, { x: now.x, y: now.y + FEET }, color, k * CLOCK);
    }),
};
