/**
 * Pet art (packages/shared/src/pets.ts): one SVG per species and skin, in a
 * 100 × 100 box with the ground at y = 92. The Shop shows it as it is
 * (animated by CSS, pets.css); the battle paints it once into a texture
 * (pet-follow.ts) and moves that.
 *
 * Everything is drawn from the skin's colours, so the three species and
 * their thirty accessories make every skin. Accessories are made for their
 * species and sit on its own anchors (the head's top, the neck, the back
 * or the shell).
 */
import { leafCoat, twigFork, firstNoteBoxes } from "./first-note";
import { outlined, PET_LINE_MAX } from "../art-outline";
import { dark, hex, light, mix } from "./pet-colour";
// The battle reads it from here (pet-follow.ts).
export { colorNumber } from "./pet-colour";
import { legendBox, legendPieces } from "./legend";
import {
  mythicFormPieces,
  withFormPieces,
  type FormPieces,
} from "./pet-mythic-forms";
import {
  type PetLegendPiece,
  type PetMythicForm,
  PETS,
  PET_SKIN_BY_ID,
  type PetAccessory,
  type PetMotif,
  type PetColors,
  type PetEffect,
  type PetSkin,
  type PetSpecies,
} from "../../../../packages/shared/src/pets";
import { climberKit } from "./tiny-climber";
import { keepForMoves } from "../pet-redesign/kept-parts";
import type { KeptLayer } from "../pet-redesign/moves/kept";
import { lookLayers } from "../pet-redesign/looks/look";
import {
  petDesign,
  type MossClump,
  type PetDesign,
} from "../pet-redesign/registry";
import { dress } from "../pet-redesign/worn/worn";
import {
  bodyDefs,
  SHELL_CROWN,
  quillpupBody,
  shellkinBody,
  SPROUT_AT,
  sproutLeafY,
  sproutlingBody,
} from "./pet-bodies";

/* --------------------------------------------------------------- anchors */

interface Anchor {
  x: number;
  y: number;
  w: number;
  /** Turned (degrees): a neck that runs forward, not up. */
  r?: number;
  /** Where a strap or headphones round the head end (left, right), if not even about `x`. */
  span?: [number, number];
}
interface Shape {
  /** The top of the head (hats sit here) and its width. */
  head: Anchor;
  /** Where a collar or scarf goes. */
  neck: Anchor;
  /** The middle of the back (capes, wings). */
  back: Anchor;
  /** The eyes' line (masks, goggles). */
  eyes: Anchor;
  /**
   * A Shellkin's: where a piece stands on its shell, over its centre scute
   * (SHELL_CROWN, measured from the scutes it draws).
   */
  crown?: Anchor;
}
const SHAPES: Record<PetSpecies, Record<PetView, Shape>> = {
  sproutling: {
    front: {
      head: { x: 50, y: 36, w: 44 },
      neck: { x: 50, y: 71, w: 34 },
      back: { x: 50, y: 58, w: 46 },
      eyes: { x: 50, y: 55, w: 26 },
    },
    front3q: {
      head: { x: 50.5, y: 36, w: 42 },
      neck: { x: 45, y: 71, w: 30 },
      back: { x: 58, y: 58, w: 42 },
      eyes: { x: 37, y: 56, w: 18 },
    },
    side: {
      head: { x: 51.5, y: 36, w: 42 },
      neck: { x: 45, y: 71, w: 30 },
      back: { x: 62, y: 58, w: 40 },
      eyes: { x: 36.6, y: 55, w: 12 },
    },
    back3q: {
      head: { x: 50.5, y: 36, w: 42 },
      neck: { x: 56, y: 71, w: 30 },
      back: { x: 57, y: 58, w: 42 },
      eyes: { x: 37, y: 56, w: 18 },
    },
    back: {
      head: { x: 50, y: 36, w: 44 },
      neck: { x: 50, y: 71, w: 34 },
      back: { x: 50, y: 58, w: 46 },
      eyes: { x: 50, y: 55, w: 26 },
    },
  },
  quillpup: {
    front: {
      head: { x: 50, y: 33, w: 40 },
      neck: { x: 50, y: 69, w: 26 },
      back: { x: 50, y: 74, w: 34 },
      eyes: { x: 50, y: 49, w: 22 },
    },
    front3q: {
      head: { x: 50.5, y: 33, w: 38 },
      neck: { x: 46.5, y: 69, w: 23 },
      back: { x: 56, y: 74, w: 31 },
      eyes: { x: 39, y: 49, w: 16 },
    },
    side: {
      head: { x: 51, y: 33.5, w: 36 },
      neck: { x: 47, y: 69, w: 22 },
      back: { x: 60, y: 74, w: 30 },
      eyes: { x: 38.6, y: 48.4, w: 12 },
    },
    back3q: {
      head: { x: 51.5, y: 33, w: 38 },
      neck: { x: 55, y: 69, w: 23 },
      back: { x: 55, y: 74, w: 31 },
      eyes: { x: 40, y: 49, w: 16 },
    },
    back: {
      head: { x: 50, y: 33, w: 40 },
      neck: { x: 50, y: 69, w: 26 },
      back: { x: 50, y: 74, w: 34 },
      eyes: { x: 50, y: 49, w: 22 },
    },
  },
  shellkin: {
    front: {
      crown: { ...SHELL_CROWN.front, w: 0 },
      head: { x: 50, y: 51.4, w: 26 },
      neck: { x: 50, y: 80, w: 22 },
      back: { x: 50, y: 50, w: 60 },
      eyes: { x: 50, y: 66, w: 14 },
    },
    front3q: {
      crown: { ...SHELL_CROWN.front3q, w: 0 },
      head: { x: 31, y: 52.8, w: 23 },
      neck: { x: 38, y: 79, w: 17, r: -40 },
      back: { x: 55, y: 50, w: 60 },
      eyes: { x: 29.5, y: 67, w: 12 },
    },
    side: {
      crown: { ...SHELL_CROWN.side, w: 0 },
      head: { x: 14.4, y: 44.9, w: 18.4 },
      neck: { x: 21, y: 69.6, w: 12.6, r: -74 },
      back: { x: 60, y: 51, w: 60 },
      eyes: { x: 10.6, y: 58.8, w: 9.4 },
    },
    back3q: {
      crown: { ...SHELL_CROWN.back3q, w: 0 },
      head: { x: 31, y: 52.8, w: 20 },
      neck: { x: 34, y: 79, w: 14, r: -40 },
      back: { x: 57, y: 50, w: 60 },
      eyes: { x: 30, y: 67, w: 10 },
    },
    back: {
      crown: { ...SHELL_CROWN.back, w: 0 },
      head: { x: 50, y: 51.4, w: 26 },
      neck: { x: 50, y: 80, w: 22 },
      back: { x: 50, y: 50, w: 60 },
      eyes: { x: 50, y: 66, w: 14 },
    },
  },
};

/** A species' anchors in a view, on the body it is drawn with. */
const shapeOf = (species: PetSpecies, view: PetView): Shape => ({
  ...SHAPES[species][view],
  ...petDesign(species)?.shape?.[view],
});

/* ------------------------------------------------------------ the bodies */

interface Paint {
  /** Painted on a Shellkin's shell (`ON_SHELL`), set once it's known. */
  onShell?: string;
  /** For a canvas that draws its Mythical sprites live (FormPaint). */
  live?: boolean;
  id: (name: string) => string;
  c: PetColors;
  line: string;
  skin: PetSkin;
  /** The pupils' and mouth's deep colour (never pale: see `eyeInk`). */
  ink: string;
  /** The gleam at the bottom of an eye. */
  iris: string;
}
const url = (p: Paint, name: string) => `url(#${p.id(name)})`;

/**
 * Which way a pet shows itself, as a fighter does (creature-design.ts):
 * its face walking down the screen, its side walking across (the art faces
 * left; the right is the left mirrored), its back walking up. Between them,
 * three-quarters round to its left (`front3q`: its face turned to the
 * left; `back3q`: its back, its face turned away to the left; the right is
 * the left mirrored), drawn for its spin (pet-rig.ts, `spinTurn`; owner,
 * 4 Dec: "vẽ thêm góc 3/4"): turned round, every feature moves round its
 * round body, the near eye full, the far one narrow by the edge, the far
 * arm and foot in shade behind.
 */
export type PetView = "front" | "front3q" | "side" | "back3q" | "back";
export const PET_VIEWS: readonly PetView[] = [
  "front",
  "front3q",
  "side",
  "back3q",
  "back",
];

/**
 * How bright a colour is (0 dark – 1 white), as the eye sees it.
 */
const luma = (h: string) => {
  const [r, g, b] = hex(h);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
};
/**
 * An eye's two colours: the deep pupil (also the mouth's line) and the
 * iris that glows up from the bottom of it. A skin's eye colour is its
 * iris: a pale one (white, gold, cyan: a "glowing" skin) used to fill the
 * whole eye and read as a blank, staring white (owner, 4 Dec: "mắt trắng
 * lè thấy sợ"). Now every eye is dark with a gleam of its colour and two
 * sparkles, the cute kind.
 */
export function eyeInk(c: PetColors) {
  const pale = luma(c.eye) > 0.5;
  // A white eye's gleam takes the skin's accent (its magic colour).
  const iris = !pale
    ? mix(c.eye, "#6d8fe6", 0.55)
    : luma(c.eye) > 0.9
      ? light(c.accent, 0.12)
      : c.eye;
  const pupil = pale ? mix("#141026", c.eye, 0.08) : c.eye;
  return { pupil, iris };
}

/**
 * A pet's parts, back to front: each its own layer, so the Plaza can move
 * them like a fighter's (pets/pet-rig.ts). Put together they are the pet.
 * Seen from the side, a far arm or foot comes before the body (behind
 * it) and the near one after; a Shellkin's legs all come before its shell
 * (its rim lies over them), its neck between its far and near legs.
 * The bodies are drawn in pet-bodies.ts.
 */
export type PetLayerName =
  | "accBack"
  | "neck"
  | "quills"
  | "tail"
  | "legBL"
  | "legBR"
  | "footL"
  | "footR"
  | "armL"
  | "armR"
  | "body"
  | "earL"
  | "earR"
  | "head"
  | "eyes"
  | "top"
  | "accFront"
  | "accTop"
  /** Of a 2.0 look alone: a hat on a joint of its own, and what a move keeps. */
  | "hat"
  | KeptLayer;
type Layers = [PetLayerName, string][];

/* ------------------------------------------------------------ accessories */

type AccDraw = (p: Paint, s: Shape) => AccParts;
const star = (x: number, y: number, r: number, fill: string, extra = "") => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (Math.PI / 5) * i;
    const rr = i % 2 ? r * 0.45 : r;
    return `${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`;
  }).join(" ");
  return `<polygon points="${pts}" fill="${fill}"${extra}/>`;
};
const flower = (x: number, y: number, r: number, petal: string, mid: string) =>
  Array.from({ length: 5 }, (_, i) => {
    const a = (Math.PI * 2 * i) / 5 - Math.PI / 2;
    return `<circle cx="${(x + Math.cos(a) * r).toFixed(1)}" cy="${(y + Math.sin(a) * r).toFixed(1)}" r="${(r * 0.8).toFixed(1)}" fill="${petal}"/>`;
  }).join("") +
  `<circle cx="${x}" cy="${y}" r="${(r * 0.7).toFixed(1)}" fill="${mid}"/>`;

/* ----------------------------------------------------------- coral */

/**
 * One coral tree, its root at (0, 0) and growing up (each limb's path and
 * its width): a stout trunk forking unevenly into limbs and twigs.
 */
const CORAL_TREE: readonly [string, number][] = [
  ["M0 0 Q -0.4 -3 0.4 -5.6", 3.6],
  ["M0.3 -4.6 Q -2.8 -6 -3.8 -9.6", 2.7],
  ["M-3.1 -7.8 Q -5.4 -8.4 -6.2 -10.8", 1.9],
  ["M-3.6 -9 Q -3.2 -11.4 -2.4 -12.4", 1.6],
  ["M0.5 -5 Q 3.6 -6.4 3.8 -10.6", 2.6],
  ["M3.6 -8.2 Q 5.8 -8.6 6.8 -10.2", 1.8],
  ["M0.4 -5.4 Q 0 -9.4 0.9 -13.4", 2.3],
  ["M0.6 -10.2 Q -1.3 -11.6 -1.4 -13.6", 1.5],
];
/** A path mirrored about x = `at` (its numbers in x y pairs). */
const mirror = (d: string, at: number) =>
  d.replace(
    /(-?[\d.]+) (-?[\d.]+)/g,
    (_, x, y) => `${n1(2 * at - Number(x))} ${y}`,
  );

/* --------------------------------------- worn under a Shellkin's chin */

/**
 * Under a Shellkin's chin, where it shows its face (pet-bodies.ts draws
 * the heads): a scarf or a strand runs from jaw to jaw, `dip` below them
 * at the middle, its knot or drop at `at` (its face's middle).
 */
interface Chin {
  l: [number, number];
  r: [number, number];
  dip: number;
  at: number;
}
const SHELL_CHIN: Record<"front" | "front3q", Chin> = {
  front: { l: [39.6, 77.2], r: [60.4, 77.2], dip: 4.3, at: 52.4 },
  front3q: { l: [21.6, 76.6], r: [41.4, 75.4], dip: 5, at: 29.4 },
};
/** The chin's curve: a point `t` of the way along, `down` below it. */
const chinAt = (ch: Chin, t: number, down = 0): [number, number] => {
  const [lx, ly] = ch.l,
    [rx, ry] = ch.r;
  const cx = (lx + rx) / 2,
    cy = (ly + ry) / 2 + 2 * ch.dip;
  const u = 1 - t;
  return [
    u * u * lx + 2 * t * u * cx + t * t * rx,
    u * u * ly + 2 * t * u * cy + t * t * ry + down,
  ];
};
const tOf = (ch: Chin, x: number) => (x - ch.l[0]) / (ch.r[0] - ch.l[0]);
const n1 = (v: number) => v.toFixed(1);

/** A sailor's knot: two short tails from it, the near one longer. */
const knotTails = (p: Paint, kx: number, ky: number) =>
  `<path d="M${n1(kx - 1)} ${n1(ky + 1)} C ${n1(kx - 1.8)} ${n1(ky + 3.4)} ${n1(kx - 3)} ${n1(ky + 5.4)} ${n1(kx - 4.6)} ${n1(ky + 7.2)} L ${n1(kx - 2.6)} ${n1(ky + 6.6)} L ${n1(kx - 1.4)} ${n1(ky + 8.4)} C ${n1(kx - 0.4)} ${n1(ky + 6)} ${n1(kx + 0.2)} ${n1(ky + 3.6)} ${n1(kx + 0.6)} ${n1(ky + 1.4)} Z` +
  ` M${n1(kx + 0.8)} ${n1(ky + 1)} C ${n1(kx + 2)} ${n1(ky + 2.8)} ${n1(kx + 3.4)} ${n1(ky + 4)} ${n1(kx + 5.4)} ${n1(ky + 5)} L ${n1(kx + 4)} ${n1(ky + 5.8)} L ${n1(kx + 4.6)} ${n1(ky + 7.6)} C ${n1(kx + 2.4)} ${n1(ky + 6.4)} ${n1(kx + 0.8)} ${n1(ky + 4.4)} ${n1(kx - 0.2)} ${n1(ky + 1.6)} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.1" stroke-linejoin="round"/>` +
  `<ellipse cx="${n1(kx)}" cy="${n1(ky)}" rx="2.5" ry="2.2" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.1"/>` +
  `<path d="M${n1(kx - 1.2)} ${n1(ky - 0.8)} q 1 -.8 2.2 -.3" fill="none" stroke="#fff" stroke-width=".7" stroke-linecap="round" opacity=".6"/>`;

/** A neckerchief rolled round under its chin, knotted at its face's middle. */
function neckerchief(p: Paint, ch: Chin) {
  const th = 4;
  const [lx, ly] = ch.l,
    [rx, ry] = ch.r;
  const cx = (lx + rx) / 2,
    cy = (ly + ry) / 2 + 2 * ch.dip;
  const band = `M${lx} ${ly} Q ${n1(cx)} ${n1(cy)} ${rx} ${ry} L ${n1(rx + 0.3)} ${n1(ry + th)} Q ${n1(cx)} ${n1(cy + th + 1.4)} ${n1(lx - 0.3)} ${n1(ly + th)} Z`;
  const stripe = `M${n1(lx + 0.6)} ${n1(ly + th * 0.55)} Q ${n1(cx)} ${n1(cy + th * 0.55 + 0.7)} ${n1(rx - 0.6)} ${n1(ry + th * 0.55)}`;
  const [kx, ky] = chinAt(ch, tOf(ch, ch.at), th * 0.62);
  return (
    `<path d="${band}" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.3" stroke-linejoin="round"/>` +
    `<path d="${stripe}" fill="none" stroke="#fff" stroke-width=".6" opacity=".65"/>` +
    knotTails(p, kx, ky)
  );
}

/** A pearl, its shine up and to the left. */
const pearl = (p: Paint, x: number, y: number, r: number) =>
  `<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" fill="${url(p, "pearl")}" stroke="${dark(p.c.trim, 0.35)}" stroke-width=".55"/>` +
  `<circle cx="${n1(x - r * 0.35)}" cy="${n1(y - r * 0.35)}" r="${n1(r * 0.3)}" fill="#fff" opacity=".9"/>`;
/** Its drop: a big pearl in a little gold cap, hung from the strand. */
const pearlDrop = (p: Paint, x: number, y: number) =>
  `<path d="M${n1(x)} ${n1(y - 1.6)} L ${n1(x)} ${n1(y + 0.6)}" stroke="#c9a227" stroke-width=".9"/>` +
  pearl(p, x, y + 2.6, 2.2) +
  `<path d="M${n1(x - 1.5)} ${n1(y + 1)} Q ${n1(x)} ${n1(y - 0.2)} ${n1(x + 1.5)} ${n1(y + 1)} L ${n1(x)} ${n1(y + 1.9)} Z" fill="#ffd166" stroke="#a8841c" stroke-width=".5"/>`;

/** A strand of pearls under its chin, a drop at its face's middle. */
function pearlStrand(p: Paint, ch: Chin) {
  const n = 12;
  const beads = Array.from({ length: n }, (_, i) => {
    const [x, y] = chinAt(ch, (i + 0.5) / n, 1.6);
    return pearl(p, x, y, 1.3);
  }).join("");
  const [dx, dy] = chinAt(ch, tOf(ch, ch.at), 2.4);
  return beads + pearlDrop(p, dx, dy);
}

/** The dewdrop it wears on its right leaf, and the light it catches. */
function dewOnLeaf(p: Paint, view: PetView) {
  const { x, k } = SPROUT_AT[view];
  const y0 = sproutLeafY(false);
  // On the leaf's face, where the sprout's own little drop sits.
  const cx = x + 10.8 * k,
    cy = y0 - 8.6;
  const rx = 3.8 * k;
  // Firefly Night, "glows softly after sundown": its drop is a firefly's
  // light, lit from inside, its glow wide and warm.
  const lit = p.skin.motif === "firefly";
  return (
    (lit
      ? `<circle cx="${n1(cx)}" cy="${n1(cy + 0.6)}" r="15" fill="${url(p, "glow")}"/>` +
        `<circle cx="${n1(cx)}" cy="${n1(cy + 0.6)}" r="8.5" fill="${p.c.trim}" opacity=".38"/>`
      : `<circle cx="${n1(cx)}" cy="${n1(cy + 0.6)}" r="8" fill="${url(p, "glow")}"/>`) +
    `<path d="M${n1(cx)} ${n1(cy - 5.8)} C ${n1(cx + rx * 0.5)} ${n1(cy - 2.6)} ${n1(cx + rx)} ${n1(cy - 0.6)} ${n1(cx + rx)} ${n1(cy + 1.2)} C ${n1(cx + rx)} ${n1(cy + 3.9)} ${n1(cx + rx * 0.5)} ${n1(cy + 4.8)} ${n1(cx)} ${n1(cy + 4.8)} C ${n1(cx - rx * 0.5)} ${n1(cy + 4.8)} ${n1(cx - rx)} ${n1(cy + 3.9)} ${n1(cx - rx)} ${n1(cy + 1.2)} C ${n1(cx - rx)} ${n1(cy - 0.6)} ${n1(cx - rx * 0.5)} ${n1(cy - 2.6)} ${n1(cx)} ${n1(cy - 5.8)} Z" fill="${url(p, "acc")}" fill-opacity=".92" stroke="${dark(p.c.trim, 0.35)}" stroke-width=".9"/>` +
    `<ellipse cx="${n1(cx - rx * 0.38)}" cy="${n1(cy + 0.6)}" rx="${n1(0.8 * k)}" ry="1.5" fill="#fff" opacity=".9"/>` +
    `<circle cx="${n1(cx + rx * 0.4)}" cy="${n1(cy + 2.6)}" r=".55" fill="#fff" opacity=".7"/>` +
    (lit
      ? `<ellipse cx="${n1(cx)}" cy="${n1(cy + 1.8)}" rx="${n1(rx * 0.55)}" ry="2.2" fill="#fffde8"/>`
      : "") +
    star(cx + 4.6 * k, cy - 4.4, 1.6, "#fff")
  );
}

/**
 * Frost Knight, "its helm never thaws": snow packed on the crown of its
 * helm, round the plume's foot, and icicles hanging from the brim at its
 * sides, clear of its eyes. `side`: the helm in profile (its face left).
 */
/** The sun on Sky Paladin's helm: a gold disc and its rays. */
function helmSun(p: Paint, x: number, y: number) {
  const rays = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2;
    const c = Math.cos(a),
      s = Math.sin(a);
    return `M${(x + c * 2.9).toFixed(2)} ${(y + s * 2.9).toFixed(2)} L ${(x + c * 4.6).toFixed(2)} ${(y + s * 4.6).toFixed(2)}`;
  }).join(" ");
  return (
    `<path d="${rays}" stroke="${dark(p.c.trim, 0.4)}" stroke-width="1.1" stroke-linecap="round"/>` +
    `<circle cx="${x}" cy="${y}" r="2.4" fill="#fff3b0" stroke="${p.line}" stroke-width=".8"/>`
  );
}
function helmFrost(p: Paint, h: { x: number; y: number }, side: boolean) {
  const snow = "#f4fbff",
    ice = "#9fd6f5",
    edge = dark("#7fb8dc", 0.25);
  const X = (dx: number) => n1(h.x + dx),
    Y = (dy: number) => n1(h.y + dy);
  // The cap: over the dome's top, its lower edge in soft lumps.
  const [l, r, lt, rt] = side ? [-13, 16.5, 3, 4.6] : [-17, 17, 3.6, 3.6];
  const lumps = side
    ? [
        [10, 2],
        [4, 0.8],
        [-2, 0.6],
        [-8, 1.4],
      ]
    : [
        [11, 1.6],
        [5.5, 0.6],
        [0, 0.4],
        [-5.5, 0.6],
        [-11, 1.6],
      ];
  let lower = "",
    px = r,
    py = rt;
  for (const [x, y] of [...lumps, [l, lt]]) {
    lower += ` Q ${X((px + x) / 2)} ${Y(Math.max(py, y) + 2.4)} ${X(x)} ${Y(y)}`;
    [px, py] = [x, y];
  }
  const cap =
    `M${X(l)} ${Y(lt)} C ${X(l - 0.8)} ${Y(-6.8)} ${X(r + 0.8)} ${Y(-6.8)} ${X(r)} ${Y(rt)}` +
    lower +
    " Z";
  const icicle = (dx: number, dy: number, len: number) =>
    `<path d="M${X(dx - 1.3)} ${Y(dy)} L ${X(dx)} ${Y(dy + len)} L ${X(dx + 1.3)} ${Y(dy)} Z"/>`;
  const icicles = side
    ? icicle(9, 11.4, 5.4) + icicle(13, 12.3, 6.6) + icicle(16.6, 13.3, 4.6)
    : icicle(-18.6, 11.4, 6.2) +
      icicle(-15.2, 10.9, 4.2) +
      icicle(15.2, 10.9, 4.2) +
      icicle(18.6, 11.4, 6.2);
  return (
    `<g fill="${ice}" stroke="${edge}" stroke-width=".7" stroke-linejoin="round">${icicles}</g>` +
    `<path d="${cap}" fill="${snow}" stroke="${edge}" stroke-width="1" stroke-linejoin="round"/>` +
    `<path d="M${X(side ? -9 : -12)} ${Y(-1)} Q ${X(side ? 1 : 0)} ${Y(-5)} ${X(side ? 11 : 12)} ${Y(-1)}" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".9"/>` +
    star(h.x + (side ? 6 : 8), h.y + 6, 1.7, "#fff") +
    star(h.x + (side ? -6 : -10), h.y + 7, 1.2, "#fff")
  );
}

/**
 * A comet's tail from its head at (x, y): three tapering plumes fanning
 * up and back to the right, rooted under the star so they read as its.
 */
function cometTail(p: Paint, x: number, y: number) {
  const plume = (
    len: number,
    rise: number,
    w: number,
    fill: string,
    o: number,
  ) =>
    `<path d="M${n1(x - w * 0.2)} ${n1(y - w)} Q ${n1(x + len * 0.5)} ${n1(y - rise * 0.75 - w * 0.9)} ${n1(x + len)} ${n1(y - rise)} Q ${n1(x + len * 0.5)} ${n1(y - rise * 0.45 + w * 0.8)} ${n1(x - w * 0.2)} ${n1(y + w)} Z" fill="${fill}" opacity="${o}"/>`;
  const glow = light(p.c.accent, 0.2);
  return (
    plume(30, 11, 4.6, glow, 0.55) +
    plume(25, 1, 3.4, glow, 0.5) +
    plume(26, 7, 3.2, light(p.c.accent, 0.55), 0.85) +
    plume(18, 5, 1.6, "#fff", 0.9) +
    [
      [x + 17, y - 10.5, 1.1],
      [x + 25, y - 3, 0.9],
      [x + 30, y - 8.5, 0.8],
    ]
      .map(
        ([cx, cy, r]) =>
          `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" opacity=".85"/>`,
      )
      .join("")
  );
}

/**
 * One leaf of a leaf cloak, hanging tip down from (x, y), turned `r`
 * degrees (its tip swings left for r > 0), with its midrib.
 */
const cloakLeaf = (
  p: Paint,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
) =>
  `<g transform="rotate(${n1(r)} ${n1(x)} ${n1(y)})">` +
  `<path d="M${n1(x)} ${n1(y - h * 0.42)} C ${n1(x + w * 0.62)} ${n1(y - h * 0.2)} ${n1(x + w * 0.5)} ${n1(y + h * 0.28)} ${n1(x)} ${n1(y + h * 0.58)} C ${n1(x - w * 0.5)} ${n1(y + h * 0.28)} ${n1(x - w * 0.62)} ${n1(y - h * 0.2)} ${n1(x)} ${n1(y - h * 0.42)} Z" fill="${fill}" stroke="${p.line}" stroke-width="1.1" stroke-linejoin="round"/>` +
  `<path d="M${n1(x)} ${n1(y - h * 0.3)} L ${n1(x)} ${n1(y + h * 0.42)}" stroke="${dark(fill, 0.3)}" stroke-width=".8" stroke-linecap="round" opacity=".7"/></g>`;

/** A leaf cloak's three greens: fresh, mid and deep. */
const cloakTones = (p: Paint) => {
  const fresh = p.c.body2 ?? light(p.c.accent, 0.45);
  return [fresh, mix(p.c.accent, fresh, 0.45), light(p.c.accent, 0.08)];
};

/**
 * "Wears the forest": a cloak of overlapping leaves hung from its
 * shoulders (rows from the hem up, each over the one below; outer leaves
 * swing out), a collar of moss, and a toadstool and a flower growing on
 * it, old as it is. Drawn about the back's middle `b`, `k` wide; `seen`:
 * from behind or the side (not from the front, its back unseen).
 */
function leafCloak(p: Paint, b: Anchor, k = 1, seen = true) {
  const tone = cloakTones(p);
  const rows: [number, number[]][] = [
    [20, [-20, -12, -4, 4, 12, 20]],
    [12, [-20, -10, 0, 10, 20]],
    [2, [-16.5, -5.5, 5.5, 16.5]],
    [-8, [-11, 0, 11]],
  ];
  const leaves = rows
    .map(([dy, xs], row) =>
      xs
        .map((dx, i) =>
          cloakLeaf(
            p,
            b.x + dx * k,
            b.y + dy,
            11.5 * k,
            17,
            -dx * 1.3,
            tone[(i + row) % 3],
          ),
        )
        .join(""),
    )
    .join("");
  const moss = [-14, -7, 0, 7, 14]
    .map(
      (dx) =>
        `<ellipse cx="${n1(b.x + dx * k)}" cy="${n1(b.y - 17.5 + Math.abs(dx) * 0.08)}" rx="${n1(4.6 * k)}" ry="2.6" fill="${tone[0]}" stroke="${p.line}" stroke-width=".7" transform="rotate(${dx * 2} ${n1(b.x + dx * k)} ${n1(b.y - 17.5)})"/>`,
    )
    .join("");
  const mx = b.x + 15 * k,
    my = b.y + 19;
  const toadstool =
    `<rect x="${n1(mx - 1.4)}" y="${n1(my - 1)}" width="2.8" height="4.6" rx="1.2" fill="#fff4dc" stroke="${p.line}" stroke-width=".7"/>` +
    `<path d="M${n1(mx - 4.4)} ${n1(my)} Q ${n1(mx)} ${n1(my - 7)} ${n1(mx + 4.4)} ${n1(my)} Z" fill="#e5484d" stroke="${p.line}" stroke-width=".8" stroke-linejoin="round"/>` +
    `<circle cx="${n1(mx - 1.4)}" cy="${n1(my - 2.4)}" r=".8" fill="#fff"/><circle cx="${n1(mx + 1.6)}" cy="${n1(my - 1.6)}" r=".6" fill="#fff"/>`;
  // Seen from the front only its leaves' tips show round its sides: the
  // moss over its shoulders would stand up like ears, so it's left out.
  if (!seen) return leaves + toadstool;
  return (
    leaves +
    moss +
    toadstool +
    flower(b.x - 11 * k, b.y - 1, 1.7, "#fff", p.c.trim)
  );
}

/**
 * The cloak's front: a garland of leaves on a vine from its shoulders
 * round under its smile, fastened with a gold leaf (l and r: where the
 * vine goes round behind; the low point at `low`).
 */
function leafGarland(
  p: Paint,
  l: [number, number],
  r: [number, number],
  low: [number, number],
) {
  const [cx, cy] = [
    2 * low[0] - (l[0] + r[0]) / 2,
    2 * low[1] - (l[1] + r[1]) / 2,
  ];
  const at = (t: number): [number, number] => [
    (1 - t) ** 2 * l[0] + 2 * (1 - t) * t * cx + t * t * r[0],
    (1 - t) ** 2 * l[1] + 2 * (1 - t) * t * cy + t * t * r[1],
  ];
  const tone = cloakTones(p);
  const leaves = [0.14, 0.3, 0.68, 0.86]
    .map((t, i) => {
      const [x, y] = at(t);
      return cloakLeaf(
        p,
        x,
        y + 2.2,
        4.6,
        7,
        i < 2 ? 18 : -18,
        tone[i % 2 ? 0 : 1],
      );
    })
    .join("");
  const [bx, by] = at(0.5);
  return (
    `<path d="M${n1(l[0])} ${n1(l[1])} Q ${n1(cx)} ${n1(cy)} ${n1(r[0])} ${n1(r[1])}" fill="none" stroke="${dark(p.c.accent, 0.15)}" stroke-width="2.4" stroke-linecap="round"/>` +
    leaves +
    `<path d="M${n1(bx)} ${n1(by - 3.4)} C ${n1(bx + 3.4)} ${n1(by - 1.4)} ${n1(bx + 2.6)} ${n1(by + 2.6)} ${n1(bx)} ${n1(by + 4)} C ${n1(bx - 2.6)} ${n1(by + 2.6)} ${n1(bx - 3.4)} ${n1(by - 1.4)} ${n1(bx)} ${n1(by - 3.4)} Z" fill="${p.c.trim}" stroke="${p.line}" stroke-width=".9"/>` +
    `<path d="M${n1(bx)} ${n1(by - 2)} L ${n1(bx)} ${n1(by + 2.8)}" stroke="${dark(p.c.trim, 0.35)}" stroke-width=".7"/>`
  );
}

/**
 * One side of a bee's wings (bee-wings), rooted at (x, y) on its upper
 * back: a big teardrop wing rising up and out, a small one tucked under
 * it from the same root, see-through in its trim with a vein each. `d`:
 * -1 its left, 1 its right; `turn`: degrees more (a side view's tilt).
 */
function beeWing(p: Paint, x: number, y: number, d: number, turn = 0) {
  const big = d * 38 + turn,
    small = d * 72 + turn;
  const wing = (rx: number, ry: number, r: number, o: number) =>
    `<g transform="translate(${x} ${y}) rotate(${r})">` +
    `<path d="M0 0 C ${-ry} ${-rx * 0.5} ${-ry * 0.9} ${-rx * 1.7} 0 ${-rx * 2} C ${ry * 0.9} ${-rx * 1.7} ${ry} ${-rx * 0.5} 0 0 Z" fill="${p.c.trim}" fill-opacity="${o}" stroke="${p.line}" stroke-width="1.2" stroke-linejoin="round"/>` +
    `<path d="M0 -1.5 Q ${ry * 0.2} ${-rx} 0 ${-rx * 1.75}" stroke="${p.line}" stroke-width=".7" fill="none" opacity=".45"/>` +
    `</g>`;
  return wing(7, 6.6, small, 0.62) + wing(11, 8.6, big, 0.74);
}
/** A bee's stripes: two thin, soft bands low on its belly, curved to it. */
function beeStripes(p: Paint, view: "front" | "side") {
  const ink = mix(p.c.accent, p.c.body, 0.12);
  const bands =
    view === "side"
      ? "M36 74.5 Q 51 78.8 67 73.5 M40 80.6 Q 51 83.8 63 80"
      : "M35 74 Q 50 78.4 65 74 M39 80.2 Q 50 83.6 61 80.2";
  return `<path d="${bands}" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>`;
}

const ACCESSORIES: Record<PetAccessory, AccDraw> = {
  /* ---- Sproutling ---- */
  "flower-crown": (p, { head: h }) => {
    const parts: string[] = [];
    for (let i = 0; i < 5; i++) {
      const t = i / 4,
        x = h.x - h.w * 0.36 + t * h.w * 0.72,
        y = h.y + 3 - Math.sin(t * Math.PI) * 4;
      parts.push(
        `<ellipse cx="${x + 3}" cy="${y + 2}" rx="3.4" ry="1.8" fill="${p.c.accent}" transform="rotate(30 ${x + 3} ${y + 2})"/>`,
        flower(x, y, 2.6, i % 2 ? p.c.trim : light(p.c.trim, 0.5), "#ffd84d"),
      );
    }
    return {
      front: `<g stroke="${p.line}" stroke-width=".6">${parts.join("")}</g>`,
    };
  },
  // Drawn whole by tiny-climber.ts, on layers of its own (withClimberKit).
  "climbing-kit": () => ({}),
  "twig-fork": (p, { head: h }) => ({ front: twigFork(p, h) }),
  "acorn-cap": (p, { head: h }) => ({
    front:
      `<path d="M${h.x - 15} ${h.y + 6} C ${h.x - 15} ${h.y - 8} ${h.x + 15} ${h.y - 8} ${h.x + 15} ${h.y + 6} Q ${h.x} ${h.y + 10} ${h.x - 15} ${h.y + 6} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.6"/>` +
      `<path d="M${h.x - 11} ${h.y} L ${h.x - 5} ${h.y + 6} M${h.x - 5} ${h.y - 3} L ${h.x + 3} ${h.y + 6} M${h.x + 2} ${h.y - 4} L ${h.x + 9} ${h.y + 4} M${h.x + 8} ${h.y - 2} L ${h.x + 12} ${h.y + 3}" stroke="${dark(p.c.trim, 0.35)}" stroke-width="1.1" stroke-linecap="round"/>`,
  }),
  "mushroom-cap": (p, { head: h }) => ({
    front:
      `<path d="M${h.x - 25} ${h.y + 8} C ${h.x - 24} ${h.y - 14} ${h.x + 24} ${h.y - 14} ${h.x + 25} ${h.y + 8} Q ${h.x} ${h.y + 13} ${h.x - 25} ${h.y + 8} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.8"/>` +
      [
        [-13, 0, 3.6],
        [2, -5, 4.4],
        [15, 1, 3],
        [-3, 4, 2.4],
      ]
        .map(
          ([dx, dy, r]) =>
            `<ellipse cx="${h.x + dx}" cy="${h.y + dy}" rx="${r}" ry="${r * 0.8}" fill="#fff" opacity=".95"/>`,
        )
        .join(""),
  }),
  "straw-hat": (p, { head: h }) => ({
    front:
      `<ellipse cx="${h.x}" cy="${h.y + 5}" rx="${h.w * 0.62}" ry="6" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.6"/>` +
      `<path d="M${h.x - 12} ${h.y + 4} C ${h.x - 12} ${h.y - 9} ${h.x + 12} ${h.y - 9} ${h.x + 12} ${h.y + 4} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.6"/>` +
      `<path d="M${h.x - 12} ${h.y + 1} Q ${h.x} ${h.y + 4} ${h.x + 12} ${h.y + 1} L ${h.x + 12} ${h.y + 4} Q ${h.x} ${h.y + 7} ${h.x - 12} ${h.y + 4} Z" fill="#e63946"/>` +
      `<path d="M${h.x - 20} ${h.y + 5} Q ${h.x} ${h.y + 9} ${h.x + 20} ${h.y + 5}" fill="none" stroke="${dark(p.c.trim, 0.25)}" stroke-width=".9" opacity=".7"/>`,
  }),
  "petal-scarf": (p, { neck: n }) => ({
    front:
      `<path d="M${n.x - n.w / 2} ${n.y - 3} Q ${n.x} ${n.y + 5} ${n.x + n.w / 2} ${n.y - 3} L ${n.x + n.w / 2} ${n.y + 2} Q ${n.x} ${n.y + 10} ${n.x - n.w / 2} ${n.y + 2} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.4"/>` +
      `<path d="M${n.x + 8} ${n.y + 3} C ${n.x + 14} ${n.y + 10} ${n.x + 12} ${n.y + 15} ${n.x + 17} ${n.y + 17} C ${n.x + 11} ${n.y + 18} ${n.x + 8} ${n.y + 12} ${n.x + 5} ${n.y + 5} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.3"/>` +
      flower(n.x - 6, n.y + 3, 1.9, light(p.c.trim, 0.55), "#ffd84d"),
  }),
  // "Wears the first drop of the day": a dewdrop on its leaf.
  "dew-pendant": (p) => ({ front: dewOnLeaf(p, "front") }),
  // A bee's pair of wings, set high on its back and rising behind it: on
  // each side a big wing over a small one, one shape from every view (owner,
  // 6 Dec: four wings at its four corners looked odd). Its stripes lie low
  // on its belly, thin, soft and curved to its roundness, clear of its face,
  // blush, mouth and arms (they crossed them).
  "bee-wings": (p, { back: b }) => ({
    back: [-1, 1].map((d) => beeWing(p, b.x + d * 15, b.y - 15, d)).join(""),
    front: beeStripes(p, "front"),
  }),
  // Petals in its trim round a golden heart.
  "lotus-crown": (p, { head: h }) => {
    const tones = [p.c.trim, light(p.c.trim, 0.35)];
    const petals = [-2, -1, 0, 1, 2]
      .map((i) => {
        const a = i * 22;
        return `<path d="M${h.x} ${h.y + 4} C ${h.x - 6} ${h.y - 4} ${h.x - 3} ${h.y - 12} ${h.x} ${h.y - 15} C ${h.x + 3} ${h.y - 12} ${h.x + 6} ${h.y - 4} ${h.x} ${h.y + 4} Z" fill="${tones[Math.abs(i) % 2]}" stroke="${p.line}" stroke-width="1.2" transform="rotate(${a} ${h.x} ${h.y + 4})"/>`;
      })
      .join("");
    const heart = `<circle cx="${h.x}" cy="${h.y + 1}" r="3.4" fill="#ffd84d" stroke="${p.line}" stroke-width="1"/>`;
    return { front: petals + heart };
  },
  // "Wears the forest": a cloak of leaves, its tips peeking out round its
  // sides, and a garland of leaves under its smile.
  "vine-cape": (p, { back: b, neck: n }) => ({
    back: leafCloak(p, b, 1.18, false),
    front: leafGarland(
      p,
      [n.x - n.w * 0.66, n.y - 3],
      [n.x + n.w * 0.66, n.y - 3],
      [n.x, n.y + 6.5],
    ),
  }),
  // Over the sprout, clear of its leaves (World Seed's stars grow on them).
  "starlit-halo": (p, { head: h }) => ({
    back: `<ellipse cx="${h.x}" cy="${h.y - 24}" rx="${h.w * 0.42}" ry="5" fill="none" stroke="${light(p.c.trim, 0.3)}" stroke-width="5" opacity=".45"/>`,
    front:
      `<ellipse cx="${h.x}" cy="${h.y - 24}" rx="${h.w * 0.42}" ry="5" fill="none" stroke="${p.c.trim}" stroke-width="2.4"/>` +
      star(
        h.x - h.w * 0.42,
        h.y - 24,
        4,
        p.c.trim,
        ` stroke="${p.line}" stroke-width=".7"`,
      ) +
      star(
        h.x + h.w * 0.42,
        h.y - 24,
        4,
        p.c.trim,
        ` stroke="${p.line}" stroke-width=".7"`,
      ) +
      star(h.x, h.y - 30, 3, "#fff"),
  }),

  /* ---- Quillpup ---- */
  bandana: (p, { head: h }) => ({
    front:
      `<path d="M${h.x - 19} ${h.y + 10} Q ${h.x} ${h.y - 1} ${h.x + 19} ${h.y + 10} L ${h.x + 18} ${h.y + 15} Q ${h.x} ${h.y + 6} ${h.x - 18} ${h.y + 15} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.5"/>` +
      `<path d="M${h.x + 18} ${h.y + 12} l 9 -3 l -3 6 l 6 3 l -9 1 Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.3" stroke-linejoin="round"/>` +
      [-10, -3, 4, 11]
        .map(
          (dx) =>
            `<circle cx="${h.x + dx}" cy="${h.y + 8 - Math.abs(dx) * 0.08}" r="1.1" fill="#fff"/>`,
        )
        .join(""),
  }),
  goggles: (p, { head: h }) => {
    // Pushed up on its brow, clear of its eyes (their tops at h.y + 11.6).
    const lens = (dx: number) =>
      `<circle cx="${h.x + dx}" cy="${h.y + 4}" r="6.2" fill="${dark(p.c.trim, 0.2)}" stroke="${p.line}" stroke-width="1.5"/>` +
      `<circle cx="${h.x + dx}" cy="${h.y + 4}" r="4.4" fill="${url(p, "glass")}"/>` +
      `<path d="M${h.x + dx - 2.5} ${h.y + 2} q 1.5 -1.5 3.5 -1.2" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
    return {
      front:
        `<path d="M${(h.span?.[0] ?? h.x - 21).toFixed(1)} ${h.y + 9} Q ${h.x} ${h.y} ${(h.span?.[1] ?? h.x + 21).toFixed(1)} ${h.y + 9}" stroke="${dark(p.c.trim, 0.3)}" stroke-width="3.2" fill="none"/>` +
        lens(-7) +
        lens(7),
    };
  },
  "knight-helm": (p, { head: h }) => ({
    front:
      `<path d="M${h.x - 20} ${h.y + 13} C ${h.x - 21} ${h.y - 7} ${h.x + 21} ${h.y - 7} ${h.x + 20} ${h.y + 13} Q ${h.x} ${h.y + 8} ${h.x - 20} ${h.y + 13} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.7"/>` +
      `<path d="M${h.x} ${h.y - 4} L ${h.x} ${h.y + 10}" stroke="${dark(p.c.trim, 0.3)}" stroke-width="2"/>` +
      `<path d="M${h.x - 20} ${h.y + 12} Q ${h.x} ${h.y + 7} ${h.x + 20} ${h.y + 12}" stroke="${dark(p.c.trim, 0.35)}" stroke-width="2.4" fill="none"/>` +
      `<path d="M${h.x} ${h.y - 3} C ${h.x - 3} ${h.y - 14} ${h.x + 8} ${h.y - 18} ${h.x + 14} ${h.y - 14} C ${h.x + 8} ${h.y - 13} ${h.x + 4} ${h.y - 8} ${h.x + 2} ${h.y - 2} Z" fill="${p.c.accent === p.c.trim ? "#e63946" : light(p.c.accent, 0.15)}" stroke="${p.line}" stroke-width="1.2"/>` +
      (p.skin.motif === "frost" ? helmFrost(p, h, false) : ""),
  }),
  // Sky Paladin's own (a Legendary): the knight's dome, but no crest (its
  // plume is its legend piece's), a brow pointed between its eyes, and a
  // sun on it. Clear of its eyes: the brow over each is higher than the
  // knight's.
  "paladin-helm": (p, { head: h }) => ({
    front:
      `<path d="M${h.x - 20} ${h.y + 13} C ${h.x - 21} ${h.y - 7} ${h.x + 21} ${h.y - 7} ${h.x + 20} ${h.y + 13} L ${h.x + 9} ${h.y + 9.6} L ${h.x} ${h.y + 11.4} L ${h.x - 9} ${h.y + 9.6} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.7" stroke-linejoin="round"/>` +
      `<path d="M${h.x} ${h.y - 4} L ${h.x} ${h.y}" stroke="${dark(p.c.trim, 0.3)}" stroke-width="2"/>` +
      `<path d="M${h.x - 20} ${h.y + 12} L ${h.x - 9} ${h.y + 8.6} L ${h.x} ${h.y + 10.4} L ${h.x + 9} ${h.y + 8.6} L ${h.x + 20} ${h.y + 12}" stroke="${dark(p.c.trim, 0.35)}" stroke-width="2.4" fill="none" stroke-linejoin="round"/>` +
      helmSun(p, h.x, h.y + 3.6),
  }),
  "bow-tie": (p, { neck: n }) => ({
    front:
      `<path d="M${n.x} ${n.y + 2} L ${n.x - 9} ${n.y - 3} L ${n.x - 9} ${n.y + 7} Z M${n.x} ${n.y + 2} L ${n.x + 9} ${n.y - 3} L ${n.x + 9} ${n.y + 7} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<circle cx="${n.x}" cy="${n.y + 2}" r="2.6" fill="${dark(p.c.trim, 0.2)}" stroke="${p.line}" stroke-width="1"/>`,
  }),
  headphones: (p, { head: h }) => {
    // Cups over its ears. Turned (`span`: far, near), the far cup is behind
    // its head, just peeking past it, never over its far eye.
    const [l, r] = h.span ?? [h.x - 21, h.x + 21];
    const cup = (x: number) =>
      `<rect x="${(x - 4.5).toFixed(1)}" y="${h.y + 12}" width="9" height="12" rx="4" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.4"/>` +
      `<rect x="${(x - 2).toFixed(1)}" y="${h.y + 15}" width="4" height="6" rx="2" fill="#fff" opacity=".55"/>`;
    const band = `<path d="M${(l + 1).toFixed(1)} ${h.y + 16} C ${(l - 1).toFixed(1)} ${h.y - 6} ${(r + 1).toFixed(1)} ${h.y - 6} ${(r - 1).toFixed(1)} ${h.y + 16}" fill="none" stroke="${dark(p.c.trim, 0.55)}" stroke-width="3.4" stroke-linecap="round"/>`;
    return h.span
      ? { back: cup(l), front: band + cup(r) }
      : { front: band + cup(l) + cup(r) };
  },
  "hero-cape": (p, { back: b }) => ({
    back: `<path d="M${b.x - 13} ${b.y - 8} C ${b.x - 26} ${b.y + 2} ${b.x - 30} ${b.y + 14} ${b.x - 26} ${b.y + 18} L ${b.x - 14} ${b.y + 14} L ${b.x - 4} ${b.y + 19} L ${b.x + 6} ${b.y + 14} L ${b.x + 17} ${b.y + 18} L ${b.x + 28} ${b.y + 14} C ${b.x + 30} ${b.y + 6} ${b.x + 24} ${b.y - 2} ${b.x + 13} ${b.y - 8} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.6" stroke-linejoin="round"/>`,
    front:
      `<path d="M${b.x - 12} ${b.y - 7} Q ${b.x} ${b.y - 2} ${b.x + 12} ${b.y - 7}" stroke="${dark(p.c.trim, 0.3)}" stroke-width="2.6" fill="none"/>` +
      star(
        b.x,
        b.y - 4,
        3.6,
        "#ffd60a",
        ` stroke="${p.line}" stroke-width=".8"`,
      ),
  }),
  "star-collar": (p, { neck: n }) => ({
    front:
      `<path d="M${n.x - n.w / 2} ${n.y - 3} Q ${n.x} ${n.y + 4} ${n.x + n.w / 2} ${n.y - 3} L ${n.x + n.w / 2} ${n.y + 1} Q ${n.x} ${n.y + 8} ${n.x - n.w / 2} ${n.y + 1} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.3"/>` +
      star(
        n.x,
        n.y + 8,
        4.6,
        "#ffd60a",
        ` stroke="${p.line}" stroke-width="1"`,
      ),
  }),
  "flame-mane": (p, { head: h }) => {
    // A crest of flames fanned up round its crown, rising from behind its
    // head and its quills (their roots hidden by them), never out sideways.
    const cx = h.x,
      cy = h.y + 19;
    const flames = [-56, 56, -36, 36, -17, 17, 0]
      .map((a) => {
        const len = 47 - Math.abs(a) * 0.12,
          w = 8 - Math.abs(a) * 0.03,
          flick = a < 0 ? -1 : 1;
        const tip = `${n1(flick * w * 0.25)} ${n1(-len)}`;
        const body = `M${n1(-w)} 0 C ${n1(-w)} ${n1(-len * 0.45)} ${n1(-w * 0.2 + flick * 2)} ${n1(-len * 0.62)} ${tip} C ${n1(w * 0.3 + flick * 2)} ${n1(-len * 0.62)} ${n1(w * 1.05)} ${n1(-len * 0.42)} ${n1(w)} 0 Z`;
        const core = `M${n1(-w * 0.45)} ${n1(-len * 0.5)} C ${n1(-w * 0.45)} ${n1(-len * 0.7)} ${n1(flick * 0.8)} ${n1(-len * 0.78)} ${n1(flick * w * 0.2)} ${n1(-len * 0.88)} C ${n1(w * 0.4)} ${n1(-len * 0.76)} ${n1(w * 0.5)} ${n1(-len * 0.66)} ${n1(w * 0.45)} ${n1(-len * 0.5)} Z`;
        return (
          `<g transform="translate(${cx} ${cy}) rotate(${a})">` +
          `<path d="${body}" fill="${url(p, "flame")}" stroke="${dark(p.c.accent, 0.25)}" stroke-width="1.2" stroke-linejoin="round"/>` +
          `<path d="${core}" fill="#fff3b0" opacity=".85"/></g>`
        );
      })
      .join("");
    return { back: flames };
  },
  "dragon-horns": (p, { head: h }) => ({
    front: [-1, 1]
      .map(
        (d) =>
          `<path d="M${h.x + d * 9} ${h.y + 5} C ${h.x + d * 11} ${h.y - 4} ${h.x + d * 16} ${h.y - 10} ${h.x + d * 21} ${h.y - 12} C ${h.x + d * 18} ${h.y - 6} ${h.x + d * 17} ${h.y + 1} ${h.x + d * 15} ${h.y + 7} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.4" stroke-linejoin="round"/>` +
          `<path d="M${h.x + d * 11} ${h.y + 1} l ${d * 4} 1 M${h.x + d * 13} ${h.y - 4} l ${d * 4} 1" stroke="${dark(p.c.trim, 0.3)}" stroke-width="1"/>`,
      )
      .join(""),
  }),
  "comet-crown": (p, { head: h }) => {
    // Its own: a circlet of starlight, not a gold crown (a Legendary's
    // look; lead's review, 14 Dec). A band of its accent with three short
    // rays of light at its front and glints along it; over it, the comet,
    // its own ornament that the rig bobs as if it flew (pet-rig.ts,
    // "comet"): its tail streams back from the star, never beside it.
    const band = `M${h.x - 15} ${h.y + 8} Q ${h.x} ${h.y - 1} ${h.x + 15} ${h.y + 8} L ${h.x + 14} ${h.y + 11.4} Q ${h.x} ${h.y + 3} ${h.x - 14} ${h.y + 11.4} Z`;
    const ray = (dx: number, len: number) =>
      `<path d="M${h.x + dx - 1.6} ${h.y + 4.6} L ${h.x + dx * 1.25} ${h.y + 4 - len} L ${h.x + dx + 1.6} ${h.y + 4.6} Z" fill="#ffffff" stroke="${p.line}" stroke-width="1.1" stroke-linejoin="round"/>`;
    const glint = (x: number, y: number, r: number) =>
      `<path d="M${x} ${y - r} L ${x + r * 0.3} ${y - r * 0.3} L ${x + r} ${y} L ${x + r * 0.3} ${y + r * 0.3} L ${x} ${y + r} L ${x - r * 0.3} ${y + r * 0.3} L ${x - r} ${y} L ${x - r * 0.3} ${y - r * 0.3} Z" fill="#fff"/>`;
    return {
      top:
        cometTail(p, h.x, h.y - 13) +
        star(
          h.x,
          h.y - 13,
          5,
          "#fff",
          ` stroke="${p.c.accent}" stroke-width="1"`,
        ),
      front:
        ray(-6, 6) +
        ray(6, 6) +
        ray(0, 9) +
        `<path d="${band}" fill="${light(p.c.accent, 0.8)}" stroke="${p.line}" stroke-width="1.5" stroke-linejoin="round"/>` +
        `<path d="M${h.x - 12} ${h.y + 7.6} Q ${h.x} ${h.y + 0.6} ${h.x + 12} ${h.y + 7.6}" fill="none" stroke="${p.c.accent}" stroke-width=".8" stroke-linecap="round" opacity=".9"/>` +
        glint(h.x - 8, h.y + 6.6, 2).replace(
          'fill="#fff"',
          `fill="${dark(p.c.accent, 0.2)}"`,
        ) +
        glint(h.x + 8, h.y + 6.6, 2).replace(
          'fill="#fff"',
          `fill="${dark(p.c.accent, 0.2)}"`,
        ) +
        `<path d="M${h.x} ${h.y + 1} L ${h.x + 2.2} ${h.y + 4} L ${h.x} ${h.y + 7} L ${h.x - 2.2} ${h.y + 4} Z" fill="#fff" stroke="${p.line}" stroke-width=".9" stroke-linejoin="round"/>`,
    };
  },

  /* ---- Shellkin ---- */
  "sailor-cap": (p, { head: h }) => ({
    // A white crown over its head, the band at its brow, ribbons behind.
    front:
      `<path d="M${h.x + 8.6} ${h.y + 3.6} l 3.2 6.6 l 2 -.9 l -2.6 -6 Z M${h.x + 10} ${h.y + 3.2} l 4.6 5.2 l 1.6 -1.3 l -3.9 -4.6 Z" fill="${p.c.accent}" stroke="${p.line}" stroke-width=".8" stroke-linejoin="round"/>` +
      `<ellipse cx="${h.x}" cy="${h.y}" rx="12.5" ry="5.6" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.5"/>` +
      `<ellipse cx="${h.x - 3}" cy="${h.y - 2.2}" rx="5" ry="1.6" fill="#fff" opacity=".5"/>` +
      `<path d="M${h.x - 10.5} ${h.y + 1.6} Q ${h.x} ${h.y + 5.2} ${h.x + 10.5} ${h.y + 1.6} L ${h.x + 10.5} ${h.y + 4.4} Q ${h.x} ${h.y + 8} ${h.x - 10.5} ${h.y + 4.4} Z" fill="${p.c.accent}" stroke="${p.line}" stroke-width="1.2" stroke-linejoin="round"/>` +
      `<circle cx="${h.x}" cy="${h.y - 5.2}" r="1.8" fill="${p.c.accent}" stroke="${p.line}" stroke-width=".7"/>`,
  }),
  "top-hat": (p, { head: h }) => ({
    front: `<g transform="rotate(-8 ${h.x} ${h.y + 3})">
      <ellipse cx="${h.x}" cy="${h.y + 3}" rx="13" ry="3.2" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.4"/>
      <rect x="${h.x - 8}" y="${h.y - 14}" width="16" height="17" rx="1.5" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.4"/>
      <rect x="${h.x - 8}" y="${h.y - 2}" width="16" height="3.6" fill="${p.c.accent}"/>
      <rect x="${h.x - 5.5}" y="${h.y - 12}" width="2.4" height="9" rx="1" fill="#fff" opacity=".25"/></g>`,
  }),
  "scuba-mask": (p, { eyes: e }) => ({
    // The mask over its eyes, strapped round its head; the snorkel clips
    // to the strap and runs up the side of its head, its mouthpiece by its
    // mouth and its tip just over its crown: gear it wears, not a pole
    // standing off its shell.
    front:
      `<path d="M${e.x - 11} ${e.y - 1} L ${e.x - 13.4} ${e.y - 1.6} M${e.x + 11} ${e.y - 1} L ${e.x + 13.4} ${e.y - 1.6}" stroke="${dark(p.c.trim, 0.35)}" stroke-width="2.6" stroke-linecap="round"/>` +
      `<rect x="${e.x - 11}" y="${e.y - 6}" width="22" height="12" rx="5" fill="${url(p, "glass")}" fill-opacity=".45" stroke="${dark(p.c.trim, 0.2)}" stroke-width="2.6"/>` +
      `<path d="M${e.x - 7} ${e.y - 3} q 2 -2 5 -1.5" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round"/>` +
      `<path d="M${e.x + 6} ${e.y + 8.6} Q ${e.x + 12.6} ${e.y + 8.6} ${e.x + 12.6} ${e.y + 3} L ${e.x + 12.6} ${e.y - 9} Q ${e.x + 12.6} ${e.y - 12} ${e.x + 9.8} ${e.y - 12.4}" fill="none" stroke="${p.line}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M${e.x + 6} ${e.y + 8.6} Q ${e.x + 12.6} ${e.y + 8.6} ${e.x + 12.6} ${e.y + 3} L ${e.x + 12.6} ${e.y - 9} Q ${e.x + 12.6} ${e.y - 12} ${e.x + 9.8} ${e.y - 12.4}" fill="none" stroke="${p.c.accent}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<rect x="${e.x + 10.6}" y="${e.y - 2.6}" width="4" height="2.6" rx="1" fill="${dark(p.c.trim, 0.35)}"/>`,
  }),
  // Rolled round under its chin and knotted (its head lies over the rim,
  // its neck tucked under it: SHELL_CHIN), never a bib hung on its face.
  "captain-scarf": (p) => ({ front: neckerchief(p, SHELL_CHIN.front) }),
  "pearl-necklace": (p) => ({ front: pearlStrand(p, SHELL_CHIN.front) }),
  "shell-lantern": (p, { crown }) => ({
    // Its pole stands over the centre scute (drawn about 50, 38; moved there).
    front: `<g transform="translate(${n1(crown!.x - 50)} ${n1(crown!.y + 2.5 - 38)})">${
      `<path d="M50 38 L 50 33" stroke="${p.line}" stroke-width="1.4"/>` +
      `<circle cx="50" cy="28" r="9" fill="${p.c.trim}" opacity=".25"/>` +
      `<path d="M44 26 L 56 26 L 54 36 L 46 36 Z" fill="${url(p, "glass")}" stroke="${p.line}" stroke-width="1.3" stroke-linejoin="round"/>` +
      `<ellipse cx="50" cy="31" rx="2.6" ry="3.6" fill="${p.c.trim}"/>` +
      `<path d="M43 26 L 57 26 L 54 22 L 46 22 Z" fill="${dark(p.c.accent, 0.25)}" stroke="${p.line}" stroke-width="1.2"/>` +
      `<path d="M46 22 Q 50 16 54 22" fill="none" stroke="${p.line}" stroke-width="1.3"/>`
    }</g>`,
  }),
  "coral-crown": (p, { head: h }) => {
    // A tiara of the sea: branching coral (thick at the root, forking
    // unevenly, blunt knobbly tips dotted with polyps) round a scallop
    // shell and pearls on a band. Each limb is a round-capped stroke, an
    // outline under it, so the coral reads as one solid branching piece.
    type Limb = [string, number];
    const tree = (ox: number, oy: number, k: number, lean: number): Limb[] =>
      CORAL_TREE.map(([d, w]) => [
        d.replace(
          /(-?[\d.]+) (-?[\d.]+)/g,
          (_, x, y) =>
            `${n1(ox + (Number(x) + (lean * -Number(y)) / 10) * k)} ${n1(oy + Number(y) * k)}`,
        ),
        w * k,
      ]);
    const limbs: Limb[] = [
      ...tree(h.x + 8.4, h.y + 3.6, 0.62, 4.5),
      ...tree(h.x - 8.4, h.y + 3.6, 0.62, 4.5).map(
        ([d, w]) => [mirror(d, h.x - 8.4), w] as Limb,
      ),
      ...tree(h.x + 0.4, h.y + 3.4, 0.95, 0.6),
    ];
    const pass = (extra: number, fill: string, more = "") =>
      `<g fill="none" stroke="${fill}" stroke-linecap="round" stroke-linejoin="round"${more}>` +
      limbs
        .map(([d, w]) => `<path d="${d}" stroke-width="${n1(w + extra)}"/>`)
        .join("") +
      `</g>`;
    // Its knobbly tips and the polyps dotted along it.
    const ends = limbs
      .map(([d, w]) => {
        const nums = d.match(/-?[\d.]+/g)!.map(Number);
        const [x, y] = nums.slice(-2);
        return `<circle cx="${x}" cy="${y}" r="${n1(w * 0.52)}" fill="${light(p.c.trim, 0.18)}" stroke="${p.line}" stroke-width=".7"/><circle cx="${n1(x - w * 0.18)}" cy="${n1(y - w * 0.2)}" r="${n1(w * 0.2)}" fill="${light(p.c.trim, 0.6)}"/>`;
      })
      .join("");
    const band = `<path d="M${h.x - 11.5} ${h.y + 2} Q ${h.x} ${h.y + 5.8} ${h.x + 11.5} ${h.y + 2} L ${h.x + 11.5} ${h.y + 4.6} Q ${h.x} ${h.y + 8.4} ${h.x - 11.5} ${h.y + 4.6} Z" fill="${dark(p.c.trim, 0.25)}" stroke="${p.line}" stroke-width="1.1" stroke-linejoin="round"/>`;
    const pearls = [-8.6, -5.4, 5.4, 8.6]
      .map((dx) => {
        const y = h.y + 3.3 + (1 - (dx / 11.5) ** 2) * 1.9;
        return pearl(p, h.x + dx, y, 1.2);
      })
      .join("");
    // The scallop at its front: a fan of ribs over a little hinge.
    const sx = h.x,
      sy = h.y + 4.6;
    const ribs = [-3, -1.5, 0, 1.5, 3]
      .map(
        (dx) =>
          `M${n1(sx)} ${n1(sy + 1.6)} L ${n1(sx + dx * 1.15)} ${n1(sy - 3.6 + Math.abs(dx) * 0.35)}`,
      )
      .join(" ");
    const scallop =
      `<path d="M${n1(sx - 1.6)} ${n1(sy + 2.2)} L ${n1(sx - 4.4)} ${n1(sy - 1.6)} Q ${n1(sx - 4.4)} ${n1(sy - 4.8)} ${n1(sx)} ${n1(sy - 5)} Q ${n1(sx + 4.4)} ${n1(sy - 4.8)} ${n1(sx + 4.4)} ${n1(sy - 1.6)} L ${n1(sx + 1.6)} ${n1(sy + 2.2)} Z" fill="#fff1dc" stroke="${p.line}" stroke-width=".9" stroke-linejoin="round"/>` +
      `<path d="${ribs}" fill="none" stroke="${mix(p.c.trim, "#e8a07a", 0.5)}" stroke-width=".7" stroke-linecap="round"/>` +
      `<path d="M${n1(sx - 1.9)} ${n1(sy + 2.2)} L ${n1(sx + 1.9)} ${n1(sy + 2.2)} L ${n1(sx + 1.3)} ${n1(sy + 3.4)} L ${n1(sx - 1.3)} ${n1(sy + 3.4)} Z" fill="#ffe2b8" stroke="${p.line}" stroke-width=".7" stroke-linejoin="round"/>`;
    return {
      front:
        pass(1.7, p.line) +
        pass(0, p.c.trim) +
        pass(
          -0.4,
          dark(p.c.trim, 0.18),
          ` transform="translate(.45 .35)" opacity=".55"`,
        ).replace(
          /stroke-width="([\d.]+)"/g,
          (_, w) => `stroke-width="${n1(Number(w) * 0.45)}"`,
        ) +
        pass(
          0,
          light(p.c.trim, 0.4),
          ` transform="translate(-.4 -.2)" opacity=".7"`,
        ).replace(
          /stroke-width="([\d.]+)"/g,
          (_, w) => `stroke-width="${n1(Number(w) * 0.3)}"`,
        ) +
        ends +
        band +
        pearls +
        scallop,
    };
  },
  "wizard-hat": (p, { head: h }) => ({
    front:
      `<ellipse cx="${h.x}" cy="${h.y + 3}" rx="15" ry="4" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.4"/>` +
      `<path d="M${h.x - 9} ${h.y + 2} L ${h.x + 2} ${h.y - 22} Q ${h.x + 8} ${h.y - 25} ${h.x + 12} ${h.y - 19} Q ${h.x + 6} ${h.y - 19} ${h.x + 5} ${h.y - 15} L ${h.x + 9} ${h.y + 2} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.4" stroke-linejoin="round"/>` +
      star(h.x - 1, h.y - 7, 2.6, "#ffd60a") +
      star(h.x + 4, h.y - 1, 1.8, "#fff"),
  }),
  "gem-shell": (p, { crown }) => {
    // On the shell, its big gem over the centre scute, clear of its head
    // (which lies over the shell: from three-quarters round, out on the
    // left, so the gems move right).
    const q = crown!.x - 50;
    return {
      front: [
        [50 + q, 49, 4.4, p.c.trim],
        [33 + q * 1.4, 59 - q, 3.6, light(p.c.trim, 0.3)],
        [67 + q, 59, 3.6, mix(p.c.trim, "#ff4d6d", 0.5)],
        [42 + q, 41.5, 2.4, "#fff"],
        [58 + q, 41.5, 2.4, "#fff"],
      ]
        .map(([x, y, r, fill]) =>
          gem(x as number, y as number, r as number, fill as string, p.line),
        )
        .join(""),
    };
  },
  "nebula-crown": (p, { head: h }) => {
    // A crown of starlight on its crown, drawn rich (owner, 15 Dec: "vẽ
    // lại và refine những chi tiết ví dụ như vương miện cho đẹp và sinh
    // động hơn"): five faceted points over a band, each lit on its left and
    // shaded on its right, pearls on the outer tips, a band with a lit top
    // edge and a shaded foot, and three gems in it, the middle one large.
    const lit = light(p.c.trim, 0.45),
      shade = dark(p.c.trim, 0.3);
    const points = (
      [
        [-9, 4.6, 2.5],
        [-4.6, 6.8, 2.8],
        [0, 8.6, 3.2],
        [4.6, 6.8, 2.8],
        [9, 4.6, 2.5],
      ] as const
    )
      .map(([dx, tall, w]) => {
        const x = h.x + dx,
          base = h.y + 3.6 - Math.abs(dx) * 0.06,
          tip = h.y - tall;
        return (
          `<path d="M${n1(x - w)} ${n1(base)} L ${n1(x)} ${n1(tip)} L ${n1(x + w)} ${n1(base)} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.1" stroke-linejoin="round"/>` +
          // Its shaded right facet and the lit ridge up its left.
          `<path d="M${n1(x)} ${n1(tip + 0.9)} L ${n1(x + w - 0.6)} ${n1(base - 0.3)} L ${n1(x)} ${n1(base - 0.3)} Z" fill="${shade}" opacity=".35"/>` +
          `<path d="M${n1(x - w * 0.55)} ${n1(base - 0.8)} L ${n1(x - 0.25)} ${n1(tip + 1.6)}" stroke="#fff" stroke-width=".55" stroke-linecap="round" opacity=".75"/>` +
          (Math.abs(dx) > 8
            ? `<circle cx="${n1(x)}" cy="${n1(tip - 0.4)}" r="1" fill="${lit}" stroke="${p.line}" stroke-width=".5"/>`
            : "")
        );
      })
      .join("");
    const band =
      `<path d="M${h.x - 11.4} ${h.y + 3.2} Q ${h.x} ${h.y + 0.8} ${h.x + 11.4} ${h.y + 3.2} L ${h.x + 10.8} ${h.y + 6.8} Q ${h.x} ${h.y + 4.4} ${h.x - 10.8} ${h.y + 6.8} Z" fill="${p.c.trim}" stroke="${p.line}" stroke-width="1"/>` +
      `<path d="M${h.x - 10.6} ${h.y + 3.9} Q ${h.x} ${h.y + 1.6} ${h.x + 10.6} ${h.y + 3.9}" fill="none" stroke="${lit}" stroke-width=".7" opacity=".9"/>` +
      `<path d="M${h.x - 10.2} ${h.y + 6.1} Q ${h.x} ${h.y + 3.8} ${h.x + 10.2} ${h.y + 6.1}" fill="none" stroke="${shade}" stroke-width=".7" opacity=".7"/>`;
    const gems =
      gem(h.x - 6.2, h.y + 4.6, 1.15, p.c.accent, p.line) +
      gem(h.x + 6.2, h.y + 4.6, 1.15, p.c.accent, p.line) +
      gem(h.x, h.y + 4.2, 2.1, p.c.body2 ?? light(p.c.trim, 0.3), p.line) +
      `<circle cx="${n1(h.x + 0.7)}" cy="${n1(h.y + 4.9)}" r=".45" fill="#fff" opacity=".6"/>`;
    return {
      front: points + band + gems,
      // The star over its middle point is its ornament: the rig twinkles it
      // (pet-rig.ts, "twinkle").
      top: star(
        h.x,
        h.y - 11.2,
        2.3,
        "#fff",
        ` stroke="${p.line}" stroke-width=".5"`,
      ),
    };
  },
};

/* ------------------------------------------------- accessories, turned */

/** What each accessory is worn on: it decides how it looks turned. */
type AccKind = "head" | "neck" | "back" | "shell" | "sprout";
/** Helms that cover a Quillpup's crown: its hairline is hidden under them. */
const HELMS: ReadonlySet<PetAccessory> = new Set<PetAccessory>([
  "knight-helm",
  "paladin-helm",
]);
const ACC_KIND: Record<PetAccessory, AccKind> = {
  "climbing-kit": "back",
  "twig-fork": "head",
  "flower-crown": "head",
  "acorn-cap": "head",
  "mushroom-cap": "head",
  "straw-hat": "head",
  "petal-scarf": "neck",
  "dew-pendant": "sprout",
  "bee-wings": "back",
  "lotus-crown": "head",
  "vine-cape": "back",
  "starlit-halo": "head",
  bandana: "head",
  goggles: "head",
  "knight-helm": "head",
  "paladin-helm": "head",
  "bow-tie": "neck",
  headphones: "head",
  "hero-cape": "back",
  "star-collar": "neck",
  "flame-mane": "head",
  "dragon-horns": "head",
  "comet-crown": "head",
  "sailor-cap": "head",
  "top-hat": "head",
  "scuba-mask": "head",
  "captain-scarf": "neck",
  "pearl-necklace": "neck",
  "shell-lantern": "shell",
  "coral-crown": "head",
  "wizard-hat": "head",
  "gem-shell": "shell",
  "nebula-crown": "head",
};

/**
 * An accessory's parts in a turned view. `over`: the part that hangs
 * behind it from the front (a cape, wings) covers its back instead.
 */
interface AccParts {
  back?: string;
  front?: string;
  /**
   * An ornament over all of it that moves on its own (the comet on a
   * crown): on its own layer, `accTop`, so the rig can bob or sway it.
   */
  top?: string;
  over?: boolean;
}
type AccTurned = (p: Paint, s: Shape) => AccParts;

/** Narrower about `x` (a hat seen from the side), moved `dx`. */
const squeeze = (svg: string | undefined, x: number, sx: number, dx = 0) =>
  svg &&
  `<g transform="translate(${x + dx} 0) scale(${sx} 1) translate(${-x} 0)">${svg}</g>`;

/** A collar seen from the side: a band from the throat (left) round to the nape. */
function collarSide(p: Paint, n: Anchor, fill: string, w = 4.6) {
  const x0 = n.x - n.w / 2,
    x1 = n.x + n.w / 2;
  return `<path d="M${x0} ${n.y - 1} Q ${n.x} ${n.y + 2} ${x1} ${n.y - 5} L ${x1} ${n.y - 5 + w} Q ${n.x} ${n.y + 2 + w + 1} ${x0} ${n.y - 1 + w} Z" fill="${fill}" stroke="${p.line}" stroke-width="1.3" stroke-linejoin="round"/>`;
}
/** Where a side collar's front (the throat) is. */
const throat = (n: Anchor) => ({ x: n.x - n.w / 2 + 1.5, y: n.y + 1.4 });
/** A collar seen from behind: the band round the nape. */
const collarBack = (p: Paint, n: Anchor, fill: string) =>
  `<path d="M${n.x - n.w / 2} ${n.y - 3} Q ${n.x} ${n.y + 5} ${n.x + n.w / 2} ${n.y - 3} L ${n.x + n.w / 2} ${n.y + 1.5} Q ${n.x} ${n.y + 9.5} ${n.x - n.w / 2} ${n.y + 1.5} Z" fill="${fill}" stroke="${p.line}" stroke-width="1.3"/>`;

/** The side and back views of what doesn't just turn with the head (and
 *  three-quarters round, what the front's drawing can't turn into). */
const ACC_TURNED: Partial<
  Record<PetAccessory, Partial<Record<"front3q" | "side" | "back", AccTurned>>>
> = {
  /* ---- neckwear ---- */
  "petal-scarf": {
    side: (p, { neck: n }) => {
      const f = throat(n);
      return {
        back: `<path d="M${n.x + n.w / 2 - 3} ${n.y - 2} C ${n.x + n.w / 2 + 4} ${n.y + 4} ${n.x + n.w / 2 + 3} ${n.y + 10} ${n.x + n.w / 2 + 9} ${n.y + 13} C ${n.x + n.w / 2 + 2} ${n.y + 14} ${n.x + n.w / 2 - 2} ${n.y + 8} ${n.x + n.w / 2 - 5} ${n.y + 1} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.3"/>`,
        front:
          collarSide(p, n, url(p, "acc")) +
          flower(f.x + 3, f.y, 1.9, light(p.c.trim, 0.55), "#ffd84d"),
      };
    },
    back: (p, { neck: n }) => ({
      front:
        collarBack(p, n, url(p, "acc")) +
        `<path d="M${n.x - 2} ${n.y + 4} C ${n.x - 6} ${n.y + 10} ${n.x - 3} ${n.y + 14} ${n.x - 8} ${n.y + 17} C ${n.x - 1} ${n.y + 17} ${n.x + 2} ${n.y + 11} ${n.x + 2} ${n.y + 5} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.3"/>`,
    }),
  },
  "dew-pendant": {
    front3q: (p) => ({ front: dewOnLeaf(p, "front3q") }),
    side: (p) => ({ front: dewOnLeaf(p, "side") }),
  },
  "bow-tie": {
    side: (p, { neck: n }) => {
      const f = throat(n);
      return {
        front:
          collarSide(p, n, dark(p.c.trim, 0.2), 2.6) +
          `<path d="M${f.x + 1} ${f.y} L ${f.x + 6} ${f.y - 4.5} L ${f.x + 6.5} ${f.y + 4.5} Z M${f.x + 1} ${f.y} L ${f.x - 2.5} ${f.y - 4.6} L ${f.x - 2.5} ${f.y + 4.6} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.3" stroke-linejoin="round"/>` +
          `<ellipse cx="${f.x + 0.6}" cy="${f.y}" rx="1.6" ry="2.4" fill="${dark(p.c.trim, 0.2)}" stroke="${p.line}" stroke-width=".9"/>`,
      };
    },
    back: (p, { neck: n }) => ({
      front: collarBack(p, n, dark(p.c.trim, 0.2)),
    }),
  },
  "star-collar": {
    side: (p, { neck: n }) => {
      const f = throat(n);
      return {
        front:
          collarSide(p, n, url(p, "acc")) +
          star(
            f.x + 1,
            f.y + 6,
            4.2,
            "#ffd60a",
            ` stroke="${p.line}" stroke-width="1"`,
          ),
      };
    },
    back: (p, { neck: n }) => ({ front: collarBack(p, n, url(p, "acc")) }),
  },
  // From the side its head is out on its neck: the scarf round the neck
  // where it leaves the shell, knotted at its throat, its tails hanging.
  "captain-scarf": {
    front3q: (p) => ({ front: neckerchief(p, SHELL_CHIN.front3q) }),
    side: (p) => ({
      front:
        `<path d="M21.4 62.8 Q 19.8 70 22.4 77.4 L 25.8 78.2 Q 23.4 70.4 25 63.4 Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.3" stroke-linejoin="round"/>` +
        `<path d="M23.2 63.1 Q 21.6 70.2 24.1 77.8" fill="none" stroke="#fff" stroke-width=".8" opacity=".7"/>` +
        knotTails(p, 23.6, 78.4),
    }),
  },
  "pearl-necklace": {
    front3q: (p) => ({ front: pearlStrand(p, SHELL_CHIN.front3q) }),
    side: (p) => ({
      front:
        Array.from({ length: 7 }, (_, i) => {
          const t = (i + 0.5) / 7,
            u = 1 - t;
          return pearl(
            p,
            u * u * 22.6 + 2 * t * u * 20.6 + t * t * 23.6,
            u * u * 63.6 + 2 * t * u * 70.4 + t * t * 77.4,
            1.3,
          );
        }).join("") + pearlDrop(p, 23.8, 78.6),
    }),
  },

  /* ---- headwear with a face side ---- */
  goggles: {
    side: (p, { head: h }) => ({
      front:
        `<path d="M${h.x - 11} ${h.y + 4.5} Q ${h.x + 2} ${h.y} ${h.x + 19} ${h.y + 8}" stroke="${dark(p.c.trim, 0.3)}" stroke-width="3.2" fill="none" stroke-linecap="round"/>` +
        `<ellipse cx="${h.x - 11}" cy="${h.y + 4}" rx="4" ry="6.2" fill="${dark(p.c.trim, 0.2)}" stroke="${p.line}" stroke-width="1.5"/>` +
        `<ellipse cx="${h.x - 12.2}" cy="${h.y + 4}" rx="2.4" ry="4.4" fill="${url(p, "glass")}"/>` +
        `<path d="M${h.x - 13} ${h.y + 1.5} q .6 -1.6 1.8 -1.6" stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round"/>`,
    }),
    back: (p, { head: h }) => ({
      front:
        `<path d="M${h.x - 21} ${h.y + 12} Q ${h.x} ${h.y + 19} ${h.x + 21} ${h.y + 12}" stroke="${dark(p.c.trim, 0.3)}" stroke-width="3.2" fill="none"/>` +
        `<rect x="${h.x - 3}" y="${h.y + 13.4}" width="6" height="4" rx="1" fill="${p.c.trim}" stroke="${p.line}" stroke-width=".9"/>`,
    }),
  },
  bandana: {
    // Three-quarters round a band tied behind the head is tilted: highest
    // over the brow, where its face points, it wraps out of sight past the
    // far edge and slopes down round the near side to the knot at the back.
    // Its tails stick out past the head there. Above both eyes.
    front3q: (p, { head: h }) => {
      const at = (dx: number, dy: number) =>
        `${(h.x + dx).toFixed(1)} ${(h.y + dy).toFixed(1)}`;
      const band =
        `M${at(-16.9, 6)} C ${at(-15.5, 4.6)} ${at(-13.1, 3.5)} ${at(-10.5, 3.4)}` +
        ` C ${at(-0.5, 3.4)} ${at(11.5, 6.6)} ${at(20.9, 12.6)} L ${at(20.9, 17.5)}` +
        ` C ${at(9.5, 11.5)} ${at(-2.5, 8.6)} ${at(-10.5, 8.6)}` +
        ` C ${at(-15.5, 8.6)} ${at(-18.1, 9.2)} ${at(-19.7, 10)} Z`;
      const clip = p.id("bandana-3q");
      return {
        front:
          `<path d="M${at(19.9, 13.4)} l 8.6 -3 l -2.4 6 l 6 3.6 l -9.2 -.4 Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.3" stroke-linejoin="round"/>` +
          `<clipPath id="${clip}"><path d="${band}"/></clipPath>` +
          `<path d="${band}" fill="${url(p, "acc")}"/>` +
          // The side turning away is in shade; the brow catches the light.
          `<g clip-path="url(#${clip})"><rect x="${h.x + 6}" y="${h.y}" width="18" height="22" fill="${dark(p.c.trim, 0.45)}" opacity=".28"/></g>` +
          `<path d="M${at(-14.6, 4.9)} Q ${at(-8, 3.7)} ${at(2, 4.6)}" stroke="#fff" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".4"/>` +
          `<path d="${band}" fill="none" stroke="${p.line}" stroke-width="1.5" stroke-linejoin="round"/>` +
          (
            [
              [-16, 7.1, 0.75],
              [-10, 6, 1.1],
              [-2, 6.7, 1.1],
              [6.5, 8.6, 0.95],
            ] as const
          )
            .map(
              ([dx, dy, rx]) =>
                `<ellipse cx="${(h.x + dx).toFixed(1)}" cy="${(h.y + dy).toFixed(1)}" rx="${rx}" ry="1.1" fill="#fff"/>`,
            )
            .join(""),
      };
    },
    side: (p, { head: h }) => ({
      front:
        // Across its brow, above its eye (its top at h.y + 11.3).
        `<path d="M${h.x - 16} ${h.y + 6} Q ${h.x} ${h.y - 1} ${h.x + 17} ${h.y + 9} L ${h.x + 17} ${h.y + 14} Q ${h.x} ${h.y + 5} ${h.x - 15} ${h.y + 10.5} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.5"/>` +
        `<path d="M${h.x + 16} ${h.y + 11} l 8 -2 l -2 6 l 6 4 l -9 -1 Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.3" stroke-linejoin="round"/>` +
        [-10, -3, 4, 11]
          .map(
            (dx) =>
              `<circle cx="${h.x + dx}" cy="${h.y + 7.6 + dx * 0.1}" r="1.1" fill="#fff"/>`,
          )
          .join(""),
    }),
    back: (p, { head: h }) => ({
      front:
        `<path d="M${h.x - 19} ${h.y + 10} Q ${h.x} ${h.y + 5} ${h.x + 19} ${h.y + 10} L ${h.x + 18} ${h.y + 15} Q ${h.x} ${h.y + 10} ${h.x - 18} ${h.y + 15} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.5"/>` +
        `<path d="M${h.x - 1} ${h.y + 12} l -6 9 l 5 -1 Z M${h.x + 1} ${h.y + 12} l 7 8 l -5 0 Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.2" stroke-linejoin="round"/>` +
        `<circle cx="${h.x}" cy="${h.y + 12.4}" r="2.6" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.2"/>`,
    }),
  },
  headphones: {
    side: (p, { head: h }) => ({
      front:
        `<path d="M${h.x + 4} ${h.y + 11} C ${h.x + 2} ${h.y + 1} ${h.x + 1} ${h.y - 2} ${h.x - 1} ${h.y - 2.6}" fill="none" stroke="${dark(p.c.trim, 0.55)}" stroke-width="3.4" stroke-linecap="round"/>` +
        `<rect x="${h.x - 1}" y="${h.y + 10}" width="11" height="13" rx="5" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.4"/>` +
        `<circle cx="${h.x + 4.5}" cy="${h.y + 16.5}" r="3" fill="#fff" opacity=".5"/>`,
    }),
  },
  "knight-helm": {
    side: (p, { head: h }) => ({
      front:
        `<path d="M${h.x - 16} ${h.y + 12} C ${h.x - 17} ${h.y - 7} ${h.x + 19} ${h.y - 7} ${h.x + 19} ${h.y + 15} Q ${h.x + 2} ${h.y + 9} ${h.x - 16} ${h.y + 12} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.7"/>` +
        `<path d="M${h.x - 15} ${h.y + 4} C ${h.x - 9} ${h.y - 5} ${h.x + 6} ${h.y - 6} ${h.x + 15} ${h.y + 1}" stroke="${dark(p.c.trim, 0.3)}" stroke-width="2" fill="none"/>` +
        `<path d="M${h.x - 16} ${h.y + 11} Q ${h.x + 2} ${h.y + 7} ${h.x + 19} ${h.y + 14}" stroke="${dark(p.c.trim, 0.35)}" stroke-width="2.4" fill="none"/>` +
        `<path d="M${h.x + 2} ${h.y - 4} C ${h.x + 4} ${h.y - 14} ${h.x + 14} ${h.y - 16} ${h.x + 22} ${h.y - 10} C ${h.x + 15} ${h.y - 10} ${h.x + 9} ${h.y - 6} ${h.x + 6} ${h.y - 1} Z" fill="${p.c.accent === p.c.trim ? "#e63946" : light(p.c.accent, 0.15)}" stroke="${p.line}" stroke-width="1.2"/>` +
        (p.skin.motif === "frost" ? helmFrost(p, h, true) : ""),
    }),
  },
  "paladin-helm": {
    side: (p, { head: h }) => ({
      front:
        `<path d="M${h.x - 16} ${h.y + 12} C ${h.x - 17} ${h.y - 7} ${h.x + 19} ${h.y - 7} ${h.x + 19} ${h.y + 15} Q ${h.x + 4} ${h.y + 9.5} ${h.x - 7} ${h.y + 9.4} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.7" stroke-linejoin="round"/>` +
        `<path d="M${h.x - 15.5} ${h.y + 11} L ${h.x - 7} ${h.y + 8.4} Q ${h.x + 4} ${h.y + 8.5} ${h.x + 19} ${h.y + 14}" stroke="${dark(p.c.trim, 0.35)}" stroke-width="2.4" fill="none" stroke-linejoin="round"/>` +
        helmSun(p, h.x - 5, h.y + 3.4),
    }),
  },
  "scuba-mask": {
    // From behind its head is under its shell, and the mask with it: only
    // a rim of glass would peek out, so nothing shows.
    back: () => ({}),
    side: (p, { eyes: e }) => ({
      // The snorkel up its far side, tipping just over its crown.
      back: `<path d="M${e.x + 9} ${e.y + 3} L ${e.x + 12.6} ${e.y + 3} L ${e.x + 12.6} ${e.y - 9} q 0 -3 -2.8 -3.4" fill="none" stroke="${p.c.accent}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
      front:
        `<path d="M${e.x + 4} ${e.y - 3} Q ${e.x + 10} ${e.y - 5} ${e.x + 14} ${e.y - 1}" fill="none" stroke="${dark(p.c.trim, 0.2)}" stroke-width="2.2"/>` +
        `<rect x="${e.x - 4.5}" y="${e.y - 6}" width="9.5" height="12" rx="4" fill="${url(p, "glass")}" fill-opacity=".45" stroke="${dark(p.c.trim, 0.2)}" stroke-width="2.4"/>` +
        `<path d="M${e.x - 2.4} ${e.y - 3} q 1 -1.6 2.6 -1.4" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round"/>`,
    }),
  },
  "flame-mane": {
    side: (p, s) => ({
      back: squeeze(ACCESSORIES["flame-mane"](p, s).back, s.head.x, 0.7, 7),
    }),
  },

  /* ---- on the back ---- */
  "bee-wings": {
    // From the side: the far pair behind its back, the near pair over it,
    // both rising from its shoulders.
    side: (p, { back: b }) => ({
      back: beeWing(p, b.x + 4, b.y - 15, 1, -18),
      front: beeWing(p, b.x - 1, b.y - 14, 1, 6) + beeStripes(p, "side"),
    }),
    back: (p, s) => {
      const { back, front } = ACCESSORIES["bee-wings"](p, s);
      return {
        back: `<g transform="translate(0 2)">${back}</g>`,
        over: true,
        front,
      };
    },
  },
  "vine-cape": {
    // Three-quarters round: its cloak behind, the garland turned with
    // its body, its fastening nearer its near side.
    front3q: (p, s) => ({
      back: leafCloak(p, s.back, 1.05, false),
      front: leafGarland(p, [27, 67.5], [70.5, 66.5], [44, 77.5]),
    }),
    // From the side: leaves down its back, swinging back, the moss over
    // its shoulder; the garland runs from the cloak round its chest.
    side: (p, { back: b }) => {
      const tone = cloakTones(p);
      const rows: [number, number[]][] = [
        [22, [-4, 4, 11.5]],
        [12, [-3, 5, 12]],
        [2, [-2, 6, 12]],
        [-8, [0, 7.5]],
      ];
      return {
        back:
          rows
            .map(([dy, xs], row) =>
              xs
                .map((dx, i) =>
                  cloakLeaf(
                    p,
                    b.x + dx,
                    b.y + dy,
                    10.5,
                    17,
                    -10 - dx * 1.2,
                    tone[(i + row) % 3],
                  ),
                )
                .join(""),
            )
            .join("") +
          [-3, 3, 9]
            .map(
              (dx) =>
                `<ellipse cx="${b.x + dx}" cy="${n1(b.y - 17.5 + dx * 0.25)}" rx="4.4" ry="2.5" fill="${tone[0]}" stroke="${p.line}" stroke-width=".7" transform="rotate(${20 + dx * 2} ${b.x + dx} ${n1(b.y - 17.5 + dx * 0.25)})"/>`,
            )
            .join("") +
          `<rect x="${b.x + 9.6}" y="${b.y + 18}" width="2.8" height="4.6" rx="1.2" fill="#fff4dc" stroke="${p.line}" stroke-width=".7"/>` +
          `<path d="M${b.x + 6.6} ${b.y + 19} Q ${b.x + 11} ${b.y + 12} ${b.x + 15.4} ${b.y + 19} Z" fill="#e5484d" stroke="${p.line}" stroke-width=".8" stroke-linejoin="round"/>` +
          `<circle cx="${b.x + 9.6}" cy="${b.y + 16.6}" r=".8" fill="#fff"/>`,
        front: leafGarland(
          p,
          [b.x - 5, b.y + 7],
          [33, b.y + 17],
          [b.x - 16, b.y + 18.5],
        ),
        over: true,
      };
    },
    // From behind it covers its back (the garland is in front, unseen).
    back: (p, { back: b }) => ({ back: leafCloak(p, b, 0.9), over: true }),
  },
  "hero-cape": {
    side: (p, { back: b }) => ({
      back: `<path d="M${b.x - 6} ${b.y - 9} C ${b.x + 8} ${b.y - 6} ${b.x + 20} ${b.y + 4} ${b.x + 26} ${b.y + 15} L ${b.x + 18} ${b.y + 14} L ${b.x + 14} ${b.y + 19} L ${b.x + 8} ${b.y + 15} L ${b.x} ${b.y + 18} C ${b.x + 2} ${b.y + 6} ${b.x - 2} ${b.y - 2} ${b.x - 6} ${b.y - 9} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.6" stroke-linejoin="round"/>`,
      front:
        `<path d="M${b.x - 4} ${b.y - 9} Q ${b.x - 10} ${b.y - 6} ${b.x - 17} ${b.y - 5}" stroke="${dark(p.c.trim, 0.3)}" stroke-width="2.6" fill="none" stroke-linecap="round"/>` +
        star(
          b.x - 17,
          b.y - 5,
          3.4,
          "#ffd60a",
          ` stroke="${p.line}" stroke-width=".8"`,
        ),
    }),
    back: (p, { back: b }) => ({
      back:
        `<path d="M${b.x - 13} ${b.y - 9} C ${b.x - 22} ${b.y} ${b.x - 25} ${b.y + 12} ${b.x - 22} ${b.y + 17} L ${b.x - 12} ${b.y + 14} L ${b.x - 4} ${b.y + 18} L ${b.x + 4} ${b.y + 14} L ${b.x + 13} ${b.y + 18} L ${b.x + 22} ${b.y + 14} C ${b.x + 25} ${b.y + 8} ${b.x + 21} ${b.y - 1} ${b.x + 13} ${b.y - 9} Q ${b.x} ${b.y - 5} ${b.x - 13} ${b.y - 9} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.6" stroke-linejoin="round"/>` +
        `<path d="M${b.x - 8} ${b.y - 4} Q ${b.x - 9} ${b.y + 6} ${b.x - 12} ${b.y + 13} M${b.x + 6} ${b.y - 4} Q ${b.x + 8} ${b.y + 6} ${b.x + 12} ${b.y + 14}" stroke="${dark(p.c.trim, 0.25)}" stroke-width="1" fill="none" opacity=".6"/>`,
      over: true,
    }),
  },

  /* ---- on the shell ---- */

  "gem-shell": {
    side: (p, { crown }) => ({
      front: [
        [0, 52, 4.4, p.c.trim],
        [-15, 61, 3.6, light(p.c.trim, 0.3)],
        [15, 60, 3.6, mix(p.c.trim, "#ff4d6d", 0.5)],
        [-9, 46.5, 2.4, "#fff"],
        [10, 46, 2.4, "#fff"],
      ]
        .map(([dx, y, r, fill]) => [crown!.x + (dx as number), y, r, fill])
        .map(([x, y, r, fill]) =>
          gem(x as number, y as number, r as number, fill as string, p.line),
        )
        .join(""),
    }),
    back: (p, shape) => ({
      front:
        ACCESSORIES["gem-shell"](p, shape).front +
        gem(shape.crown!.x, 68, 3, light(p.c.trim, 0.3), p.line),
    }),
  },
};

/** A cut gem (a diamond with a glint). */
function gem(x: number, y: number, r: number, fill: string, line: string) {
  return (
    `<path d="M${x} ${y - r} L ${x + r} ${y} L ${x} ${y + r} L ${x - r} ${y} Z" fill="${fill}" stroke="${line}" stroke-width="1"/>` +
    `<path d="M${x - r * 0.3} ${y - r * 0.4} l ${r * 0.4} -0.2" stroke="#fff" stroke-width=".9"/>`
  );
}

/** Neckwear whose turned drawings are where they go, not round the neck's
 *  turn (a Shellkin's scarf and pearls: SHELL_CHIN, and from the side). */
const AS_DRAWN: ReadonlySet<PetAccessory> = new Set<PetAccessory>([
  "captain-scarf",
  "pearl-necklace",
]);

/**
 * An accessory in a view: the front as drawn; turned, its own side or back
 * if it has one, else headwear as from the front (narrower from the side).
 */
function accessoryIn(
  p: Paint,
  acc: PetAccessory,
  shape: Shape,
  view: PetView,
): AccParts {
  if (view === "front") return ACCESSORIES[acc](p, shape);
  // On a Sproutling's leaf: where the view draws its sprout.
  if (ACC_KIND[acc] === "sprout") return { front: dewOnLeaf(p, view) };
  if (view === "front3q" || view === "back3q") {
    // Three-quarters round: the front's or the back's drawing, at the
    // turned anchors (SHAPES), what sits on the head or neck narrower.
    const behind = view === "back3q";
    // A drawing of its own for three-quarters round, as drawn.
    const turned = behind ? undefined : ACC_TURNED[acc]?.front3q;
    if (turned) return turned(p, shape);
    const own = behind ? ACC_TURNED[acc]?.back : undefined;
    const kind = ACC_KIND[acc];
    // What sits on the face itself (goggles over the eyes) turns with the
    // face, not the round of the skull: over its eyes' middle.
    if (!behind && acc === "goggles") {
      // Its strap still runs from the head's edge round to the back (the
      // view narrows it about its new middle: these are the ends before).
      const { x, w } = shape.head,
        at = shape.eyes.x,
        out = (to: number) => at + (to - at) / 0.9;
      shape = {
        ...shape,
        head: { ...shape.head, x: at, span: [out(x - w / 2), out(x + w / 2)] },
      };
    }
    if (!behind && acc === "headphones") {
      // Its far ear is by the edge of its head: the far cup goes behind
      // it, out past its far eye (`out` undoes the view's narrowing).
      const { x, w } = shape.head,
        out = (to: number) => x + (to - x) / 0.9;
      shape = {
        ...shape,
        head: {
          ...shape.head,
          span: [out(shape.eyes.x - 11.5), x + w / 2 + 2],
        },
      };
    }
    const drawn = own ? own(p, shape) : ACCESSORIES[acc](p, shape);
    const { neck: n } = shape;
    const at =
      kind === "head" ? shape.head.x : kind === "neck" ? n.x : undefined;
    const narrow = (svg?: string) => {
      const out = at === undefined ? svg : squeeze(svg, at, 0.9);
      return kind === "neck" && n.r && out
        ? `<g transform="rotate(${n.r} ${n.x} ${n.y})">${out}</g>`
        : out;
    };
    return {
      ...drawn,
      back: narrow(drawn.back),
      front: narrow(drawn.front),
      top: narrow(drawn.top),
    };
  }
  const own = ACC_TURNED[acc]?.[view as "side" | "back"];
  if (own) {
    const drawn = own(p, shape);
    const { neck: n } = shape;
    if (ACC_KIND[acc] !== "neck" || !n.r || AS_DRAWN.has(acc)) return drawn;
    const turn = (svg?: string) =>
      svg && `<g transform="rotate(${n.r} ${n.x} ${n.y})">${svg}</g>`;
    return { ...drawn, back: turn(drawn.back), front: turn(drawn.front) };
  }
  const kind = ACC_KIND[acc];
  if (kind === "neck" && view === "side") return {};
  const drawn = ACCESSORIES[acc](p, shape);
  if (view === "side" && kind === "head")
    return {
      back: squeeze(drawn.back, shape.head.x, 0.84),
      front: squeeze(drawn.front, shape.head.x, 0.84),
      top: squeeze(drawn.top, shape.head.x, 0.84),
    };
  return drawn;
}

/* ----------------------------------------------------------- particles */

/**
 * The skin's particles in the Shop (CSS moves them: pets.css). Each is a
 * small shape around the pet; the battle draws its own (pet-follow.ts).
 */
/** Where a skin's particles show round it (art units), in turn. */
export const PET_PARTICLE_SPOTS: readonly (readonly [number, number])[] = [
  [18, 40],
  [82, 34],
  [24, 70],
  [78, 64],
  [50, 18],
];
/** How far a particle rises (art units: 6 below its spot to 16 above) and its widest half. */
export const PARTICLE_RISE = { below: 6, above: 16, half: 7.8 } as const;
const spotsBy = new Map<string, readonly (readonly [number, number])[]>();
/**
 * What a skin's particles keep clear of in a view (art units): its face
 * (petFaceBox), a Legendary's own piece standing out round it
 * (legend/index.ts legendBox), and First Note's twigs and coat.
 */
export function petKeepClear(skin: PetSkin, view: PetView) {
  const boxes: { x0: number; x1: number; y0: number; y1: number }[] = [];
  const face = petFaceBox(skin.species, view);
  if (face) boxes.push(face);
  const drop = PET_STAND_DROP[skin.species];
  const piece =
    skin.legend &&
    legendBox(skin.legend.piece, view, shapeOf(skin.species, view).head);
  const twigs =
    skin.accessory === "twig-fork"
      ? firstNoteBoxes(shapeOf(skin.species, view).head)
      : [];
  for (const box of [piece, ...twigs])
    if (box) boxes.push({ ...box, y0: box.y0 + drop, y1: box.y1 + drop });
  return boxes;
}
/**
 * Its particles' spots in a view, kept clear (petKeepClear): a spot whose
 * rising path (PARTICLE_RISE) would cross its face or its Legendary piece
 * moves out to the side, away from it (LEAD's review, 14 Dec: bubbles over
 * eyes and over Moon Tide's moon).
 */
export function petParticleSpots(
  skin: PetSkin,
  view: PetView,
  /** Drawn facing the other way (its picture mirrored, its particles not). */
  mirrored = false,
): readonly (readonly [number, number])[] {
  const key = `${skin.id}:${view}`;
  if (mirrored) {
    let m = spotsBy.get(`${key}:m`);
    if (!m)
      spotsBy.set(
        `${key}:m`,
        (m = petParticleSpots(skin, view).map(
          ([x, y]) => [100 - x, y] as const,
        )),
      );
    return m;
  }
  let spots = spotsBy.get(key);
  if (spots) return spots;
  const boxes = petKeepClear(skin, view);
  const { below, above, half } = PARTICLE_RISE;
  const crossing = (x: number, y: number) =>
    boxes.find(
      (b) =>
        x + half > b.x0 &&
        x - half < b.x1 &&
        y + below + half > b.y0 &&
        y - above - half < b.y1,
    );
  // The nearest clear spot to each (searched once per skin and view, on a
  // grid of whole units inside its box).
  // The nearest clear spot to each (searched once per skin and view, on a
  // grid of whole units inside its box), each in a space of its own: two
  // close together read as a pair of eyes (LEAD's review, 14 Dec).
  const APART = 14;
  const chosen: (readonly [number, number])[] = PET_PARTICLE_SPOTS.filter(
    ([x, y]) => !crossing(x, y),
  );
  const own = (x: number, y: number) =>
    chosen.every(([cx, cy]) => (x - cx) ** 2 + (y - cy) ** 2 >= APART ** 2);
  spots = PET_PARTICLE_SPOTS.map(([x0, y0]) => {
    if (!crossing(x0, y0)) return [x0, y0] as const;
    let best: readonly [number, number] = [x0, y0],
      d = Infinity;
    for (let y = 22; y <= 80; y++)
      for (let x = 6; x <= 94; x++) {
        const dd = (x - x0) ** 2 + (y - y0) ** 2;
        if (dd < d && !crossing(x, y) && own(x, y)) {
          d = dd;
          best = [x, y];
        }
      }
    chosen.push(best);
    return best;
  });
  spotsBy.set(key, spots);
  return spots;
}
/** How many particles a skin with an effect shows. */
export const petParticleCount = (skin: PetSkin) =>
  // A Mythical's head sprites take their place (pets/mythic-fx.ts).
  skin.effect && !skin.mythic ? (skin.rarity === "epic" ? 4 : 5) : 0;
/**
 * One particle's picture alone, centred on (0, 0) within ±6 units (pets/
 * pet-fx.ts paints it for the canvases), or none for a skin without one.
 */
export function petParticleSvg(skin: PetSkin, i: number) {
  if (!skin.effect) return "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 12 12">${particleShape(skin.effect, skin.colors, i)}</svg>`;
}
function particle(
  effect: PetEffect,
  c: PetColors,
  i: number,
  spots: readonly (readonly [number, number])[],
) {
  const [x, y] = spots[i % spots.length]!;
  return `<g class="pet-particle" style="--i:${i}" transform="translate(${x} ${y})"><g>${particleShape(effect, c, i)}</g></g>`;
}
function particleShape(effect: PetEffect, c: PetColors, i: number) {
  const tone = i % 2 ? c.trim : light(c.accent, 0.3);
  const shape = (() => {
    switch (effect) {
      case "sparkle":
        return `<path d="M0 -5 L1.3 -1.3 L5 0 L1.3 1.3 L0 5 L-1.3 1.3 L-5 0 L-1.3 -1.3 Z" fill="${i % 2 ? "#fff6b0" : "#fff"}"/>`;
      case "hearts":
        return `<path d="M0 3 C -5 -1 -3 -5 0 -2.5 C 3 -5 5 -1 0 3 Z" fill="#ff6b9a"/>`;
      case "bubbles":
        return `<circle r="3.2" fill="#fff" fill-opacity=".18" stroke="#e6fbff" stroke-width="1"/><circle cx="-1" cy="-1" r=".9" fill="#fff"/>`;
      case "leaves":
        return `<ellipse rx="3.6" ry="1.8" fill="${c.accent === c.body ? "#7cbf3a" : light(c.accent, 0.15)}" transform="rotate(35)"/>`;
      case "petals":
        return `<ellipse rx="3.2" ry="2" fill="${i % 2 ? "#ffc2dc" : "#fff0f6"}" transform="rotate(-30)"/>`;
      case "embers":
        return `<circle r="2" fill="${i % 2 ? "#ffd166" : "#ff7b2e"}"/>`;
      case "snow":
        return `<path d="M0 -3.5 V3.5 M-3 -1.8 L3 1.8 M-3 1.8 L3 -1.8" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>`;
      case "stars":
        return star(0, 0, 3.6, i % 2 ? "#fff" : tone);
      case "notes":
        return `<path d="M-1 2 V-4 L3 -5 V0" stroke="${tone}" stroke-width="1.4" fill="none"/><circle cx="-2.4" cy="2.2" r="1.8" fill="${tone}"/>`;
    }
  })();
  return shape ?? "";
}

/* ---------------------------------------------------------------- the svg */

/**
 * "Carries a galaxy on its back": the night sky over its shell (deep in
 * its body colour, its plates faint under it), nebula clouds in its two
 * colours, a band of stardust and a few bright stars. Drawn across the
 * shell's whole box; the shell's outline clips it, whatever the view.
 */
function galaxyShell(p: Paint, view: PetView) {
  // From the side its dome is longer and further back.
  const k = view === "side" ? 1.12 : 1,
    dx =
      view === "side" ? 8 : view === "front3q" || view === "back3q" ? 3.5 : 0;
  const X = (x: number) => n1(50 + dx + (x - 50) * k);
  const cloud = (
    x: number,
    y: number,
    rx: number,
    ry: number,
    fill: string,
    o: number,
  ) =>
    `<ellipse cx="${X(x)}" cy="${y}" rx="${n1(rx * k)}" ry="${ry}" fill="${fill}" opacity="${o}" transform="rotate(-18 ${X(x)} ${y})"/>`;
  const pink = p.c.body2 ?? p.c.trim;
  const dust = Array.from({ length: 16 }, (_, i) => {
    const t = i / 15;
    const x = 16 + t * 68,
      y = 66 - t * 22 + Math.sin(i * 2.3) * 3.2;
    return `<circle cx="${X(x)}" cy="${n1(y)}" r="${i % 3 ? 0.45 : 0.7}" fill="#fff" opacity="${i % 2 ? 0.55 : 0.85}"/>`;
  }).join("");
  const stars = (
    [
      [27, 52, 1.6],
      [62, 44, 1.3],
      [74, 64, 1.7],
      [41, 69, 1.1],
      [52, 57, 1.2],
    ] as const
  )
    .map(([x, y, r], i) =>
      star(Number(X(x)), y, r, i % 2 ? "#fff" : light(p.c.trim, 0.2)),
    )
    .join("");
  return (
    `<rect x="0" y="28" width="100" height="62" fill="${dark(p.c.body, 0.35)}" opacity=".8"/>` +
    cloud(38, 52, 24, 9, pink, 0.42) +
    cloud(66, 61, 22, 8, p.c.accent, 0.32) +
    cloud(45, 54, 11, 4, light(pink, 0.35), 0.38) +
    cloud(71, 47, 12, 5.5, mix(pink, p.c.accent, 0.5), 0.28) +
    dust +
    stars +
    `<ellipse cx="${X(36)}" cy="44" rx="${n1(11 * k)}" ry="4" fill="#fff" opacity=".14" transform="rotate(-16 ${X(36)} 44)"/>`
  );
}

/** Where the shell's dome sits in a view (its middle moved, its width). */
const domeIn = (view: PetView) => ({
  k: view === "side" ? 1.12 : 1,
  dx: view === "side" ? 8 : view === "front3q" || view === "back3q" ? 3.5 : 0,
});

/**
 * "The oldest turtle in the sea. Its shell is a reef": the sea's patina
 * deep over its lower plates, barnacles, tufts of coral and a strand of
 * kelp grown on it (its gems, the accessory, stay on top).
 */
function reefShell(p: Paint, view: PetView) {
  const { k, dx } = domeIn(view);
  const X = (x: number) => 50 + dx + (x - 50) * k;
  const deep = dark(p.c.body2 ?? p.c.body, 0.35);
  const barnacle = (x: number, y: number, r: number) =>
    `<circle cx="${n1(X(x))}" cy="${y}" r="${r}" fill="${light(p.c.belly, 0.1)}" stroke="${dark(p.c.body, 0.2)}" stroke-width=".7"/>` +
    `<circle cx="${n1(X(x))}" cy="${y}" r="${n1(r * 0.42)}" fill="${dark(p.c.body, 0.25)}"/>`;
  const coral = (x: number, y: number, s: number, fill: string) => {
    const cx = X(x);
    return `<path d="M${n1(cx)} ${y} L ${n1(cx)} ${n1(y - 4 * s)} M${n1(cx)} ${n1(y - 2 * s)} L ${n1(cx - 2.2 * s)} ${n1(y - 4.4 * s)} M${n1(cx)} ${n1(y - 2.6 * s)} L ${n1(cx + 2.4 * s)} ${n1(y - 4.8 * s)}" stroke="${fill}" stroke-width="${n1(1.6 * s)}" stroke-linecap="round" fill="none"/>`;
  };
  return (
    // Old, deep-sea green over its plates (they still show through).
    `<rect x="0" y="28" width="100" height="62" fill="${mix(p.c.body2 ?? p.c.accent, p.c.body, 0.45)}" opacity=".55"/>` +
    `<path d="M0 60 Q 50 52 100 60 L 100 90 L 0 90 Z" fill="${deep}" opacity=".5"/>` +
    `<path d="M${n1(X(16))} 63 C ${n1(X(26))} 56 ${n1(X(32))} 70 ${n1(X(42))} 63 C ${n1(X(50))} 57 ${n1(X(58))} 70 ${n1(X(68))} 64 C ${n1(X(74))} 60 ${n1(X(80))} 66 ${n1(X(86))} 62" fill="none" stroke="${mix(p.c.body2 ?? p.c.accent, "#2f7d32", 0.5)}" stroke-width="2.6" stroke-linecap="round"/>` +
    barnacle(22, 55, 2.8) +
    barnacle(27.5, 59.5, 2) +
    barnacle(24, 62.5, 1.4) +
    barnacle(79, 53, 2.5) +
    barnacle(83, 58, 1.6) +
    barnacle(60, 68.5, 1.8) +
    barnacle(38, 45, 1.6) +
    coral(70, 71, 1.35, "#ff7f6e") +
    coral(74.5, 71.5, 0.9, light(p.c.trim, 0.15)) +
    coral(30, 72, 1.15, light(p.c.trim, 0.15)) +
    coral(86, 68, 0.9, "#ff7f6e") +
    coral(17, 69, 0.8, "#ff7f6e")
  );
}

/** "Its lantern pulls the tide in and out": the tide's waves on its shell. */
function tideShell(p: Paint, view: PetView) {
  const { k, dx } = domeIn(view);
  const X = (x: number) => n1(50 + dx + (x - 50) * k);
  const wave = (y: number, o: number) =>
    `<path d="M${X(4)} ${y} ` +
    Array.from(
      { length: 8 },
      (_, i) => `q ${n1(6 * k)} -4 ${n1(12 * k)} 0`,
    ).join(" ") +
    `" fill="none" stroke="${light(p.c.body2 ?? p.c.accent, 0.35)}" stroke-width="1.6" stroke-linecap="round" opacity="${o}"/>`;
  return wave(60, 0.75) + wave(66, 0.5);
}

/**
 * Moss: a fresh green that reads against any shell or quills (a little of
 * the skin's body in it), its light tips and its shade.
 */
const mossTones = (p: Paint) => {
  const moss = mix("#86b83f", p.c.body, 0.2);
  return { moss, hi: light(moss, 0.32), lo: dark(moss, 0.3) };
};

/** Where the top of a Shellkin's shell runs in a view (shellkinBody's dome). */
const DOME: Record<PetView, number[][]> = {
  front: [
    [12.5, 76],
    [10.5, 49],
    [30, 35.5],
    [50, 35.5],
    [70, 35.5],
    [89.5, 49],
    [87.5, 76],
  ],
  back: [
    [12.5, 76],
    [10.5, 49],
    [30, 35.5],
    [50, 35.5],
    [70, 35.5],
    [89.5, 49],
    [87.5, 76],
  ],
  front3q: [
    [19, 77],
    [17.5, 48],
    [36, 39.5],
    [53.5, 39.5],
    [71, 39.5],
    [89, 48.5],
    [87.5, 77],
  ],
  back3q: [
    [19, 77],
    [17.5, 48],
    [36, 39.5],
    [53.5, 39.5],
    [71, 39.5],
    [89, 48.5],
    [87.5, 77],
  ],
  side: [
    [25.5, 80],
    [25, 53],
    [42, 41.5],
    [59.5, 41.5],
    [77, 41.5],
    [92, 54],
    [91, 80],
  ],
};
/** The shell's top edge at `x`, from its two curves (sampled). */
function domeY(view: PetView, x: number) {
  const d = DOME[view];
  const cubic = (
    a: number[],
    b: number[],
    c: number[],
    e: number[],
    t: number,
  ) =>
    [0, 1].map(
      (i) =>
        (1 - t) ** 3 * a[i] +
        3 * (1 - t) ** 2 * t * b[i] +
        3 * (1 - t) * t * t * c[i] +
        t ** 3 * e[i],
    );
  const half = x <= d[3][0] ? d.slice(0, 4) : d.slice(3, 7);
  let best = half[0],
    gap = Infinity;
  for (let i = 0; i <= 60; i++) {
    const q = cubic(half[0], half[1], half[2], half[3], i / 60);
    if (Math.abs(q[0] - x) < gap) [best, gap] = [q, Math.abs(q[0] - x)];
  }
  return best[1];
}

/**
 * Moss Stone, "has sat still so long it grew a garden": a mat of moss over
 * the top of its shell, hanging down in soft lumps, flecked with light,
 * and patches of it lower down (inside the shell's outline).
 */
function mossShell(p: Paint, view: PetView) {
  const { moss, hi, lo } = mossTones(p);
  const d = DOME[view];
  const x0 = d[0][0] + 1,
    x1 = d[6][0] - 1;
  const mid = d[3][0];
  // The mat's lower edge: lumps hanging down, deeper toward the sides.
  const n = 12,
    step = (x1 - x0) / n;
  const low = (i: number) => {
    const x = x0 + i * step;
    const side = Math.abs(x - mid) / (x1 - x0);
    return domeY(view, x) + 8 + side * 9 + ((i * 7) % 3) * 1.2;
  };
  let edge = `M${n1(x0)} ${n1(low(0))}`;
  for (let i = 1; i <= n; i++) {
    const x = x0 + i * step;
    edge += ` Q ${n1(x - step / 2)} ${n1(Math.max(low(i - 1), low(i)) + 3.2)} ${n1(x)} ${n1(low(i))}`;
  }
  const mat = `${edge} L ${n1(x1 + 6)} 20 L ${n1(x0 - 6)} 20 Z`;
  const flecks: string[] = [];
  for (let i = 0; i < 22; i++) {
    const x = x0 + 4 + ((i * 37) % 97) * ((x1 - x0 - 8) / 97);
    const top = domeY(view, x);
    const y = top + 2 + ((i * 53) % 11) * 0.62;
    flecks.push(
      `<circle cx="${n1(x)}" cy="${n1(y)}" r="${i % 3 ? 0.75 : 1.05}"/>`,
    );
  }
  const patch = (x: number, y: number, r: number) =>
    `<path d="M${n1(x - r)} ${n1(y)} q ${n1(r * 0.25)} ${n1(-r * 0.9)} ${n1(r)} ${n1(-r * 0.7)} q ${n1(r * 0.6)} ${n1(-r * 0.4)} ${n1(r)} ${n1(r * 0.3)} q ${n1(r * 0.5)} ${n1(r * 0.7)} ${n1(-r * 0.2)} ${n1(r * 0.9)} q ${n1(-r * 0.9)} ${n1(r * 0.5)} ${n1(-r * 1.8)} ${n1(-r * 0.5)} Z" fill="${moss}" stroke="${lo}" stroke-width=".7"/>` +
    `<circle cx="${n1(x - r * 0.2)}" cy="${n1(y - r * 0.45)}" r=".7" fill="${hi}"/>`;
  const side = view === "side";
  return (
    `<path d="${mat}" fill="${moss}" stroke="${lo}" stroke-width=".9" stroke-linejoin="round"/>` +
    // its own shade along the lumps, and light on its top
    `<path d="${edge}" fill="none" stroke="${lo}" stroke-width="2.2" opacity=".45" transform="translate(0 -1.4)"/>` +
    `<g fill="${hi}" opacity=".9">${flecks.join("")}</g>` +
    (side
      ? patch(78, 64, 3.6) + patch(40, 66, 2.8)
      : patch(mid - 25, 61, 3.4) + patch(mid + 26, 59, 3))
  );
}

/**
 * Its garden, growing up from the moss over the top of its shell: a
 * clover, a little white flower and a sprout (outside the shell's
 * outline, so they rise over its edge).
 */
function mossGarden(p: Paint, view: PetView) {
  const { moss, lo } = mossTones(p);
  const mid = DOME[view][3][0];
  const at = (dx: number) => [mid + dx, domeY(view, mid + dx) + 1.2];
  const leaf = (x: number, y: number, a: number, r: number) =>
    `<ellipse cx="${n1(x)}" cy="${n1(y - r)}" rx="${n1(r * 0.62)}" ry="${n1(r)}" transform="rotate(${a} ${n1(x)} ${n1(y)})"/>`;
  const clover = ([x, y]: number[]) =>
    `<path d="M${n1(x)} ${n1(y)} q -.4 -2.6 .4 -4.8" fill="none" stroke="${lo}" stroke-width=".9" stroke-linecap="round"/>` +
    `<g fill="${light(moss, 0.12)}" stroke="${lo}" stroke-width=".7">` +
    leaf(x + 0.4, y - 4.8, -55, 2.4) +
    leaf(x + 0.4, y - 4.8, 55, 2.4) +
    leaf(x + 0.4, y - 4.8, 180, 2.4) +
    `</g>`;
  const flower = ([x, y]: number[]) => {
    const fy = y - 6;
    const petals = Array.from({ length: 5 }, (_, i) => {
      const a = (i * 72 - 90) * (Math.PI / 180);
      return `<circle cx="${n1(x + Math.cos(a) * 1.9)}" cy="${n1(fy + Math.sin(a) * 1.9)}" r="1.45"/>`;
    }).join("");
    return (
      `<path d="M${n1(x)} ${n1(y)} q .8 -3 0 -6" fill="none" stroke="${lo}" stroke-width=".9" stroke-linecap="round"/>` +
      `<g fill="#fffaf0" stroke="${dark(p.c.trim, 0.25)}" stroke-width=".55">${petals}</g>` +
      `<circle cx="${n1(x)}" cy="${n1(fy)}" r="1.25" fill="#f6c343" stroke="${dark("#f6c343", 0.35)}" stroke-width=".5"/>`
    );
  };
  const sprout = ([x, y]: number[]) =>
    `<path d="M${n1(x)} ${n1(y)} l 0 -3.4" stroke="${lo}" stroke-width=".9" stroke-linecap="round"/>` +
    `<g fill="${light(moss, 0.2)}" stroke="${lo}" stroke-width=".6">` +
    leaf(x, y - 3.2, -60, 1.9) +
    leaf(x, y - 3.2, 60, 1.6) +
    `</g>`;
  // From the side its garden lies along the dome; from behind, the same.
  return view === "side"
    ? clover(at(-10)) + flower(at(4)) + sprout(at(15))
    : clover(at(-12)) + flower(at(6)) + sprout(at(16));
}

/**
 * Mossy, "naps in the forest so long it grew moss": soft clumps of moss on
 * the crown of its head and over its quills, a sprout in the biggest.
 */
function mossCoat(p: Paint, view: PetView) {
  const { moss, hi, lo } = mossTones(p);
  const clump = (x: number, y: number, r: number) => {
    const balls: [number, number, number][] = [
      [x, y, r],
      [x - r * 0.85, y + r * 0.35, r * 0.68],
      [x + r * 0.9, y + r * 0.3, r * 0.72],
      [x + r * 0.15, y - r * 0.5, r * 0.7],
    ];
    const c = (k: number, grow = 0) =>
      balls
        .map(
          ([bx, by, br]) =>
            `<circle cx="${n1(bx)}" cy="${n1(by + k)}" r="${n1(br + grow)}"/>`,
        )
        .join("");
    return (
      // An outline round them all, then the moss, its shade under it and
      // light on its top.
      `<g fill="${p.line}">${c(0, 0.9)}</g>` +
      `<g fill="${moss}">${c(0)}</g>` +
      `<path d="M${n1(x - r * 1.4)} ${n1(y + r * 0.55)} Q ${n1(x)} ${n1(y + r * 1.25)} ${n1(x + r * 1.5)} ${n1(y + r * 0.5)}" fill="none" stroke="${lo}" stroke-width="${n1(r * 0.35)}" stroke-linecap="round" opacity=".55"/>` +
      `<g fill="${hi}">` +
      `<circle cx="${n1(x - r * 0.3)}" cy="${n1(y - r * 0.35)}" r="${n1(r * 0.22)}"/>` +
      `<circle cx="${n1(x + r * 0.55)}" cy="${n1(y - r * 0.05)}" r="${n1(r * 0.16)}"/>` +
      `<circle cx="${n1(x - r * 0.95)}" cy="${n1(y + r * 0.2)}" r="${n1(r * 0.14)}"/>` +
      `</g>`
    );
  };
  const sprout = (x: number, y: number) =>
    `<path d="M${n1(x)} ${n1(y)} q .3 -1.8 0 -3.2" fill="none" stroke="${lo}" stroke-width=".8" stroke-linecap="round"/>` +
    `<g fill="${light(moss, 0.2)}" stroke="${lo}" stroke-width=".55">` +
    `<ellipse cx="${n1(x - 1.3)}" cy="${n1(y - 3.6)}" rx=".95" ry="1.7" transform="rotate(-55 ${n1(x)} ${n1(y - 3.2)})"/>` +
    `<ellipse cx="${n1(x + 1.2)}" cy="${n1(y - 3.6)}" rx=".85" ry="1.5" transform="rotate(55 ${n1(x)} ${n1(y - 3.2)})"/>` +
    `</g>`;
  const at: Record<PetView, readonly MossClump[]> = petDesign("quillpup")
    ?.moss ?? {
    front: [
      [44, 32, 4.6],
      [58.5, 32.5, 3.5],
      [71.5, 42, 2.7],
    ],
    front3q: [
      [47, 32, 4.6],
      [61.5, 33.5, 3.5],
      [77, 45, 2.8],
    ],
    side: [
      [53, 33, 4.4],
      [67, 36.5, 3.6],
      [80.5, 49, 3],
    ],
    back3q: [
      [45.5, 30.5, 4.8],
      [69, 34, 3.4],
      [64.5, 49.5, 3.2],
      [39.5, 50.5, 2.9],
    ],
    back: [
      [43, 31, 4.8],
      [58.5, 30.5, 3.7],
      [61.5, 48.5, 3.2],
      [37.5, 50, 2.9],
    ],
  };
  const [first, ...rest] = at[view];
  return (
    rest.map(([x, y, r]) => clump(x, y, r)).join("") +
    clump(...first) +
    sprout(first[0] + 0.6, first[1] - first[2] * 0.95)
  );
}

/**
 * World Seed, "stars grow on its leaves": little gold stars along each
 * leaf of its sprout (pet-bodies.ts, `leaf`), in every view.
 */
function leafStars(p: Paint, view: PetView) {
  const { x, k } = SPROUT_AT[view];
  const y0 = sproutLeafY(false);
  const at = (dir: 1 | -1, t: number) => {
    // Along the leaf's midrib, from its stem to its tip.
    const mid = [x + dir * 9, y0 - 8.4],
      tip = [x + dir * 18, y0 - 12];
    const px = (1 - t) ** 2 * x + 2 * (1 - t) * t * mid[0] + t * t * tip[0];
    const py = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * mid[1] + t * t * tip[1];
    return [x + (px - x) * k, py];
  };
  const edge = ` stroke="${p.line}" stroke-width=".55" stroke-linejoin="round"`;
  return ([-1, 1] as const)
    .map((dir) => {
      const [ax, ay] = at(dir, 0.42),
        [bx, by] = at(dir, 0.78);
      return (
        star(ax, ay - 0.6, 2.5, p.c.trim, edge) +
        star(bx, by - 0.4, 1.8, p.c.trim, edge)
      );
    })
    .join("");
}

/**
 * Void Howler, "howls at a moon from another sky": a crescent moon in its
 * glowing pink, up behind its quills, with two small stars.
 */
function voidMoon(p: Paint, view: PetView) {
  const [cx, cy] = view === "side" ? [77, 18] : [75, 18];
  const moon = p.c.trim;
  return (
    `<circle cx="${cx}" cy="${cy}" r="13" fill="${url(p, "glow")}" opacity=".7"/>` +
    `<path d="M${cx + 2} ${cy - 8} A 8 8 0 1 0 ${cx + 2} ${cy + 8} A 11 11 0 0 1 ${cx + 2} ${cy - 8} Z" fill="${light(moon, 0.2)}" stroke="${dark(moon, 0.45)}" stroke-width="1.2" stroke-linejoin="round"/>` +
    `<path d="M${cx - 4.5} ${cy - 3.5} Q ${cx - 6} ${cy + 1} ${cx - 3.2} ${cy + 4.6}" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".6"/>` +
    star(cx + 9, cy - 5, 1.8, "#fff") +
    star(cx + 6.5, cy + 8, 1.2, light(moon, 0.5))
  );
}

/**
 * Painted over a pet's own parts (`motif`): which part it goes on in each
 * view, and what. Moss Stone's garden rises from its shell; Mossy's moss
 * sits on its head and quills (its quills go over its head from behind).
 */
const ON_TOP: Partial<
  Record<
    PetSpecies,
    Partial<
      Record<
        PetMotif,
        (p: Paint, view: PetView) => [PetLayerName, string, "behind"?]
      >
    >
  >
> = {
  sproutling: {
    stars: (p, view) => ["top", leafStars(p, view)],
    "leaf-coat": (p, view) => [
      "body",
      leafCoat(p, view, petDesign("sproutling")?.leafCoat),
    ],
  },
  shellkin: { moss: (p, view) => ["body", mossGarden(p, view)] },
  quillpup: {
    moss: (p, view) => [
      view === "back" || view === "back3q" ? "quills" : "head",
      mossCoat(p, view),
    ],
    // Behind its quills, up over its head.
    voidmoon: (p, view) => ["quills", voidMoon(p, view), "behind"],
  },
};

/** What its story says it carries, painted on its shell (`motif`). */
const ON_SHELL: Partial<Record<PetMotif, (p: Paint, view: PetView) => string>> =
  {
    // Nebula Shell: "carries a galaxy on its back, and a crown of stars".
    galaxy: galaxyShell,
    reef: reefShell,
    moon: tideShell,
    moss: mossShell,
  };

const SHELLKIN_HEADWEAR: readonly string[] = [
  "sailor-cap",
  "top-hat",
  "coral-crown",
  "wizard-hat",
  "nebula-crown",
];

/** Shellkin hats too low to show over its shell straight from behind. */
const LOW_FROM_BEHIND: ReadonlySet<PetAccessory> = new Set<PetAccessory>([
  "top-hat",
]);

/**
 * The climber's kit (tiny-climber.ts) among a pet's parts, by where each
 * piece is from here: the hat on its head (`accTop`, which rides the head),
 * the pack and the rope behind it from the front (`accBack`) and over it
 * from behind (`accFront`), the straps under its near arm.
 */
function withClimberKit(
  parts: Layers,
  species: PetSpecies,
  view: PetView,
): Layers {
  const kit = climberKit(species, view, petDesign(species)?.climber);
  const behind = view === "back" || view === "back3q";
  const out: Layers = kit.back ? [["accBack", kit.back]] : [];
  // From behind a Quillpup's quills are over its hat, as they are its back.
  const hatUnder = behind && species === "quillpup" ? "quills" : undefined;
  for (const part of parts) {
    if (part[0] === hatUnder && kit.hat) out.push(["accTop", kit.hat]);
    out.push(part);
    if (part[0] === "body" && kit.straps) out.push(["accFront", kit.straps]);
  }
  if (behind && kit.hat && !hatUnder) out.push(["accTop", kit.hat]);
  if (kit.over) {
    // On a Shellkin's shell: under its head where its head is in front.
    const head = behind ? -1 : out.findIndex(([n]) => n === "head");
    if (head < 0) out.push(["accFront", kit.over]);
    else out.splice(head, 0, ["accFront", kit.over]);
  }
  if (!behind && kit.hat) out.push(["accTop", kit.hat]);
  return out;
}

export interface PetSvgOptions {
  /** Makes the gradient ids unique where several copies share a page. */
  scope: string;
  /** Shop particles and glow (the battle draws its own). */
  fx?: boolean;
  /** The ground shadow (the battle draws its own). */
  shadow?: boolean;
  /** Extra classes on the svg. */
  className?: string;
  /** An accessible name (otherwise the picture is hidden from readers). */
  label?: string;
  /** Which way it shows itself (its face, unless told). */
  view?: PetView;
}

/** A pet's parts with what its skin's fields put on them (accessory, motif, its
 *  Legendary or Mythical pieces), back to front. */
function fittedLayers(
  p: Paint,
  view: PetView,
  design: PetDesign | undefined,
): [PetLayerName, string][] {
  const { skin } = p;
  const shape = shapeOf(skin.species, view);
  const acc = skin.accessory;
  // Drawn for the body it is on, else version 1's piece at its anchors.
  const worn = acc && design?.worn?.[acc]?.(p, view);
  const drawn: AccParts = acc && !worn ? accessoryIn(p, acc, shape, view) : {};
  if (skin.species === "shellkin" && skin.motif)
    p.onShell = ON_SHELL[skin.motif]?.(p, view);
  // Shellkin's head is the smallest: what it wears on it is drawn larger.
  const grow =
    skin.species === "shellkin" && acc
      ? acc === "scuba-mask"
        ? shape.eyes
        : SHELLKIN_HEADWEAR.includes(acc)
          ? shape.head
          : null
      : null;
  const scaled = (svg?: string) =>
    svg && grow
      ? `<g transform="translate(${grow.x} ${grow.y}) scale(1.25) translate(${-grow.x} ${-grow.y})">${svg}</g>`
      : svg;
  const hatted =
    skin.species === "sproutling" &&
    !!acc &&
    [
      "acorn-cap",
      "mushroom-cap",
      "straw-hat",
      "lotus-crown",
      "flower-crown",
      "climbing-kit",
    ].includes(acc);
  const helmed = !!acc && HELMS.has(acc);
  const parts: Layers = design
    ? design.draw(p, view, { hat: hatted || helmed })
    : skin.species === "sproutling"
      ? sproutlingBody(p, hatted, view)
      : skin.species === "quillpup"
        ? quillpupBody(p, view, helmed)
        : shellkinBody(p, view);
  const top = skin.motif && ON_TOP[skin.species]?.[skin.motif]?.(p, view);
  if (top) {
    const i = parts.findIndex(([n]) => n === top[0]);
    if (i >= 0)
      parts[i] = [
        top[0],
        top[2] === "behind" ? top[1] + parts[i][1] : parts[i][1] + top[1],
      ];
  }
  let back = scaled(drawn.back),
    front = scaled(drawn.front),
    // From behind, a Shellkin's ornament on its head is hidden with it.
    hideTop = false;
  if (
    skin.species === "shellkin" &&
    (view === "back" || view === "back3q") &&
    acc
  ) {
    // From behind, its head is hidden by the shell: so is what it wears
    // there, but for the top of a tall hat; a collar doesn't show at all.
    const kind = ACC_KIND[acc];
    if (kind === "head") {
      back = (back ?? "") + (front ?? "") + (scaled(drawn.top) ?? "");
      front = undefined;
      hideTop = true;
    } else if (kind === "neck") back = front = undefined;
    // Straight from behind, a hat that only just clears the shell would
    // show as a stray sliver over its rim: it stays hidden.
    if (view === "back" && LOW_FROM_BEHIND.has(acc)) back = undefined;
  }
  // Behind everything and in front of everything: what it wears. (The
  // sprout comes before a hat: a hat covers its stem, its leaves show.)
  // From behind, a cape or wings cover its back (and a tail under them).
  const layers: Layers = [];
  if (back && !drawn.over) layers.push(["accBack", back]);
  const overAt =
    back && drawn.over
      ? Math.max(
          parts.findIndex(([n]) => n === "body"),
          parts.findIndex(([n]) => n === "tail"),
        )
      : -1;
  // A Quillpup from behind: its quills are its back, so what it wears on
  // its head or round its neck goes under them (only what rises or hangs
  // past them shows); a cape on its back stays over them.
  const underQuills =
    front &&
    skin.species === "quillpup" &&
    (view === "back" || view === "back3q") &&
    acc &&
    (ACC_KIND[acc] === "head" || ACC_KIND[acc] === "neck")
      ? parts.findIndex(([n]) => n === "quills")
      : -1;
  // Seen from the side, a collar goes round the body under the near arm.
  const collarAt =
    front && view === "side" && acc && ACC_KIND[acc] === "neck"
      ? parts.findIndex(
          ([n]) => n === (skin.species === "shellkin" ? "eyes" : "body"),
        )
      : -1;
  parts.forEach((part, i) => {
    if (i === underQuills) layers.push(["accFront", front!]);
    layers.push(part);
    if (i === overAt) layers.push(["accBack", back!]);
    if (i === collarAt) layers.push(["accFront", front!]);
  });
  if (front && collarAt < 0 && underQuills < 0)
    layers.push(["accFront", front]);
  const ornament = hideTop ? undefined : scaled(drawn.top);
  if (ornament) layers.push(["accTop", ornament]);
  const dressed = worn
    ? dress(layers, worn)
    : acc === "climbing-kit"
      ? withClimberKit(layers, skin.species, view)
      : layers;
  // A Legendary's own piece (pets/legend/), and a Mythical's own parts
  // (pet-mythic-forms.ts), on the layers they grow from.
  const refit = (name: PetLegendPiece | PetMythicForm, own: FormPieces) =>
    design?.refits?.[name]?.(p, view, own) ?? own;
  const pieced = skin.legend
    ? withFormPieces(
        dressed,
        refit(
          skin.legend.piece,
          legendPieces(skin.legend.piece, p, view, shape.head),
        ),
      )
    : dressed;
  return skin.mythic
    ? withFormPieces(
        pieced,
        refit(skin.mythic.form, mythicFormPieces(skin.mythic.form, p, view)),
      )
    : pieced;
}

/**
 * A skin's parts, back to front, and the gradients they paint with (ids
 * made unique by `scope`). `petSvg` puts them together; the Plaza paints
 * each on its own to move it (pets/pet-rig.ts).
 */
export function petLayers(
  skin: PetSkin,
  scope: string,
  view: PetView = "front",
  /** `live`: for a canvas drawing its Mythical sprites live (FormPaint). */
  /** `moves`: with what it keeps for its moves (pet-redesign/moves/kept.ts), for a rig. */
  o: { live?: boolean; moves?: boolean } = {},
) {
  const c = skin.colors;
  const id = (name: string) => `pet-${scope}-${name}`;
  const design = petDesign(skin.species);
  const line =
    design?.line(c) ?? dark(c.body2 ? mix(c.body, c.body2, 0.5) : c.body, 0.62);
  const ink = eyeInk(c);
  const p: Paint = {
    id,
    c,
    line,
    skin,
    ink: ink.pupil,
    iris: ink.iris,
    live: o.live,
  };
  // A look designed whole for the body it is on, else its fields' pieces.
  const look = design?.looks?.[skin.id];
  const dressed: [PetLayerName, string][] =
    design && look
      ? lookLayers(design, look, p, view)
      : fittedLayers(p, view, design);
  const formed: [PetLayerName, string][] =
    design && o.moves ? keepForMoves(design, look, p, view, dressed) : dressed;
  const body2 = c.body2 ?? dark(c.body, 0.16);
  const defs = `<defs>
<linearGradient id="${id("body")}" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="${light(c.body, 0.28)}"/><stop offset=".5" stop-color="${c.body}"/><stop offset="1" stop-color="${body2}"/></linearGradient>
<linearGradient id="${id("leaf")}" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${light(c.accent, 0.35)}"/><stop offset=".55" stop-color="${c.accent}"/><stop offset="1" stop-color="${dark(c.accent, 0.18)}"/></linearGradient>
<linearGradient id="${id("acc")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light(c.trim, 0.3)}"/><stop offset="1" stop-color="${dark(c.trim, 0.15)}"/></linearGradient>
<linearGradient id="${id("flame")}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${c.accent}"/><stop offset=".6" stop-color="${c.body2 ?? c.trim}"/><stop offset="1" stop-color="#fff3b0"/></linearGradient>
<radialGradient id="${id("glass")}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="${light(c.trim, 0.55)}"/><stop offset="1" stop-color="${mix(c.trim, "#2b6fa8", 0.45)}"/></radialGradient>
<linearGradient id="${id("eye")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ink.pupil}"/><stop offset=".45" stop-color="${ink.pupil}"/><stop offset="1" stop-color="${ink.iris}"/></linearGradient>
<radialGradient id="${id("pearl")}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="${mix(c.trim, "#d8cfe8", 0.5)}"/></radialGradient>
${bodyDefs(c, id)}${design?.defs(c, id) ?? ""}
<radialGradient id="${id("glow")}"><stop offset="0" stop-color="${skin.glow ?? c.trim}" stop-opacity=".75"/><stop offset="1" stop-color="${skin.glow ?? c.trim}" stop-opacity="0"/></radialGradient>
</defs>`;
  // Its feet on the ground (y 92), whatever its drawing's own feet say.
  const drop = PET_STAND_DROP[skin.species];
  return {
    defs,
    layers: formed.map(([name, svg]) => {
      // Lines at the weight the game draws them (art-outline.ts).
      const lined = outlined(svg, PET_LINE_MAX);
      return [
        name,
        drop ? `<g transform="translate(0 ${drop})">${lined}</g>` : lined,
      ] as [PetLayerName, string];
    }),
  };
}

/**
 * How far each species' drawing is moved down to stand on the ground (art
 * units; the ground at y 92). Sproutling's drawn feet end at 89.5, so it
 * stood 2.5 units over its shadow everywhere, a gap the owner saw (6 Dec);
 * Quillpup's end at 93.25 and Shellkin's at 91.5, on it. Its skeleton
 * moves with it (pet-rig.ts skeletonFor).
 */
export const PET_STAND_DROP: Record<PetSpecies, number> = {
  sproutling: 2.5,
  quillpup: 0,
  shellkin: 0,
};

/**
 * A Shellkin's shadow is its shell's on the floor, the same shape in every
 * place a pet stands (owner, 5 Dec 2026: the Lobby's "B4", then "dùng chung
 * cho tiện" for the Plaza, the Shop and matches): a little wider than the
 * shell (90 of its 100 art units from the front, against the shell's foot of
 * about 78), 4 wide to 1 deep as a low, wide dome casts, its feet inside it
 * and its front edge a few units in front of them, so the shell reads as
 * shading the floor round it. Its own depth, not each place's ground depth:
 * a match's ground is seen nearly from above, and a shadow that deep rose
 * behind the shell, over its top.
 */
export const SHELLKIN_SHADOW_ASPECT = 4;
/** How far its shadow reaches in front of its feet (art units, past the ground at 92). */
export const SHELLKIN_SHADOW_FRONT = 5;
/**
 * Its centre's offset from the box's middle (the art facing its own way,
 * left) and its half width, in each view, by its shell: the shell's foot
 * spans 12.5–87.5 from the front and back, 17–89 three-quarters and
 * 24.5–97.75 from the side (its head reaches out in front, its shell sits
 * back), and the shadow is 1.2 times that, as the Lobby's.
 */
export const SHELLKIN_SHADOW: Record<PetView, { cx: number; rx: number }> = {
  front: { cx: 0, rx: 45 },
  front3q: { cx: 3, rx: 43.5 },
  side: { cx: 10, rx: 45 },
  back3q: { cx: 4, rx: 43 },
  back: { cx: 0, rx: 45 },
};
/** Its head's anchor in a view (drawing units: its crown's middle, and width). */
export function petHead(species: PetSpecies, view: PetView) {
  return shapeOf(species, view).head;
}

/**
 * Its face in a view (art units, standing on the ground): a box round its
 * eyes and mouth, from its eyes' anchor. Nothing that drifts round it
 * (a Mythical's aura, pets/mythic-fx.ts) may cross it. None from behind.
 */
export function petFaceBox(species: PetSpecies, view: PetView) {
  if (view === "back" || view === "back3q") return null;
  const e = shapeOf(species, view).eyes;
  const y = e.y + PET_STAND_DROP[species];
  return {
    x0: e.x - e.w / 2 - 8,
    x1: e.x + e.w / 2 + 8,
    y0: y - 9,
    y1: y + 15,
  };
}

/**
 * A pet's shadow in a view: a Shellkin's by its shell (SHELLKIN_SHADOW,
 * its half depth and how far it reaches past its feet); null
 * for the others, whose shadow each picture draws as always.
 */
export function petShadowSpan(skin: PetSkin, view: PetView = "front") {
  const own = (petDesign("shellkin")?.shadow ?? SHELLKIN_SHADOW)[view];
  return skin.species === "shellkin"
    ? {
        ...own,
        /** Its half depth (art units). */
        ry: (own.rx * 2) / SHELLKIN_SHADOW_ASPECT / 2,
        front: SHELLKIN_SHADOW_FRONT,
      }
    : null;
}

/**
 * Where a pet stands across its box in a view, from the box's middle (art
 * units): its shadow's middle. A Shellkin turned is drawn off its box's
 * middle (its shell 3 to 10 units to one side, its head out the other), so
 * a place that stands a pet on one spot (the Shop's and Pets stage, the
 * Lobby) puts this point there, not the box's middle (owner, 15 Dec: "là
 * lỗi shop hay rùa vậy": the turtle stood off its stage's ring when turned).
 */
export function petStandX(skin: PetSkin, view: PetView) {
  return petShadowSpan(skin, view)?.cx ?? 0;
}

/**
 * A pet's shadow on a floor seen from the front, in a view (art units: its
 * box is 100, the ground at y 92): its middle's offset from the box's
 * middle (`cx`), its middle's height (`cy`) and its half width and depth.
 * The others' 48 wide and 9 deep, a unit below the ground; a Shellkin's its
 * shell's (petShadowSpan), its front edge just past its feet. The svg, the
 * Shop and Pets stage and the Lobby draw this one shape (owner, 5 Dec: "dùng
 * chung cho tiện"); the Plaza and a fight draw a Shellkin's from
 * petShadowSpan too, and the others' at their ground's depth.
 */
export function petShadowShape(skin: PetSkin, view: PetView = "front") {
  const span = petShadowSpan(skin, view);
  if (!span) return { cx: 0, cy: 93, rx: 24, ry: 4.5 };
  return {
    cx: span.cx,
    cy: Math.round((92 + span.front - span.ry) * 10) / 10,
    rx: span.rx,
    ry: span.ry,
  };
}

/** The svg's shadow under its feet (pets/pet-paint.ts parts have none). */
function petShadowEllipse(skin: PetSkin, view: PetView) {
  const { cx, cy, rx, ry } = petShadowShape(skin, view);
  return `<ellipse class="pet-shadow" cx="${50 + cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#0a0c1c" opacity=".28"/>`;
}

export function petSvg(skin: PetSkin, o: PetSvgOptions) {
  const c = skin.colors;
  const id = (name: string) => `pet-${o.scope}-${name}`;
  const view = o.view ?? "front";
  const { defs, layers } = petLayers(skin, o.scope, view);
  const shadow = o.shadow ? petShadowEllipse(skin, view) : "";
  const glow =
    o.fx && skin.glow
      ? `<ellipse class="pet-glow" cx="50" cy="70" rx="44" ry="30" fill="url(#${id("glow")})"/>`
      : "";
  const fx =
    o.fx && skin.effect
      ? `<g class="pet-particles" aria-hidden="true">${Array.from(
          { length: petParticleCount(skin) },
          (_, i) => particle(skin.effect!, c, i, petParticleSpots(skin, view)),
        ).join("")}</g>`
      : "";
  const label = o.label
    ? `role="img" aria-label="${o.label.replace(/"/g, "&quot;")}"`
    : 'aria-hidden="true" focusable="false"';
  const cls = [
    "pet-art",
    `pet-${skin.species}`,
    `pet-motion-${skin.motion}`,
    PETS[skin.species]?.flies ? "pet-flies" : "",
    skin.shimmer ? "pet-shimmer" : "",
    o.className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    `<svg class="${cls}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" ${label} data-pet-skin="${skin.id}"${view === "front" ? "" : ` data-pet-view="${view}"`}>` +
    defs +
    shadow +
    glow +
    `<g class="pet-figure">` +
    layers.map(([, svg]) => svg).join("") +
    `</g>` +
    fx +
    `</svg>`
  );
}

/** The art for a skin id (an id this build doesn't know: none). */
export function petSvgById(id: string, o: PetSvgOptions) {
  const skin = PET_SKIN_BY_ID[id];
  return skin ? petSvg(skin, o) : "";
}
