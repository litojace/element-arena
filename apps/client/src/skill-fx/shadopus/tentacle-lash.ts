import type Phaser from "phaser";
import type { Ability } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor } from "../../fx-engine";
import { type Follow, type Shot } from "../../fx-kits";
import { clamp01 } from "../../skins/fx-timing";
import type { MoveFx } from "../move";
import { standing, throwArm } from "./arms";
import { inkDrops } from "./ink";

/**
 * Tentacle Lash: one thick arm cracks across everything in front like a whip,
 * its root leading and its tip trailing in a curl, then snapping through and
 * past. One lash goes one way, the next the other.
 */
const LASTS = 270;
/** Its root is across the whole arc by now (ms): the next lash is 305 ms away. */
const SWEEPS = 170;
/** It is this far across when the blow lands, at the very start. */
const LANDS = 0.4;
/** Its tip is curled back this far then (radians), and flicks past this far. */
const TRAILS = 2.7,
  PAST = 0.95;
/** The tip snaps through, straight out, at this moment, and is past at this. */
const SNAPS = 80,
  FLICKS = 145;

/** How far the tip is curled the way the arm goes; behind it is less than 0. */
function curlAt(ms: number) {
  if (ms < SNAPS) return -TRAILS * (1 - (ms / SNAPS) ** 1.6);
  return PAST * smoothstep(SNAPS, FLICKS, ms);
}

/** Which way the last lash of each scene went. */
const lastWay = new WeakMap<Phaser.Scene, 1 | -1>();

function lash(
  scene: Phaser.Scene,
  a: Ability,
  x0: number,
  y0: number,
  angle: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    half = Math.acos(a.arc ?? 0.3) * 0.94,
    way = lastWay.get(scene) === 1 ? -1 : 1;
  lastWay.set(scene, way);
  inkDrops(
    fx,
    x0 + Math.cos(angle) * a.range * 0.75,
    y0 + Math.sin(angle) * a.range * 0.75,
    fx.lavish ? 4 : 2,
    [60, 170],
    { angle: angle + way * 0.9, spread: 0.5 },
  );
  shot(LASTS, (k) => {
    const body = standing(at, x0, y0),
      ms = k * LASTS,
      swept = fx.reduced
        ? 0.5
        : LANDS + (1 - LANDS) * (1 - (1 - clamp01(ms / SWEEPS)) ** 1.7),
      back = smoothstep(0.62, 1, k);
    throwArm(
      fx,
      {
        ...body,
        toward: angle + way * half * (swept * 2 - 1),
        out: a.range * 0.88 * (1 - 0.65 * back),
        wide: 9.5,
        bow: 0.55 + 0.35 * back,
        sway: 0,
        curl: way * (fx.reduced ? -0.8 : curlAt(ms) + 0.5 * back),
        // The face it slaps with, all the way through.
        suckers: way,
      },
      color,
      1 - smoothstep(0.7, 1, k),
      fx.lavish,
    );
  });
}

export const tentacleLash: MoveFx = { cast: lash };
