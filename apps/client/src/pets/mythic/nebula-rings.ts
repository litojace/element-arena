/**
 * Nebula Shell's form, `nebula-rings` (docs/pets/mythic.md): a planet's
 * ring round its shell, tilted and glowing; its two small worlds ride it
 * round and round (mythic-fx.ts `ring-worlds`, on `ringPoint`). Its far
 * half goes behind the shell, its near half in front of the shell and its
 * legs, under its head (CLAUDE.md: a ring round something has its near arc
 * in front and its far arc behind, from every side). Its crown's star is
 * its ornament (pet-art.ts `nebula-crown`; pet-rig.ts "twinkle").
 *
 * Where its parts are drawn on a canvas, the ring is drawn live there
 * (mythic-fx.ts `orbit` sprites, owner 15 Dec: "cái vòng ... cho nó phát
 * quang"), so its worlds go behind the shell between its far half and the
 * shell, and behind its head. Its still pictures and a match paint it here,
 * in the same pens (ORBIT_PENS).
 */
import { petDesign } from "../../pet-redesign/registry";
import type { PetView } from "../pet-art";
import { SHELL_CROWN } from "../pet-bodies";
import { dark, light } from "../pet-colour";
import {
  f,
  RING_NEAR_REACH,
  ringHalves,
  ringWhole,
  type FormPaint,
  type FormPieces,
} from "./kit";

/**
 * The ring round the shell by view: its half width, half depth, its middle
 * below the crown, its tilt (degrees; from behind, the other way).
 */
const RING: Record<
  PetView,
  { rx: number; ry: number; below: number; tilt: number }
> = {
  front: { rx: 48, ry: 8.5, below: 24, tilt: -7 },
  front3q: { rx: 44, ry: 8.5, below: 24, tilt: -7 },
  // From the side its head end lies under its head, so a world going
  // round that end goes behind its head there (owner, 15 Dec: "xoay qua
  // phía sau đầu con rùa"), never across its neck.
  side: { rx: 42, ry: 8, below: 24, tilt: 0 },
  back3q: { rx: 44, ry: 8.5, below: 24, tilt: 7 },
  back: { rx: 48, ry: 8.5, below: 24, tilt: 7 },
};

/** The ring in a view (a 2.0 body says where its own differs): its middle, half width, half depth, tilt (radians). */
export function ringOrbit(view: PetView) {
  const r = RING[view];
  return {
    cx: SHELL_CROWN[view].x,
    cy: SHELL_CROWN[view].y + r.below,
    rx: r.rx,
    ry: r.ry,
    ...petDesign("shellkin")?.ring?.[view],
    tilt: (r.tilt * Math.PI) / 180,
  };
}

/**
 * The ring's pens, widest first, the same on both its halves (its colour,
 * the skin's accent): a soft glow (see-through: drawn whole, once), an ink
 * edge, its band, a bright core. The canvases draw the same.
 */
export const ORBIT_PENS = {
  glow: [
    { width: 8, alpha: 0.16 },
    { width: 5, alpha: 0.24 },
  ],
  edge: 4.2,
  band: 2.8,
  core: 1,
} as const;
/** The near half's glint: from and to (radians round it), as on the canvases. */
export const ORBIT_GLINT: readonly [number, number] = [
  Math.PI * 0.3,
  Math.PI * 0.62,
];

export function nebulaRings(p: FormPaint, view: PetView): FormPieces {
  // Drawn live where its parts are (the canvases' `orbit` sprites).
  if (p.live) return {};
  const { c } = p;
  const o = ringOrbit(view);
  const deg = RING[view].tilt;
  const half = (style: string, reach: number) =>
    ringHalves(o.cx, o.cy, o.rx, o.ry, deg, style, reach);
  const glowColor = light(c.accent, 0.25);
  const glow = ORBIT_PENS.glow
    .map((g) =>
      ringWhole(
        o.cx,
        o.cy,
        o.rx,
        o.ry,
        deg,
        `fill="none" stroke="${glowColor}" stroke-width="${g.width}" opacity="${g.alpha}"`,
      ),
    )
    .join("");
  const edge = half(
    `fill="none" stroke="${dark(c.accent, 0.6)}" stroke-width="${ORBIT_PENS.edge}"`,
    RING_NEAR_REACH[0],
  );
  const band = half(
    `fill="none" stroke="${c.accent}" stroke-width="${ORBIT_PENS.band}"`,
    RING_NEAR_REACH[1],
  );
  const core = half(
    `fill="none" stroke="${light(c.accent, 0.6)}" stroke-width="${ORBIT_PENS.core}"`,
    RING_NEAR_REACH[2],
  );
  const at = (a: number) =>
    `${f(o.cx + o.rx * Math.cos(a))} ${f(o.cy + o.ry * Math.sin(a))}`;
  const glint = `<path d="M${at(ORBIT_GLINT[0])} A ${o.rx} ${o.ry} 0 0 1 ${at(ORBIT_GLINT[1])}" fill="none" stroke="#fff" stroke-width=".6" stroke-linecap="round" opacity=".8" transform="rotate(${deg} ${o.cx} ${o.cy})"/>`;
  const far = glow + edge.far + band.far + core.far;
  const near = edge.near + band.near + core.near + glint;
  return { body: { under: far, over: near } };
}

/**
 * Where an angle (radians) falls on the ring in a view: x, y in the art's
 * units, and how near the eye it is (1 its nearest, -1 its farthest).
 */
export function ringPoint(view: PetView, a: number): [number, number, number] {
  const o = ringOrbit(view);
  const x = Math.cos(a) * o.rx,
    y = Math.sin(a) * o.ry;
  return [
    o.cx + x * Math.cos(o.tilt) - y * Math.sin(o.tilt),
    o.cy + x * Math.sin(o.tilt) + y * Math.cos(o.tilt),
    Math.sin(a),
  ];
}
