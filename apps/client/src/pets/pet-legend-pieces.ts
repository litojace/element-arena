/**
 * A Legendary pet's own piece (proposal, docs/pets/mythic-proposal,
 * "Legendary"): something worn that no Common, Rare or Epic has, with a
 * part that moves on its own (the `accTop` ornament the rig moves:
 * pet-rig.ts TOP_BY_LEGEND). Each piece is drawn once for any skin that
 * names it (PetSkin.legend.piece), in that skin's colours, in every view:
 *
 * - blossom-pin (Sproutling): a pin of blossom on its crown, beside its
 *   face, strands of small blossoms hanging from it; they sway.
 * - winged-helm (Quillpup): wings at its helm's sides and a tall plume
 *   over it; they flutter.
 * - fortress-turret (Shellkin): a castle turret on its shell, a pennant on
 *   its pole that waves.
 *
 * Lines are drawn at the usual widths: petLayers thins them with the rest.
 */
import type {
  PetColors,
  PetLegendPiece,
} from "../../../../packages/shared/src/pets";
import type { FormPieces } from "./pet-mythic-forms";
import { SHELL_CROWN } from "./pet-bodies";
import { mix, type PetView } from "./pet-art";

interface PiecePaint {
  id: (name: string) => string;
  c: PetColors;
  line: string;
}
/** The anchors a piece is placed by (pet-art.ts SHAPES). */
interface PieceShape {
  head: { x: number; y: number; w: number };
}

const light = (c: string, t: number) => mix(c, "#ffffff", t);
const dark = (c: string, t: number) => mix(c, "#141026", t);
const f = (n: number) => +n.toFixed(2);
/** Turned three-quarters or side on, a flat piece narrows about x. */
const TURN: Record<PetView, number> = {
  front: 1,
  front3q: 0.8,
  side: 0.55,
  back3q: 0.8,
  back: 1,
};
const narrow = (svg: string, x: number, k: number) =>
  k === 1
    ? svg
    : `<g transform="translate(${x} 0) scale(${k} 1) translate(${-x} 0)">${svg}</g>`;

/* ---------------------------------------------------------- blossom arch */

function blossom(x: number, y: number, r: number, fill: string, line: string) {
  const petals = [0, 72, 144, 216, 288]
    .map(
      (d) =>
        `<ellipse cx="${x}" cy="${f(y - r * 0.62)}" rx="${f(r * 0.48)}" ry="${f(r * 0.62)}" fill="${fill}" transform="rotate(${d} ${x} ${y})"/>`,
    )
    .join("");
  return (
    `<g stroke="${line}" stroke-width=".7">${petals}</g>` +
    `<circle cx="${x}" cy="${y}" r="${f(r * 0.3)}" fill="#ffd84d" stroke="${line}" stroke-width=".5"/>`
  );
}

/** Where the pin sits on its crown by view, and which way its strands fall (beside its face, never over it). */
const PIN: Record<PetView, { x: number; y: number; out: 1 | -1 }> = {
  front: { x: 73, y: 42, out: 1 },
  front3q: { x: 74, y: 42, out: 1 },
  side: { x: 66, y: 40, out: 1 },
  back3q: { x: 30, y: 42, out: -1 },
  back: { x: 27, y: 42, out: -1 },
};

function blossomPin(p: PiecePaint, view: PetView): FormPieces {
  const { c, line } = p;
  const { x, y, out } = PIN[view];
  // Three strands of small blossoms, gold beads at their ends.
  const strand = (dx: number, len: number) => {
    const pts = Array.from({ length: 4 }, (_, i) => {
      const t = (i + 1) / 4;
      return [x + dx * t, y + 3 + len * t] as const;
    });
    return (
      `<path d="M${x} ${y + 2} Q ${f(x + dx * 0.6)} ${f(y + len * 0.5)} ${f(x + dx)} ${f(y + 3 + len)}" fill="none" stroke="${dark(c.trim, 0.3)}" stroke-width="1" />` +
      pts
        .slice(0, 3)
        .map(([px, py], i) =>
          blossom(
            f(px),
            f(py),
            1.9,
            i % 2 ? light(c.trim, 0.4) : c.accent,
            line,
          ),
        )
        .join("") +
      `<circle cx="${f(pts[3][0])}" cy="${f(pts[3][1])}" r="1.5" fill="${c.trim}" stroke="${line}" stroke-width=".7"/>`
    );
  };
  const art =
    strand(out * 1, 15) +
    strand(out * 3.5, 19) +
    strand(out * 6, 13) +
    // The cluster: three large blossoms on a gold pin.
    `<path d="M${x - 8} ${y - 6} L ${x + 4} ${y + 1}" stroke="${line}" stroke-width="2.6" stroke-linecap="round"/>` +
    `<path d="M${x - 8} ${y - 6} L ${x + 4} ${y + 1}" stroke="${c.trim}" stroke-width="1.3" stroke-linecap="round"/>` +
    blossom(x - 4, y - 2, 4.4, c.accent, line) +
    blossom(x + 3, y - 4, 3.8, light(c.trim, 0.35), line) +
    blossom(x + 1, y + 2, 3.4, light(c.accent, 0.35), line);
  // A third larger than drawn: it reads at Plaza and fight size.
  return {
    accTop: {
      over: `<g transform="translate(${x} ${y}) scale(1.35) translate(${-x} ${-y})">${art}</g>`,
    },
  };
}

/* ----------------------------------------------------------- winged helm */

function wing(x: number, y: number, dir: 1 | -1, c: PetColors, line: string) {
  // Three feathers fanning up and out from the helm's side.
  const feather = (deg: number, len: number, fill: string) =>
    `<path d="M0 0 C ${f(dir * 2.4)} ${f(-len * 0.35)} ${f(dir * 3.2)} ${f(-len * 0.8)} 0 ${-len} C ${f(-dir * 1.2)} ${f(-len * 0.7)} ${f(-dir * 1.6)} ${f(-len * 0.3)} 0 0 Z" fill="${fill}" stroke="${line}" stroke-width="1.1" stroke-linejoin="round" transform="rotate(${dir * deg})"/>`;
  return (
    `<g transform="translate(${f(x)} ${f(y)})">` +
    feather(74, 14, light(c.trim, 0.55)) +
    feather(50, 18, light(c.trim, 0.75)) +
    feather(26, 21, "#ffffff") +
    `</g>`
  );
}

function wingedHelm(
  p: PiecePaint,
  view: PetView,
  { head: h }: PieceShape,
): FormPieces {
  const { c, line } = p;
  const side = view === "side";
  const plumeDefs = `<defs><linearGradient id="${p.id("plume")}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#9fd3ff"/></linearGradient></defs>`;
  const plume =
    plumeDefs +
    // A tall plume rising from its crest and curling back.
    `<path d="M${h.x} ${h.y - 4} C ${h.x - 4} ${h.y - 16} ${h.x + 4} ${h.y - 26} ${h.x + 14} ${h.y - 24} C ${h.x + 8} ${h.y - 21} ${h.x + 6} ${h.y - 13} ${h.x + 3} ${h.y - 4} Z" fill="url(#${p.id("plume")})" stroke="${line}" stroke-width="1.3" stroke-linejoin="round"/>` +
    `<path d="M${h.x + 1} ${h.y - 7} C ${h.x} ${h.y - 15} ${h.x + 5} ${h.y - 21} ${h.x + 11} ${h.y - 22}" fill="none" stroke="#fff" stroke-width=".8" stroke-linecap="round" opacity=".7"/>`;
  const wings = side
    ? `<g transform="translate(${h.x + 10} ${h.y + 3}) scale(1.25) translate(${-(h.x + 10)} ${-(h.y + 3)})">${wing(h.x + 10, h.y + 3, 1, c, line)}</g>`
    : wing(h.x - h.w * 0.48, h.y + 4, -1, c, line) +
      wing(h.x + h.w * 0.48, h.y + 4, 1, c, line);
  return {
    accTop: {
      over:
        narrow(plume, h.x, view === "front" || view === "back" ? 1 : 0.85) +
        wings,
    },
  };
}

/* ------------------------------------------------------- fortress turret */

/** The turret's foot: where a piece stands on the shell (the centre scute, measured: SHELL_CROWN), a little into the dome. */
const turretFoot = (view: PetView): [number, number] => [
  SHELL_CROWN[view].x,
  SHELL_CROWN[view].y + 2.5,
];
/** How far its pole's top stands over its foot (the pennant turns there: pet-rig.ts "flag"). */
export const TURRET_POLE_TOP = 30;

function fortressTurret(p: PiecePaint, view: PetView): FormPieces {
  const { c, line, id } = p;
  const [x, y] = turretFoot(view);
  const k = TURN[view] === 1 ? 1 : Math.max(0.8, TURN[view]);
  const w = 8,
    h = 13;
  const stone = `url(#${id("turret")})`;
  const merlons = [-w, -w / 3, w / 3]
    .map(
      (dx) =>
        `<rect x="${f(x + dx)}" y="${f(y - h - 4)}" width="${f((w * 2) / 3 - 1)}" height="4.2" fill="${stone}" stroke="${line}" stroke-width="1.3"/>`,
    )
    .join("");
  const turret =
    `<defs><linearGradient id="${id("turret")}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${light(c.body, 0.35)}"/><stop offset=".6" stop-color="${c.body}"/><stop offset="1" stop-color="${dark(c.body, 0.2)}"/></linearGradient></defs>` +
    merlons +
    `<path d="M${x - w} ${y} L ${x - w} ${y - h} L ${x + w} ${y - h} L ${x + w} ${y} Q ${x} ${y + 2.4} ${x - w} ${y} Z" fill="${stone}" stroke="${line}" stroke-width="1.6" stroke-linejoin="round"/>` +
    // A gate, a gem over it, a band of gold.
    `<path d="M${x - 2.6} ${y + 1} L ${x - 2.6} ${y - 4} Q ${x} ${y - 7} ${x + 2.6} ${y - 4} L ${x + 2.6} ${y + 1} Z" fill="${dark(c.accent, 0.35)}" stroke="${line}" stroke-width=".9"/>` +
    `<path d="M${x - w} ${y - h + 3} L ${x + w} ${y - h + 3}" stroke="${c.accent}" stroke-width="1.4"/>` +
    `<path d="M${x} ${y - h + 4.6} l 2 2.4 l -2 2.4 l -2 -2.4 Z" fill="${c.trim}" stroke="${line}" stroke-width=".7"/>` +
    // Its pole.
    `<path d="M${x} ${y - h - 4} L ${x} ${y - h - 17}" stroke="${line}" stroke-width="2.4" stroke-linecap="round"/>` +
    `<path d="M${x} ${y - h - 4} L ${x} ${y - h - 17}" stroke="${light(c.accent, 0.2)}" stroke-width="1.1" stroke-linecap="round"/>`;
  // Its pennant: the part that waves (the rig's "flag").
  const top = y - h - 17;
  const pennant =
    `<path d="M${x} ${top} C ${x + 5} ${top - 1.6} ${x + 9} ${top + 2.4} ${x + 14} ${top + 3} L ${x} ${top + 7} Z" fill="${c.trim}" stroke="${line}" stroke-width="1.2" stroke-linejoin="round"/>` +
    `<path d="M${x + 1.4} ${top + 2.2} C ${x + 5} ${top + 1.4} ${x + 8} ${top + 3} ${x + 10.4} ${top + 3.4}" fill="none" stroke="#fff" stroke-width=".7" opacity=".6"/>` +
    `<circle cx="${x}" cy="${top - 1}" r="1.5" fill="${c.accent}" stroke="${line}" stroke-width=".7"/>`;
  return {
    body: { over: narrow(turret, x, k) },
    accTop: { over: narrow(pennant, x, k) },
  };
}

/* ----------------------------------------------------------------- entry */

const PIECES: Record<
  PetLegendPiece,
  (p: PiecePaint, view: PetView, shape: PieceShape) => FormPieces
> = {
  "blossom-pin": (p, view) => blossomPin(p, view),
  "winged-helm": wingedHelm,
  "fortress-turret": (p, view) => fortressTurret(p, view),
};

/** A Legendary piece's parts in a view, on the layers they go on. */
export function legendPieces(
  piece: PetLegendPiece,
  p: PiecePaint,
  view: PetView,
  shape: PieceShape,
): FormPieces {
  return PIECES[piece](p, view, shape);
}
