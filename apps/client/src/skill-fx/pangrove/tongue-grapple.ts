import type { Ability } from "@arena/shared";
import type Phaser from "phaser";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { facing } from "../../animation/controller";
import { smoothstep } from "../../animation/fade-curves";
import { inBackOf, inFrontOf } from "../../fx-bits/around";
import { landmark } from "../../fx-bits/landmarks";
import { fxFor, type Fx } from "../../fx-engine";
import { ease, type Follow, type G, type Shot } from "../../fx-kits";
import { clamp01, pop } from "../../skins/fx-timing";
import type { Pt } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { plateHit } from "./plate";

/**
 * Tongue Grapple: a thick wet tongue slaps out, its sticky pad flattens on
 * what it lands on, and it hauls Pangrove in along it. Where it lands on
 * nothing it is slurped back.
 */
const FEET = WORLD_ART.fighterFeet;
const PINK = { ink: 0x5c1c33, shade: 0xc65578, flesh: 0xf78fb0, wet: 0xffe3ec };
/** The dark inside of its open mouth. */
const GULLET = 0x2c0a1c;
/** Out by this moment, then pulled in (seconds). */
const OUT = 0.1;
/** Begun already this far through that: a slow phone may have hauled Pangrove
 * all the way in by its next frame, and would never show the tongue. */
const BEGUN = 0.25;
/** Slurped back in this long when it caught nothing (seconds). */
const BACK = 0.2;
/** One slow frame (seconds): how far on it may be hauled before this is seen. */
const STEP = 1 / 30;
/** How far ahead of its middle its mouth is. */
const SNOUT = 24;
/** Half its width where it leaves the throat, and how far on it is full (px). */
const ROOT = 1.4;
const FULL = 13;

/** Who is casting it, told by the cast: the beam only says from where. */
interface Caster {
  at?: Follow;
  x: number;
  y: number;
}
const casters = new WeakMap<Phaser.Scene, Caster>();
const opens = (
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  _angle: number,
  _color: number,
  _shot: Shot,
  at?: Follow,
) => void casters.set(scene, { at, x, y });

/** The open mouth it comes out of, dark round its root: the nose stays clear. */
const gape = (g: G, at: Pt, alpha: number) =>
  g
    .fillStyle(PINK.ink, alpha)
    .fillEllipse(at.x, at.y + 1.2, 10.4, 7.6)
    .fillStyle(GULLET, alpha)
    .fillEllipse(at.x, at.y + 1.2, 8.2, 5.6);

/**
 * The tongue from mouth to pad, a wet light along it: narrow and round where
 * it leaves the throat, soon at its full width, slimmest halfway.
 */
function tongue(g: G, from: Pt, to: Pt, bend: number, alpha: number) {
  const dx = to.x - from.x,
    dy = to.y - from.y,
    long = Math.hypot(dx, dy) || 1,
    way = Math.atan2(dy, dx),
    nx = -dy / long,
    ny = dx / long,
    // Closer together over the first of it, where it widens.
    along = [
      ...[0, 3, 6, 9].map((px) => Math.min(px, long / 3)),
      ...Array.from({ length: 11 }, (_, i) => {
        const near = Math.min(FULL, long / 2);
        return near + ((long - near) * i) / 10;
      }),
    ],
    mid = along.map((px) => {
      const t = px / long,
        // A wave while it is thrown, gone once it is taut.
        off = Math.sin(t * Math.PI * 2) * bend,
        full = smoothstep(0, FULL, px);
      return {
        x: from.x + dx * t + nx * off,
        y: from.y + dy * t + ny * off,
        half: ROOT + (6.4 - 2.6 * Math.sin(t * Math.PI) - ROOT) * full,
        // Its outline is as fine as it is, at the root.
        edge: 0.4 + 0.6 * full,
      };
    }),
    side = (s: number, grow: number) =>
      mid.map(({ x, y, half, edge }) => {
        const w = s * Math.max(0, half + grow * edge);
        return { x: x + nx * w, y: y + ny * w };
      }),
    // Rounded off behind, from its far side about to the near one.
    root = (grow: number) =>
      [0.25, 0.5, 0.75].map((turn) => {
        const at = way - Math.PI * (0.5 + turn),
          r = ROOT + grow * mid[0].edge;
        return { x: from.x + Math.cos(at) * r, y: from.y + Math.sin(at) * r };
      }),
    ribbon = (grow: number) => [
      ...side(1, grow),
      ...side(-1, grow).reverse(),
      ...root(grow),
    ],
    // Its lit side is the upper one.
    up = ny < 0 ? 1 : -1;
  g.fillStyle(PINK.ink, alpha).fillPoints(ribbon(2), true);
  g.fillStyle(PINK.shade, alpha).fillPoints(ribbon(0), true);
  g.fillStyle(PINK.flesh, alpha).fillPoints(
    [...side(up, 0), ...side(-up, -4.4).reverse()],
    true,
  );
  g.lineStyle(1.8, PINK.wet, 0.9 * alpha).strokePoints(
    side(up, -2.4).slice(3, -1),
    false,
  );
}

/** The sticky pad: a blob in flight, spread flat (`stuck` 1) where it holds. */
function pad(g: G, p: Pt, way: number, stuck: number, r: number, a: number) {
  const c = Math.cos(way),
    s = Math.sin(way),
    blob = (size: number) =>
      Array.from({ length: 18 }, (_, i) => {
        const t = (i / 18) * Math.PI * 2,
          // Lobes squeezed out at its rim as it flattens.
          lobe = 1 + 0.13 * stuck * Math.sin(t * 5),
          u = Math.cos(t) * r * (1 - 0.42 * stuck) * size * lobe,
          v = Math.sin(t) * r * (0.82 + 0.5 * stuck) * size * lobe;
        return { x: p.x + c * u - s * v, y: p.y + s * u + c * v };
      });
  g.fillStyle(PINK.ink, a).fillPoints(blob(1.16), true);
  g.fillStyle(PINK.flesh, a).fillPoints(blob(1), true);
  g.fillStyle(PINK.shade, a).fillPoints(
    blob(0.5).map((q) => ({ x: q.x, y: q.y + 1.5 })),
    true,
  );
  g.fillStyle(PINK.wet, a).fillEllipse(p.x - r * 0.35, p.y - r * 0.45, 5, 3);
}

/** Drops shaken off it. */
const spit = (fx: Fx, x: number, y: number, count: number) =>
  fx.burst({
    x,
    y,
    z: 12,
    count,
    kind: "debris",
    color: [PINK.flesh, PINK.wet],
    speed: [30, 110],
    up: [40, 120],
    life: [0.25, 0.45],
    size: [1.4, 2.4],
    grav: 620,
  });

/** The tongue's soft shade on the floor from one end to the other, round at both. */
function shade(g: G, from: Pt, to: Pt, alpha: number) {
  const way = Math.atan2(to.y - from.y, to.x - from.x),
    cap = (at: Pt, middle: number) =>
      [-2, -1, 0, 1, 2].map((i) => ({
        x: at.x + Math.cos(middle + (i * Math.PI) / 4) * 5,
        y: at.y + Math.sin(middle + (i * Math.PI) / 4) * 4,
      }));
  g.fillStyle(0x17132b, 0.2 * alpha).fillPoints(
    [...cap(to, way), ...cap(from, way + Math.PI)],
    true,
  );
}

function lick(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  tx: number,
  ty: number,
  _color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    told = casters.get(scene),
    at = told && Math.hypot(told.x - x, told.y - y) < 40 ? told.at : undefined,
    way = Math.atan2(ty - y, tx - x),
    reach = Math.hypot(tx - x, ty - y),
    // As far as it goes: it caught nobody and no wall.
    missed = reach >= a.range - 9,
    // It holds as long as the pull takes, however far that is.
    pulls = missed ? BACK : reach / Math.max(1, a.speed) + 0.08,
    lasts = OUT + pulls,
    end = { x: tx, y: ty - 12 };
  // The least of it left out since it landed: what is swallowed stays so.
  let landed = false,
    unswallowed = Infinity,
    was: Pt = { x, y };
  shot(lasts * 1000, (k) => {
    const t = k * lasts,
      drawn = at?.() ?? was,
      // This is drawn before the fighters are, so where one is hauled to now
      // is a step past where it was last drawn.
      step = { x: drawn.x - was.x, y: drawn.y - was.y },
      stepped = (p: Pt) => ({ x: p.x + step.x, y: p.y + step.y }),
      body = stepped(drawn),
      // The cast turns it to its aim, but it is told of the turn late: until
      // the tongue is out it faces its aim.
      looks = (t > OUT && at?.looks?.()) || facing(way),
      mouth = stepped(
        landmark(
          at,
          "pangrove",
          looks === "left" || looks === "right" ? "snout" : "mouth",
        ) ?? {
          x: drawn.x + Math.cos(way) * 18,
          y: drawn.y - 8,
        },
      ),
      out = fx.reduced ? 1 : ease(clamp01(BEGUN + ((1 - BEGUN) * t) / OUT)),
      back = missed ? ease(clamp01((t - OUT) / BACK)) : 0,
      far = out * (1 - back),
      tip = {
        x: mouth.x + (end.x - mouth.x) * far,
        y: mouth.y + (end.y - mouth.y) * far,
      },
      // How far it is out ahead of the mouth: none once the mouth is past it.
      // Hauled in, the body is ahead of the mouth its rig last told of.
      ahead = (of: Pt) =>
        (tip.x - of.x) * Math.cos(way) + (tip.y - of.y) * Math.sin(way),
      left = Math.min(ahead(mouth), ahead(body) - SNOUT),
      stuck = missed ? 0 : pop(clamp01((t - OUT * 0.9) / 0.08));
    was = { x: drawn.x, y: drawn.y };
    if (t >= OUT) unswallowed = Math.min(unswallowed, left);
    // Swallowed as Pangrove gets there, never seen through its face.
    const alpha =
      smoothstep(4, 22, Math.min(left, unswallowed)) *
      (1 - smoothstep(0.9, 1, k));
    if (alpha <= 0) return;
    if (!landed && t >= OUT && !missed) {
      landed = true;
      spit(fx, tx, ty, 5);
    }
    // Its shade on the floor, along under it.
    shade(
      fx.floorSolid,
      { x: body.x, y: body.y + FEET - 4 },
      { x: tip.x, y: body.y + (ty - body.y) * far + FEET - 4 },
      alpha,
    );
    // It comes out from behind the snout, but for one turned to the camera.
    const over = looks === "down",
      // Hauled down the screen it may already be drawn a step further on: in
      // front of it there too, but not of what it caught.
      next = Math.max(body.y, Math.min(body.y + a.speed * STEP, ty - 2)),
      layer = fx.stand(over ? inFrontOf(next) : inBackOf(body.y));
    if (over) gape(layer, mouth, alpha);
    tongue(layer, mouth, tip, 9 * (1 - clamp01(t / (OUT * 1.5))), alpha);
    pad(
      fx.stand(inFrontOf(looks === "up" ? ty : Math.max(body.y, ty))),
      tip,
      way,
      stuck,
      a.radius * 0.82,
      alpha,
    );
  });
}

export const tongueGrapple: MoveFx = {
  cast: opens,
  beam: lick,
  hit: plateHit,
};
