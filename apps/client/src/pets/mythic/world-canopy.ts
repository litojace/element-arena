/**
 * World Seed's form, `world-canopy` (docs/pets/mythic.md): its sprout grows
 * into the first tree, a small crown of starlit leaves on a trunk, star
 * fruit hanging from it; its halo of stars rings the canopy, the far half
 * behind the leaves and the near half in front (CLAUDE.md: a ring round
 * something has its near arc in front and its far arc behind). The canopy
 * sways with its sprout's bone; the halo bobs on its own (pet-rig.ts,
 * "halo": both halves together).
 */
import type { PetView } from "../pet-art";
import { SPROUT_AT } from "../pet-bodies";
import { dark, light, mix } from "../pet-colour";
import {
  f,
  RING_NEAR_REACH,
  ringHalves,
  ringWhole,
  star4,
  star5,
  turned,
  type FormPaint,
  type FormPieces,
} from "./kit";

/** The canopy's middle over its trunk (art units; the trunk's foot on its crown at y 37). */
const CANOPY_Y = 15;
/** The leaf balls, from the canopy's middle: dx, dy, radius. */
const BALLS: [number, number, number][] = [
  [-12.5, 5, 9],
  [12.5, 5, 9],
  [-7, -5, 9],
  [7, -5, 9],
  [0, 2, 11.5],
];
/** The halo round the canopy: its half width, half depth and height. */
const HALO = { rx: 25, ry: 5.2, y: 19 };

function canopy(p: FormPaint, x: number) {
  const { c, line, id } = p;
  const bark = mix("#6b4a2b", c.body, 0.3);
  const trunk = `M${x} 37 C ${x - 1.2} 31 ${x + 1.4} 26 ${x} ${CANOPY_Y + 6}`;
  const grad = `<defs><radialGradient id="${id("canopy")}" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="${light(c.accent, 0.35)}"/><stop offset=".6" stop-color="${c.accent}"/><stop offset="1" stop-color="${mix(c.accent, c.body2 ?? c.body, 0.45)}"/></radialGradient></defs>`;
  // Every ball's outline first, then every fill: one outline round them all.
  const at = ([dx, dy, r]: [number, number, number]) =>
    [x + dx, CANOPY_Y + dy, r] as const;
  const outline = BALLS.map(at)
    .map(
      ([bx, by, r]) =>
        `<circle cx="${f(bx)}" cy="${f(by)}" r="${f(r + 1)}" fill="${line}"/>`,
    )
    .join("");
  const fill = BALLS.map(at)
    .map(
      ([bx, by, r]) =>
        `<circle cx="${f(bx)}" cy="${f(by)}" r="${r}" fill="url(#${id("canopy")})"/>`,
    )
    .join("");
  const shine = `<path d="M${x - 12} ${CANOPY_Y - 4} Q ${x - 8} ${CANOPY_Y - 12} ${x} ${CANOPY_Y - 13}" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".55"/>`;
  // Its leaves' own stars, and star fruit hanging under the canopy.
  const leafStars = [
    [x - 11, CANOPY_Y + 3, 2.2],
    [x + 4, CANOPY_Y - 7, 2],
    [x + 12, CANOPY_Y + 6, 1.8],
    [x - 3, CANOPY_Y + 4, 1.5],
  ]
    .map(([sx, sy, r]) => star4(sx!, sy!, r!, "#ffffff", 0.95))
    .join("");
  const fruit = [
    [x - 13, CANOPY_Y + 17],
    [x + 12.5, CANOPY_Y + 16.5],
  ]
    .map(
      ([fx, fy]) =>
        `<path d="M${fx} ${fy! - 3.5} L ${fx} ${fy! - 1.6}" stroke="${dark(c.accent, 0.4)}" stroke-width=".8"/>` +
        star5(fx!, fy!, 2.6, c.trim, line, 0.8),
    )
    .join("");
  return (
    grad +
    `<path d="${trunk}" fill="none" stroke="${line}" stroke-width="7" stroke-linecap="round"/>` +
    `<path d="${trunk}" fill="none" stroke="${bark}" stroke-width="4.6" stroke-linecap="round"/>` +
    outline +
    fill +
    shine +
    leafStars +
    fruit
  );
}

function halo(p: FormPaint, x: number) {
  const { c, line } = p;
  // Its glow is see-through: whole, once, behind (never two halves whose
  // light doubles or parts where they meet).
  const glow = ringWhole(
    x,
    HALO.y,
    HALO.rx,
    HALO.ry,
    0,
    `fill="none" stroke="${light(c.trim, 0.3)}" stroke-width="5" opacity=".45"`,
  );
  const band = ringHalves(
    x,
    HALO.y,
    HALO.rx,
    HALO.ry,
    0,
    `fill="none" stroke="${c.trim}" stroke-width="2.4"`,
    RING_NEAR_REACH[1],
  );
  const edge = ringHalves(
    x,
    HALO.y,
    HALO.rx,
    HALO.ry,
    0,
    `fill="none" stroke="${dark(c.trim, 0.45)}" stroke-width="3.6"`,
  );
  // Two stars ride its near half, one on each side.
  const stars =
    star5(x - HALO.rx * 0.72, HALO.y + HALO.ry * 0.7, 3.4, c.trim, line) +
    star5(x + HALO.rx * 0.72, HALO.y + HALO.ry * 0.7, 3.4, c.trim, line);
  return {
    far: glow + edge.far + band.far,
    near: edge.near + band.near + stars,
  };
}

export function worldCanopy(p: FormPaint, view: PetView): FormPieces {
  const { x, k } = SPROUT_AT[view];
  const ring = halo(p, x);
  return {
    // Its sprout becomes the canopy (the sprout's bone sways it).
    top: { replace: turned(canopy(p, x), x, k) },
    // The halo's far half behind everything (only the canopy is in front
    // of it there), its near half in front of all.
    accBack: { under: turned(ring.far, x, k) },
    accTop: { over: turned(ring.near, x, k) },
  };
}
