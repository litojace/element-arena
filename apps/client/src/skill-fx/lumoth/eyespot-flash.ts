import type Phaser from "phaser";
import type { Ability } from "@arena/shared";
import { fadeInOut, smoothstep } from "../../animation/fade-curves";
import { fxFor, type Fx } from "../../fx-engine";
import { TAU, ease, type Follow, type Shot } from "../../fx-kits";
import { floorEdge, struckEdge } from "../../ultimate-fx/floor-edge";
import {
  mothWings,
  wingEyes,
  type WingLook,
} from "../../ultimate-fx/moth-wings";
import { onRing, type Pt } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { eyespot, mothLook } from "./moth-look";

/**
 * Lumoth · Eyespot Flash: great wings swing up behind it and the eyes on them
 * snap open. Their stare goes out over the floor in broad rays, as far as it
 * hits, and whoever looked sees an eye for a moment after.
 */
const LASTS = 620,
  SPAN = 86,
  RAYS = 12;

/** The stare on the floor: rays from the middle to the true edge. */
function stare(
  fx: Fx,
  at: Pt,
  r: number,
  out: number,
  look: WingLook,
  alpha: number,
) {
  if (alpha <= 0) return;
  const g = fx.ground,
    reach = r * out;
  g.fillStyle(look.gold, 0.12 * alpha).fillEllipse(
    at.x,
    at.y,
    reach * 2,
    reach * 2 * 0.82,
    56,
  );
  for (let i = 0; i < RAYS; i++) {
    const mid = ((i + 0.5) / RAYS) * TAU,
      half = (TAU / RAYS) * (i % 2 ? 0.17 : 0.3),
      root = onRing(at.x, at.y, reach * 0.12, mid);
    // Each broadens to the edge and is rounded off along it.
    const ray = (k: number) => [
      root,
      ...[-1, -0.5, 0, 0.5, 1].map((u) =>
        onRing(at.x, at.y, reach * (0.985 - 0.03 * u * u), mid + u * half * k),
      ),
    ];
    g.fillStyle(look.gold, 0.4 * alpha).fillPoints(ray(1), true);
    g.fillStyle(look.light, 0.5 * alpha).fillPoints(ray(0.45), true);
  }
}

function flash(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  _angle: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    look = mothLook(color),
    // The floor it hit is where it stood; its wings go with it.
    from = { ...(at?.() ?? { x, y }) };
  shot(LASTS, (k) => {
    const me = at?.() ?? from,
      out = fx.reduced ? 1 : ease(smoothstep(0, 0.22, k)),
      left = smoothstep(0, 0.06, k) * (1 - smoothstep(0.4, 0.85, k));
    fx.essential(() => {
      stare(fx, from, a.radius, out, look, left);
      floorEdge(
        fx,
        from.x,
        from.y,
        a.radius * out,
        { width: 4, color: look.gold, ink: look.ink },
        left * struckEdge((k * LASTS) / 1000),
      );
      wings(fx, me, k, look);
    });
  });
}

function wings(fx: Fx, me: Pt, k: number, look: WingLook) {
  const open = fx.reduced ? 1 : 0.25 + 0.75 * smoothstep(0, 0.14, k),
    lids = smoothstep(0.03, 0.16, k) * (1 - smoothstep(0.72, 0.92, k)),
    alpha = fadeInOut(k, 0.05, 0.28),
    y = me.y - 6,
    behind = fx.stand(me.y - 2);
  mothWings(behind, me.x, y, SPAN, open, look, alpha);
  for (const eye of wingEyes(me.x, y, SPAN, open)) {
    fx.glow(eye.x, eye.y, 34, look.gold, 0.5 * lids * alpha);
    eyespot(behind, eye.x, eye.y, 17, lids, look, alpha);
  }
}

/** What whoever it caught still sees: an eye, closing. */
const SEES = 420;
function dazzled(
  scene: Phaser.Scene,
  x: number,
  y: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    look = mothLook(color);
  shot(SEES, (k) => {
    const me = at?.() ?? { x, y };
    eyespot(
      fx.solid,
      me.x,
      me.y + 9,
      13 - 3 * k,
      smoothstep(0, 0.14, k) * (1 - smoothstep(0.5, 0.9, k)),
      look,
      fadeInOut(k, 0.08, 0.2),
    );
  });
}

export const eyespotFlash: MoveFx = { cast: flash, hit: dazzled };
