import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { inFrontOf } from "../../fx-bits/around";
import { fxFor } from "../../fx-engine";
import { TAU, ease, hash, type G } from "../../fx-kits";
import { MOONLIT } from "../../ultimate-fx/full-moon";
import {
  floorArc,
  floorRing,
  leaf,
  onRing,
  type Pt,
} from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { FEET, flour, flourKnocked } from "./dough";
import { struckEdge } from "../../ultimate-fx/floor-edge";

/**
 * Moon Hop: "Teleport toward your aim, with a small burst where you land."
 * It steps off a thin new moon, which tips under it and goes out. Where it
 * comes down the floor is the moon's for a moment: a shallow crater as wide
 * as what it hits, a rabbit's prints up to it.
 */
const GOES = 0.36,
  LANDED = 0.62;

/** How much of the crater's face goes once it has landed. */
const THINS = 0.6;

/** A rabbit's prints, hopping toward `way`: two long hind feet, two fore. */
function prints(g: G, at: Pt, way: number, color: number, alpha: number) {
  const [dx, dy] = [Math.cos(way), Math.sin(way)],
    place = (along: number, side: number): Pt => ({
      x: at.x + dx * along - dy * side,
      y: at.y + (dy * along + dx * side) * 0.82,
    }),
    tone = mixColour(MOONLIT.rose, color, 0.45);
  for (const side of [-7.5, 7.5])
    leaf(g, place(2, side), place(24, side * 1.25), 4.6, tone, alpha);
  g.fillStyle(tone, alpha);
  for (const [along, side] of [
    [-8, -3.5],
    [-15, 3.5],
  ]) {
    const p = place(along, side);
    g.fillEllipse(p.x, p.y, 8, 7, 14);
  }
}

/** A new moon lying on its back round `at`, tipped by `tilt`. */
function newMoon(
  g: G,
  at: Pt,
  r: number,
  tilt: number,
  color: number,
  alpha: number,
) {
  const arc = (rx: number, sag: number, grow: number) =>
      Array.from({ length: 19 }, (_, i) => {
        const a = (i / 18) * Math.PI,
          [px, py] = [Math.cos(a) * (rx + grow), Math.sin(a) * sag];
        return {
          x: at.x + px * Math.cos(tilt) - py * Math.sin(tilt),
          y: at.y + px * Math.sin(tilt) + py * Math.cos(tilt),
        };
      }),
    moon = (grow: number, deep: number) => [
      ...arc(r, deep + grow, grow),
      ...arc(r, deep * 0.45 - grow, grow).reverse(),
    ];
  g.fillStyle(MOONLIT.ink, alpha).fillPoints(moon(2, r * 0.62), true);
  g.fillStyle(mixColour(MOONLIT.cream, color, 0.1), alpha).fillPoints(
    moon(0, r * 0.62),
    true,
  );
  // Its under side is in shade.
  g.fillStyle(mixColour(MOONLIT.rose, color, 0.45), 0.5 * alpha).fillPoints(
    [...arc(r * 0.96, r * 0.62, 0), ...arc(r * 0.96, r * 0.52, 0).reverse()],
    true,
  );
}

const cast: MoveFx["cast"] = (scene, _a, x, y, angle, color, shot) => {
  const fx = fxFor(scene),
    lean = Math.cos(angle) >= 0 ? 1 : -1;
  shot(GOES * 1000, (k) => {
    const tips = fx.reduced ? 0 : ease(k);
    newMoon(
      fx.stand(inFrontOf(y)),
      { x: x - lean * 10 * tips, y: y + FEET - 12 + 9 * tips },
      25,
      -lean * 0.55 * tips,
      color,
      smoothstep(-0.15, 0.12, k) * (1 - smoothstep(0.45, 1, k)),
    );
  });
};

/** The crater it lands in. Its lip is the edge of what it hits. */
const impact: MoveFx["impact"] = (scene, a, x, y, color, shot) => {
  const fx = fxFor(scene),
    r = a.radius,
    seed = hash(x * 3 + y) * 50,
    ground = mixColour(mixColour(MOONLIT.cream, 0xf4f3ff, 0.45), color, 0.04),
    shade = mixColour(mixColour(MOONLIT.rose, 0x8f93c8, 0.45), color, 0.3);
  shot(LANDED * 1000, (k) => {
    const t = k * LANDED,
      out = fx.reduced ? 1 : ease(smoothstep(-0.03, 0.12, t)),
      alpha = smoothstep(-0.03, 0.04, t) * (1 - smoothstep(0.42, 1, k)),
      // Whole as it lands; then the floor, and any warning on it, shows through.
      face = alpha * (1 - THINS * smoothstep(0.06, 0.14, t)),
      g = fx.ground,
      disc = (share: number, dx = 0, dy = 0) =>
        g.fillEllipse(
          x + dx,
          y + dy,
          r * 2 * share * out,
          r * 2 * 0.82 * share * out,
          48,
        );
    g.fillStyle(ground, 0.8 * face);
    disc(1);
    // A dish: its wall toward the light is in shade, the far one is lit.
    g.fillStyle(shade, 0.34 * face);
    disc(0.88);
    g.fillStyle(ground, 0.6 * face);
    disc(0.8, r * 0.05 * out, r * 0.05 * out);
    for (const [far, way, size] of [
      [0.6, 0.5, 9],
      [0.66, 2.4, 6.5],
      [0.62, 4.1, 8],
      [0.7, 5.5, 5],
    ]) {
      const p = onRing(x, y, r * far * out, way);
      g.fillStyle(shade, (0.6 * (face + alpha)) / 2).fillEllipse(
        p.x,
        p.y,
        size * 2,
        size * 1.5,
        16,
      );
      g.fillStyle(ground, 0.8 * face).fillEllipse(
        p.x + 1.2,
        p.y + 1.2,
        size * 1.5,
        size * 1.05,
        16,
      );
    }
    // Up to where it stands, clear of its own feet.
    prints(g, { x, y: y + 48 }, -Math.PI / 2, color, 0.85 * alpha);
    // The edge goes first: what is left is only the moon it stands on.
    const edge = alpha * struckEdge(t);
    fx.essential(() => {
      floorRing(fx.floorSolid, { x, y }, r * out, 4.6, MOONLIT.ink, 0.6 * edge);
      floorRing(fx.floorSolid, { x, y }, r * out, 2.4, MOONLIT.cream, edge);
      floorArc(
        fx.floorSolid,
        x,
        y,
        r * out,
        Math.PI,
        1.5 * Math.PI,
        2.4,
        0xffffff,
        edge,
      );
    });
    if (!fx.reduced)
      flour(
        fx,
        { x, y: y + FEET - 4 },
        r * 0.62,
        5,
        fx.lavish ? 8 : 4,
        Math.min(1, t / 0.5),
        color,
        seed + TAU,
      );
  });
};

export const moonHop: MoveFx = { cast, impact, hit: flourKnocked };
