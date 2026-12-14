/**
 * Nebula Shell's form, `nebula-rings` (docs/pets/mythic.md): a planet's
 * ring round its shell, tilted, small worlds riding it. Its far half goes
 * behind the shell (under the body layer), its near half in front of the
 * shell and its legs, under its head (CLAUDE.md: a ring round something has
 * its near arc in front and its far arc behind, from every side). Its
 * crown's star is its ornament (pet-art.ts `nebula-crown`; pet-rig.ts
 * "twinkle").
 */
import type { PetView } from "../pet-art";
import { SHELL_CROWN } from "../pet-bodies";
import { dark, light } from "../pet-colour";
import { f, ringHalves, type FormPaint, type FormPieces } from "./kit";

/**
 * The ring round the shell by view: its half width (inside the 100-unit
 * box the pet is painted in, so never cut), half depth, its middle below
 * the crown, its tilt (from behind, the other way).
 */
const RING: Record<
  PetView,
  { rx: number; ry: number; below: number; tilt: number }
> = {
  front: { rx: 48, ry: 8.5, below: 24, tilt: -7 },
  front3q: { rx: 44, ry: 8.5, below: 24, tilt: -7 },
  side: { rx: 39.5, ry: 8, below: 24, tilt: -6 },
  back3q: { rx: 44, ry: 8.5, below: 24, tilt: 7 },
  back: { rx: 48, ry: 8.5, below: 24, tilt: 7 },
};

export function nebulaRings(p: FormPaint, view: PetView): FormPieces {
  const { c, line } = p;
  const r = RING[view];
  const cx = SHELL_CROWN[view].x,
    cy = SHELL_CROWN[view].y + r.below;
  const tilt = r.tilt;
  const half = (style: string) => ringHalves(cx, cy, r.rx, r.ry, tilt, style);
  const edge = half(`fill="none" stroke="${line}" stroke-width="5.4"`);
  const band = half(`fill="none" stroke="${c.accent}" stroke-width="3.4"`);
  const inner = half(
    `fill="none" stroke="${light(c.body2 ?? c.trim, 0.25)}" stroke-width="1.2"`,
  );
  const shine = half(
    `fill="none" stroke="#fff" stroke-width=".6" opacity=".7"`,
  );
  // Small worlds on its near half: where an angle falls on the tilted ellipse.
  const on = (deg: number) => {
    const a = (deg * Math.PI) / 180,
      t = (tilt * Math.PI) / 180;
    const x = Math.cos(a) * r.rx,
      y = Math.sin(a) * r.ry;
    return [
      cx + x * Math.cos(t) - y * Math.sin(t),
      cy + x * Math.sin(t) + y * Math.cos(t),
    ];
  };
  const worlds = (
    [
      [28, 2.6, c.trim],
      [152, 2, light(c.accent, 0.4)],
    ] as [number, number, string][]
  )
    .map(([deg, rr, fill]) => {
      const [x, y] = on(deg);
      return `<circle cx="${f(x!)}" cy="${f(y!)}" r="${rr}" fill="${fill}" stroke="${line}" stroke-width=".9"/><circle cx="${f(x! - rr * 0.35)}" cy="${f(y! - rr * 0.35)}" r="${f(rr * 0.35)}" fill="#fff" opacity=".7"/>`;
    })
    .join("");
  const far =
    edge.far +
    band.far.replace(
      `stroke="${c.accent}"`,
      `stroke="${dark(c.accent, 0.25)}"`,
    ) +
    inner.far;
  const near = edge.near + band.near + inner.near + shine.near + worlds;
  return { body: { under: far, over: near } };
}
