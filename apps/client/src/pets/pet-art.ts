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
import {
  PET_SKIN_BY_ID,
  type PetAccessory,
  type PetColors,
  type PetEffect,
  type PetSkin,
  type PetSpecies,
} from "../../../../packages/shared/src/pets";

/* ---------------------------------------------------------------- colour */

const hex = (c: string) => {
  const v = c.replace("#", "");
  const n = parseInt(
    v.length === 3
      ? v
          .split("")
          .map((x) => x + x)
          .join("")
      : v,
    16,
  );
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (r: number, g: number, b: number) =>
  "#" +
  [r, g, b]
    .map((x) =>
      Math.max(0, Math.min(255, Math.round(x)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");
/** Mix `a` toward `b` by t (0..1). */
export function mix(a: string, b: string, t: number) {
  const [r1, g1, b1] = hex(a),
    [r2, g2, b2] = hex(b);
  return toHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}
const light = (c: string, t: number) => mix(c, "#ffffff", t);
const dark = (c: string, t: number) => mix(c, "#141026", t);
/** A colour as a number (Phaser tints and glows). */
export const colorNumber = (c: string) => {
  const [r, g, b] = hex(c);
  return (r << 16) | (g << 8) | b;
};

/* --------------------------------------------------------------- anchors */

interface Anchor {
  x: number;
  y: number;
  w: number;
  /** Turned (degrees): a neck that runs forward, not up. */
  r?: number;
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
      head: { x: 50, y: 56, w: 26 },
      neck: { x: 50, y: 80, w: 22 },
      back: { x: 50, y: 50, w: 60 },
      eyes: { x: 50, y: 66, w: 14 },
    },
    front3q: {
      head: { x: 31, y: 57.5, w: 23 },
      neck: { x: 38, y: 79, w: 17, r: -40 },
      back: { x: 55, y: 50, w: 60 },
      eyes: { x: 29.5, y: 67, w: 12 },
    },
    side: {
      head: { x: 16, y: 58.5, w: 20 },
      neck: { x: 30, y: 76, w: 13, r: -78 },
      back: { x: 60, y: 51, w: 60 },
      eyes: { x: 12.6, y: 66.4, w: 10 },
    },
    back3q: {
      // Its head hidden in front of the shell, behind it on the left: only
      // the top of a tall hat shows over it.
      head: { x: 31, y: 58, w: 20 },
      neck: { x: 34, y: 79, w: 14, r: -40 },
      back: { x: 57, y: 50, w: 60 },
      eyes: { x: 30, y: 67, w: 10 },
    },
    back: {
      head: { x: 50, y: 56, w: 26 },
      neck: { x: 50, y: 80, w: 22 },
      back: { x: 50, y: 50, w: 60 },
      eyes: { x: 50, y: 66, w: 14 },
    },
  },
};

/* ------------------------------------------------------------ the bodies */

interface Paint {
  id: (name: string) => string;
  c: PetColors;
  line: string;
  skin: PetSkin;
  /** The pupils' and mouth's deep colour (never pale: see `eyeInk`). */
  ink: string;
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
/** One eye, `rx` wide: dark, its colour gleaming up from below, two sparkles. */
function eye(
  p: Paint,
  x: number,
  y: number,
  rx: number,
  ry: number,
  glint: 1 | -1,
) {
  return (
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${url(p, "eye")}" stroke="${p.ink}" stroke-width=".5"/>` +
    `<ellipse cx="${x}" cy="${y - ry * 0.14}" rx="${rx * 0.56}" ry="${ry * 0.6}" fill="${p.ink}" opacity=".55"/>` +
    `<circle cx="${x + glint * rx * 0.34}" cy="${y - ry * 0.37}" r="${rx * 0.4}" fill="#fff"/>` +
    `<circle cx="${x - glint * rx * 0.3}" cy="${y + ry * 0.4}" r="${rx * 0.18}" fill="#fff" opacity=".85"/>`
  );
}
/** The eyes (their own layer: they blink, pet-rig.ts). */
function eyes(p: Paint, x: number, y: number, gap: number, size = 1) {
  return `<g class="pet-eyes">${eye(p, x - gap, y, 3.9 * size, 4.7 * size, 1)}${eye(p, x + gap, y, 3.9 * size, 4.7 * size, 1)}</g>`;
}
/** One eye, seen from the side: a little narrower, looking ahead (left). */
function sideEye(p: Paint, x: number, y: number, size = 1) {
  return `<g class="pet-eyes">${eye(p, x, y, 3.3 * size, 4.7 * size, -1)}</g>`;
}
function cheeks(p: Paint, x: number, y: number, gap: number, size = 1) {
  const { c } = p;
  return (
    `<ellipse cx="${x - gap - 5.5 * size}" cy="${y + 6 * size}" rx="${3.6 * size}" ry="${2.2 * size}" fill="${c.cheek}" opacity=".7"/>` +
    `<ellipse cx="${x + gap + 5.5 * size}" cy="${y + 6 * size}" rx="${3.6 * size}" ry="${2.2 * size}" fill="${c.cheek}" opacity=".7"/>`
  );
}
const cheek = (p: Paint, x: number, y: number, size = 1) =>
  `<ellipse cx="${x}" cy="${y}" rx="${3.2 * size}" ry="${2.1 * size}" fill="${p.c.cheek}" opacity=".7"/>`;
/** Little toes on a foot (a line or two of its outline colour). */
const toes = (p: Paint, x: number, y: number, w: number) =>
  `<path d="M${x - w * 0.3} ${y - 1.2} v 2.2 M${x + w * 0.3} ${y - 1.2} v 2.2" stroke="${p.line}" stroke-width=".8" stroke-linecap="round" opacity=".45"/>`;
/** A far limb: the same colour in shade. */
const far = (c: string) => dark(c, 0.2);

/**
 * A pet's parts, back to front: each its own layer, so the Plaza can move
 * them like a fighter's (pets/pet-rig.ts). Put together they are the pet.
 * Seen from the side, a far arm or foot comes before the body (behind
 * it) and the near one after.
 */
export type PetLayerName =
  | "accBack"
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
  | "accFront";
type Layers = [PetLayerName, string][];

/** The Sproutling's sprout: two leaves on a stem, its stem at `x`. */
function sprout(p: Paint, x: number, hat: boolean) {
  const { c, line } = p;
  const leaf = (dir: 1 | -1) => {
    const tip = x + dir * 17;
    const y0 = hat ? 27 : 31;
    return (
      `<path d="M${x} ${y0} C ${x + dir * 4} ${y0 - 10} ${tip - dir * 3} ${y0 - 14} ${tip} ${y0 - 12} C ${tip - dir * 2} ${y0 - 2} ${x + dir * 6} ${y0 + 2} ${x} ${y0} Z" fill="${url(p, "leaf")}" stroke="${line}" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<path d="M${x + dir * 2} ${y0 - 1} Q ${x + dir * 9} ${y0 - 8} ${tip - dir * 2} ${y0 - 11}" fill="none" stroke="${light(c.accent, 0.45)}" stroke-width="1.1" stroke-linecap="round"/>`
    );
  };
  return (
    `<g class="pet-sprout">` +
    `<path d="M${x} ${hat ? 30 : 36} L${x} ${hat ? 26 : 30}" stroke="${dark(c.accent, 0.2)}" stroke-width="2.4" stroke-linecap="round"/>` +
    leaf(-1) +
    leaf(1) +
    `</g>`
  );
}

function sproutling(p: Paint, hat: boolean, view: PetView): Layers {
  const { c, line } = p;
  const arm = (x: number, y: number, r: number, fill = c.body2 ?? c.body) =>
    `<ellipse cx="${x}" cy="${y}" rx="4.5" ry="6.5" fill="${fill}" stroke="${line}" stroke-width="1.6" transform="rotate(${r} ${x} ${y})"/>` +
    `<ellipse cx="${x}" cy="${y + 3.6}" rx="2.4" ry="1.6" fill="#fff" opacity=".18" transform="rotate(${r} ${x} ${y})"/>`;
  const foot = (x: number, y = 85, rx = 5.5, fill = dark(c.body, 0.12)) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="3.6" fill="${fill}" stroke="${line}" stroke-width="1.5"/>` +
    toes(p, x, y + 1, rx);
  // Its round body is the same from every side: three-quarters round, the
  // outline stays and what is on it moves round (its face to the left).
  const round = `<path d="M50 35 C 70 35 76 52 74.5 64 C 73 78 62.5 85 50 85 C 37.5 85 27 78 25.5 64 C 24 52 30 35 50 35 Z" fill="${url(p, "body")}" stroke="${line}" stroke-width="2"/>`;
  if (view === "front3q") {
    // Its face turned to its left: the near eye full, the far one narrow
    // by the edge, the smile between them, the near cheek; the near arm on
    // its body, the far arm and foot in shade behind.
    const body =
      round +
      `<ellipse cx="39.5" cy="69.5" rx="12.5" ry="11.5" fill="${c.belly}" opacity=".9"/>` +
      `<ellipse cx="41" cy="44" rx="8" ry="5" fill="#fff" opacity=".35" transform="rotate(-25 41 44)"/>` +
      `<path d="M68.5 49 Q 72.5 60 69.5 73" fill="none" stroke="${dark(c.body, 0.18)}" stroke-width="1.4" opacity=".3" stroke-linecap="round"/>` +
      cheek(p, 48.5, 62.2, 0.95) +
      `<ellipse cx="29.4" cy="62.4" rx="1.3" ry="2" fill="${c.cheek}" opacity=".6"/>` +
      `<path d="M33.2 64.6 Q 36.4 67.6 39.6 64.6" fill="none" stroke="${p.ink}" stroke-width="1.6" stroke-linecap="round"/>`;
    return [
      ["armL", arm(27.5, 66, 28, far(c.body2 ?? c.body))],
      ["footL", foot(40, 84.6, 5.2, far(dark(c.body, 0.12)))],
      ["body", body],
      ["footR", foot(53.5, 85.2, 6)],
      ["armR", arm(70, 67, -20, url(p, "body"))],
      [
        "eyes",
        `<g class="pet-eyes">${eye(p, 43, 56, 3.8, 4.7, -1)}${eye(p, 31.2, 56, 2.1, 4.5, -1)}</g>`,
      ],
      ["top", squeeze(sprout(p, 50.5, hat), 50.5, 0.8)!],
    ] as Layers;
  }
  if (view === "back3q") {
    // Its back, its face turned away to the left: the seed's seam round to
    // the right, the near arm on its body, the far one in shade behind.
    const body =
      round +
      `<ellipse cx="60" cy="67" rx="11" ry="12" fill="${light(c.body, 0.14)}" opacity=".45"/>` +
      `<ellipse cx="41" cy="44" rx="8" ry="5" fill="#fff" opacity=".3" transform="rotate(-25 41 44)"/>` +
      `<path d="M50.5 37.5 Q 83 60 51 83" fill="none" stroke="${dark(c.body, 0.22)}" stroke-width="1.4" opacity=".4" stroke-linecap="round"/>` +
      `<path d="M57 76.5 q 5 2.4 9.5 -0.8" fill="none" stroke="${dark(c.body, 0.22)}" stroke-width="1.2" opacity=".3" stroke-linecap="round"/>` +
      `<ellipse cx="28.6" cy="63" rx="1.1" ry="1.8" fill="${c.cheek}" opacity=".5"/>`;
    return [
      ["armR", arm(72.5, 66, -28, far(c.body2 ?? c.body))],
      ["footR", foot(55, 84.6, 5.2, far(dark(c.body, 0.12)))],
      ["body", body],
      ["footL", foot(41.5, 85.2, 6)],
      ["armL", arm(31, 67, 18, url(p, "body"))],
      ["top", squeeze(sprout(p, 50.5, hat), 50.5, 0.8)!],
    ] as Layers;
  }
  if (view === "side") {
    // Its round body from the side, the face on its left: one eye, one
    // cheek, the smile at its edge; the near arm and foot in front.
    const body =
      `<path d="M52 35 C 70 35 74.5 51 73 63.5 C 71.5 77.5 61.5 85 50.5 85 C 39 85 29.5 78.5 27.5 65 C 26 53 33 35 52 35 Z" fill="${url(p, "body")}" stroke="${line}" stroke-width="2"/>` +
      `<ellipse cx="40.5" cy="69.5" rx="10.5" ry="11" fill="${c.belly}" opacity=".9"/>` +
      `<ellipse cx="42" cy="44" rx="7.5" ry="4.6" fill="#fff" opacity=".35" transform="rotate(-25 42 44)"/>` +
      `<path d="M66 50 Q 70 60 67 72" fill="none" stroke="${dark(c.body, 0.18)}" stroke-width="1.4" opacity=".35" stroke-linecap="round"/>` +
      cheek(p, 33.5, 61.6, 0.95) +
      `<path d="M29.6 64.4 Q 31.8 66.8 34.6 64.9" fill="none" stroke="${p.ink}" stroke-width="1.6" stroke-linecap="round"/>`;
    return [
      ["armR", arm(65, 67, -18, far(c.body2 ?? c.body))],
      ["footR", foot(56.5, 84.4, 5.6, far(dark(c.body, 0.12)))],
      ["body", body],
      ["footL", foot(43, 85.4, 6.4)],
      ["armL", arm(51, 68.5, 12, url(p, "body"))],
      ["eyes", sideEye(p, 36.6, 55.4)],
      ["top", sprout(p, 51.5, hat)],
    ] as Layers;
  }
  if (view === "back") {
    // From behind: no face, the seed's seam down its back.
    const body =
      `<path d="M50 35 C 70 35 76 52 74.5 64 C 73 78 62.5 85 50 85 C 37.5 85 27 78 25.5 64 C 24 52 30 35 50 35 Z" fill="${url(p, "body")}" stroke="${line}" stroke-width="2"/>` +
      `<ellipse cx="50" cy="67" rx="14" ry="12" fill="${light(c.body, 0.14)}" opacity=".45"/>` +
      `<ellipse cx="41" cy="44" rx="8" ry="5" fill="#fff" opacity=".3" transform="rotate(-25 41 44)"/>` +
      `<path d="M50 38.5 Q 47.6 60 50 83" fill="none" stroke="${dark(c.body, 0.22)}" stroke-width="1.4" opacity=".4" stroke-linecap="round"/>` +
      `<path d="M44.5 77 q 5.5 3 11 0" fill="none" stroke="${dark(c.body, 0.22)}" stroke-width="1.2" opacity=".3" stroke-linecap="round"/>`;
    return [
      ["footL", foot(42)],
      ["footR", foot(58)],
      ["armL", arm(25.5, 66, 25)],
      ["armR", arm(74.5, 66, -25)],
      ["body", body],
      ["top", sprout(p, 50, hat)],
    ] as Layers;
  }
  const body =
    `<path d="M50 35 C 70 35 76 52 74.5 64 C 73 78 62.5 85 50 85 C 37.5 85 27 78 25.5 64 C 24 52 30 35 50 35 Z" fill="${url(p, "body")}" stroke="${line}" stroke-width="2"/>` +
    `<ellipse cx="50" cy="69" rx="15" ry="12" fill="${c.belly}" opacity=".9"/>` +
    `<ellipse cx="41" cy="44" rx="8" ry="5" fill="#fff" opacity=".35" transform="rotate(-25 41 44)"/>`;
  const mouth = `<path d="M46.5 64.5 Q 50 67.8 53.5 64.5" fill="none" stroke="${p.ink}" stroke-width="1.6" stroke-linecap="round"/>`;
  return [
    ["footL", foot(42)],
    ["footR", foot(58)],
    ["armL", arm(25.5, 66, 25)],
    ["armR", arm(74.5, 66, -25)],
    ["body", body + cheeks(p, 50, 56, 8.5) + mouth],
    ["eyes", eyes(p, 50, 56, 8.5)],
    ["top", sprout(p, 50, hat)],
  ] as Layers;
}

/** Spikes round a centre (cx, cy), from angle a0 to a1 (radians). */
function spikes(
  p: Paint,
  cx: number,
  cy: number,
  a0: number,
  a1: number,
  n: number,
  r1: number,
  r2: number,
  dip = 1.2,
) {
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / (n - 1);
    const len = r2 - Math.abs(i - (n - 1) / 2) * dip;
    const pt = (aa: number, r: number) =>
      `${(cx + Math.cos(aa) * r).toFixed(1)},${(cy + Math.sin(aa) * r).toFixed(1)}`;
    out.push(
      `<polygon points="${pt(a - 0.17, r1)} ${pt(a, len)} ${pt(a + 0.17, r1)}"/>`,
    );
  }
  return `<g fill="${url(p, "leaf")}" stroke="${p.line}" stroke-width="1.5" stroke-linejoin="round">${out.join("")}</g>`;
}

function quillpup(p: Paint, view: PetView): Layers {
  const { c, line } = p;
  const paw = (x: number, y: number, r: number, fill = url(p, "body")) =>
    `<ellipse cx="${x}" cy="${y}" rx="4" ry="6" fill="${fill}" stroke="${line}" stroke-width="1.5" transform="rotate(${r} ${x} ${y})"/>` +
    `<ellipse cx="${x}" cy="${y + 4}" rx="2.6" ry="1.7" fill="${light(c.belly, 0.2)}" opacity=".85" transform="rotate(${r} ${x} ${y})"/>`;
  const foot = (x: number, y = 89, rx = 6, fill = light(c.body, 0.1)) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="3.8" fill="${fill}" stroke="${line}" stroke-width="1.5"/>` +
    toes(p, x, y + 1, rx);
  const tailPath = `M63 80 C 74 80 78 72 76 62 L 79 60 L 76 58 L 78 54 L 73 55 C 74 66 70 73 62 75 Z`;
  if (view === "front3q") {
    // Its face turned to its left: the snout and near eye left of middle,
    // the far eye narrow by the edge; its quills fanning back to the right.
    const head =
      `<ellipse cx="50" cy="52" rx="21.5" ry="19.5" fill="${url(p, "body")}" stroke="${line}" stroke-width="2"/>` +
      `<ellipse cx="42" cy="41" rx="7" ry="4" fill="#fff" opacity=".3" transform="rotate(-20 42 41)"/>` +
      `<ellipse cx="39" cy="60" rx="8.6" ry="7.4" fill="${c.belly}"/>` +
      `<ellipse cx="37" cy="56.5" rx="3.1" ry="2.5" fill="#2a1d18"/>` +
      `<circle cx="37.8" cy="55.8" r=".85" fill="#fff" opacity=".8"/>` +
      `<path d="M37 59 L37 61.3 M33.8 60.8 Q 37.2 64.2 40.8 60.8" fill="none" stroke="#2a1d18" stroke-width="1.5" stroke-linecap="round"/>` +
      cheek(p, 50, 55.5, 0.92);
    const ear = (near: boolean) =>
      near
        ? `<path d="M57 35.5 L 68.5 24.5 L 70 42 Z" fill="${c.body}" stroke="${line}" stroke-width="1.8" stroke-linejoin="round"/>` +
          `<path d="M59.8 36 L 67 29.5 L 67.8 39.5 Z" fill="${c.cheek}" opacity=".75"/>`
        : `<path d="M41 35 L 34.5 24 L 31 39 Z" fill="${far(c.body)}" stroke="${line}" stroke-width="1.8" stroke-linejoin="round"/>`;
    const body =
      `<ellipse cx="50.5" cy="77" rx="17" ry="13" fill="${url(p, "body")}" stroke="${line}" stroke-width="2"/>` +
      `<ellipse cx="44" cy="80" rx="8.4" ry="7.8" fill="${c.belly}"/>`;
    return [
      [
        "quills",
        spikes(
          p,
          52.5,
          52.5,
          (223 * Math.PI) / 180,
          (372 * Math.PI) / 180,
          10,
          19.5,
          32,
          0.9,
        ),
      ],
      [
        "tail",
        `<path d="${tailPath}" transform="translate(2 0)" fill="${url(p, "leaf")}" stroke="${line}" stroke-width="1.5" stroke-linejoin="round"/>`,
      ],
      ["armL", paw(35, 78, 22, far(c.body))],
      ["footL", foot(41.5, 88.6, 5.6, far(light(c.body, 0.1)))],
      ["body", body],
      ["footR", foot(56, 89.2, 6.4)],
      ["armR", paw(52, 78.5, -12)],
      ["earL", ear(false)],
      ["earR", ear(true)],
      ["head", head],
      [
        "eyes",
        `<g class="pet-eyes">${eye(p, 44.5, 49, 3.6, 4.3, -1)}${eye(p, 33, 49, 1.9, 4.1, -1)}</g>`,
      ],
    ] as Layers;
  }
  if (view === "back3q") {
    // Its back, its face turned away to the left: the crown of quills and
    // its tail round to the right, one ear at the left edge.
    const head =
      `<ellipse cx="50" cy="52" rx="21.5" ry="19.5" fill="${url(p, "body")}" stroke="${line}" stroke-width="2"/>` +
      `<ellipse cx="47" cy="66" rx="9" ry="4" fill="${light(c.body, 0.15)}" opacity=".5"/>` +
      `<ellipse cx="30.4" cy="58" rx="1.2" ry="2" fill="${c.cheek}" opacity=".55"/>`;
    const cap =
      spikes(p, 53, 52, Math.PI * 0.98, Math.PI * 2.1, 12, 16, 30, 0.85) +
      `<ellipse cx="56" cy="48" rx="16" ry="15" fill="${url(p, "leaf")}" stroke="${line}" stroke-width="1.6"/>` +
      `<g stroke="${dark(c.accent, 0.3)}" stroke-width="1.1" stroke-linecap="round" opacity=".55">` +
      [
        [48.5, 41, -0.6],
        [56, 38, 0],
        [63.5, 41, 0.7],
        [45, 50, -1],
        [52, 49, -0.3],
        [60, 49, 0.4],
        [66, 50, 1.1],
        [56, 56, 0],
      ]
        .map(
          ([x, y, a]) =>
            `<path d="M${x} ${y + 3} l ${(Math.sin(a) * 4).toFixed(1)} ${(-Math.cos(a) * 4).toFixed(1)}"/>`,
        )
        .join("") +
      `</g>` +
      `<ellipse cx="51" cy="40" rx="5.5" ry="3" fill="#fff" opacity=".22" transform="rotate(-20 51 40)"/>`;
    const body =
      `<ellipse cx="50.5" cy="77" rx="17" ry="13" fill="${url(p, "body")}" stroke="${line}" stroke-width="2"/>` +
      `<ellipse cx="45" cy="72" rx="5" ry="3" fill="#fff" opacity=".22"/>`;
    const tail = `<path d="M45 87 C 41.5 80.5 43.5 73 47.5 68.5 L 46.6 64.6 L 50.4 66.8 L 53.6 64.2 L 53.2 68.6 C 56.8 73 58.6 80.5 55 87 Z" transform="translate(8 0)" fill="${url(p, "leaf")}" stroke="${line}" stroke-width="1.5" stroke-linejoin="round"/>`;
    return [
      ["armR", paw(64.5, 77, -22, far(c.body))],
      ["footR", foot(55.5, 88.6, 5.6, far(light(c.body, 0.1)))],
      ["body", body],
      ["footL", foot(42.5)],
      ["armL", paw(35.5, 77.5, 20)],
      [
        "earR",
        `<path d="M47 36 L 53 23.5 L 61 34 Z" fill="${far(c.body)}" stroke="${line}" stroke-width="1.8" stroke-linejoin="round"/>`,
      ],
      [
        "earL",
        `<path d="M41 36 L 29 25 L 29.5 43 Z" fill="${dark(c.body, 0.06)}" stroke="${line}" stroke-width="1.8" stroke-linejoin="round"/>`,
      ],
      ["head", head],
      ["quills", cap],
      ["tail", tail],
    ] as Layers;
  }
  if (view === "side") {
    // In profile: a snout to the left, one eye, both ears up (the far one
    // in shade), its quills fanning back over head and back.
    const head =
      `<path d="M52 33 C 63.5 33 70.5 41.5 70.5 51.5 C 70.5 62.5 62.5 70 51.5 70 C 45 70 40.5 68 36.5 64.8 C 31.5 64 26.5 62 25.6 58 C 24.8 54.4 27.5 51.6 32.2 50.6 C 33.6 40.5 41 33 52 33 Z" fill="${url(p, "body")}" stroke="${line}" stroke-width="2"/>` +
      `<ellipse cx="50" cy="39.5" rx="7" ry="3.8" fill="#fff" opacity=".3" transform="rotate(-12 50 39.5)"/>` +
      `<ellipse cx="34.8" cy="59.6" rx="8.4" ry="4.6" fill="${c.belly}"/>` +
      `<ellipse cx="26.8" cy="56.6" rx="2.7" ry="2.2" fill="#2a1d18"/>` +
      `<circle cx="26.3" cy="55.8" r=".8" fill="#fff" opacity=".8"/>` +
      `<path d="M27.6 60.4 Q 30.6 63.2 34.6 61.4" fill="none" stroke="#2a1d18" stroke-width="1.5" stroke-linecap="round"/>` +
      cheek(p, 42.5, 58.6, 0.92);
    const ear = (near: boolean) =>
      near
        ? `<path d="M45 38 L 49 22.5 L 58 36 Z" fill="${c.body}" stroke="${line}" stroke-width="1.8" stroke-linejoin="round"/>` +
          `<path d="M47.8 35.4 L 49.6 27 L 54.8 35 Z" fill="${c.cheek}" opacity=".75"/>`
        : `<path d="M55 36 L 63 24 L 66.5 39 Z" fill="${far(c.body)}" stroke="${line}" stroke-width="1.8" stroke-linejoin="round"/>`;
    const body =
      `<ellipse cx="53" cy="77" rx="16.5" ry="12.8" fill="${url(p, "body")}" stroke="${line}" stroke-width="2"/>` +
      `<ellipse cx="45.5" cy="80" rx="8" ry="7.6" fill="${c.belly}"/>`;
    return [
      [
        "quills",
        spikes(
          p,
          55,
          53,
          (-108 * Math.PI) / 180,
          (38 * Math.PI) / 180,
          10,
          18.5,
          31.5,
          0.9,
        ),
      ],
      [
        "tail",
        `<path d="${tailPath}" transform="translate(4 0)" fill="${url(p, "leaf")}" stroke="${line}" stroke-width="1.5" stroke-linejoin="round"/>`,
      ],
      ["armR", paw(59, 77.5, -10, far(c.body))],
      ["footR", foot(58, 88.4, 6, far(light(c.body, 0.1)))],
      ["body", body],
      ["footL", foot(44.5, 89, 6.8)],
      ["armL", paw(45, 78.5, 14)],
      ["earR", ear(false)],
      ["earL", ear(true)],
      ["head", head],
      ["eyes", sideEye(p, 38.6, 48.4, 0.92)],
    ] as Layers;
  }
  if (view === "back") {
    // From behind: the back of its head under a crown of quills, its tail
    // curling up its back.
    const head =
      `<ellipse cx="50" cy="52" rx="22" ry="19.5" fill="${url(p, "body")}" stroke="${line}" stroke-width="2"/>` +
      `<ellipse cx="50" cy="66" rx="10" ry="4" fill="${light(c.body, 0.15)}" opacity=".5"/>`;
    const cap =
      spikes(p, 50, 52, Math.PI * 0.93, Math.PI * 2.07, 13, 16, 30, 0.85) +
      `<ellipse cx="50" cy="48" rx="18.5" ry="15" fill="${url(p, "leaf")}" stroke="${line}" stroke-width="1.6"/>` +
      `<g stroke="${dark(c.accent, 0.3)}" stroke-width="1.1" stroke-linecap="round" opacity=".55">` +
      [
        [41, 41, -0.7],
        [50, 38, 0],
        [59, 41, 0.7],
        [37, 50, -1.1],
        [45, 49, -0.4],
        [55, 49, 0.4],
        [63, 50, 1.1],
        [50, 56, 0],
      ]
        .map(
          ([x, y, a]) =>
            `<path d="M${x} ${y + 3} l ${(Math.sin(a) * 4).toFixed(1)} ${(-Math.cos(a) * 4).toFixed(1)}"/>`,
        )
        .join("") +
      `</g>` +
      `<ellipse cx="44" cy="40" rx="6" ry="3" fill="#fff" opacity=".22" transform="rotate(-20 44 40)"/>`;
    const ear = (dir: 1 | -1) =>
      `<path d="M${50 + dir * 9} 36 L ${50 + dir * 21} 25 L ${50 + dir * 21} 43 Z" fill="${dark(c.body, 0.06)}" stroke="${line}" stroke-width="1.8" stroke-linejoin="round"/>`;
    const body =
      `<ellipse cx="50" cy="77" rx="17" ry="13" fill="${url(p, "body")}" stroke="${line}" stroke-width="2"/>` +
      `<ellipse cx="44" cy="72" rx="5" ry="3" fill="#fff" opacity=".22"/>`;
    const tail = `<path d="M45 87 C 41.5 80.5 43.5 73 47.5 68.5 L 46.6 64.6 L 50.4 66.8 L 53.6 64.2 L 53.2 68.6 C 56.8 73 58.6 80.5 55 87 Z" fill="${url(p, "leaf")}" stroke="${line}" stroke-width="1.5" stroke-linejoin="round"/>`;
    return [
      ["armL", paw(34.5, 77, 25)],
      ["armR", paw(65.5, 77, -25)],
      ["footL", foot(42)],
      ["footR", foot(58)],
      ["body", body],
      ["earL", ear(-1)],
      ["earR", ear(1)],
      ["head", head],
      ["quills", cap],
      ["tail", tail],
    ] as Layers;
  }
  const tail = `<path d="${tailPath}" fill="${url(p, "leaf")}" stroke="${line}" stroke-width="1.5" stroke-linejoin="round"/>`;
  const body =
    `<ellipse cx="50" cy="77" rx="17" ry="13" fill="${url(p, "body")}" stroke="${line}" stroke-width="2"/>` +
    `<ellipse cx="50" cy="80" rx="9" ry="8" fill="${c.belly}"/>`;
  const ear = (dir: 1 | -1) =>
    `<path d="M${50 + dir * 9} 36 L ${50 + dir * 21} 25 L ${50 + dir * 21} 43 Z" fill="${c.body}" stroke="${line}" stroke-width="1.8" stroke-linejoin="round"/>` +
    `<path d="M${50 + dir * 12} 36 L ${50 + dir * 19} 29 L ${50 + dir * 19} 40 Z" fill="${c.cheek}" opacity=".75"/>`;
  const head =
    `<ellipse cx="50" cy="52" rx="22" ry="19.5" fill="${url(p, "body")}" stroke="${line}" stroke-width="2"/>` +
    `<ellipse cx="42" cy="41" rx="7" ry="4" fill="#fff" opacity=".3" transform="rotate(-20 42 41)"/>` +
    `<ellipse cx="50" cy="60" rx="10.5" ry="7.5" fill="${c.belly}"/>` +
    `<ellipse cx="50" cy="56.5" rx="3.4" ry="2.5" fill="#2a1d18"/>` +
    `<circle cx="51" cy="55.8" r=".9" fill="#fff" opacity=".8"/>` +
    `<path d="M50 59 L50 61.5 M46.5 61 Q 50 64.5 53.5 61" fill="none" stroke="#2a1d18" stroke-width="1.5" stroke-linecap="round"/>` +
    cheeks(p, 50, 49, 9, 0.92);
  return [
    ["quills", spikes(p, 50, 52, Math.PI * 1.08, Math.PI * 1.92, 9, 20, 33)],
    ["tail", tail],
    ["body", body],
    ["footL", foot(42)],
    ["footR", foot(58)],
    ["armL", paw(39.5, 78.5, 18)],
    ["armR", paw(60.5, 78.5, -18)],
    ["earL", ear(-1)],
    ["earR", ear(1)],
    ["head", head],
    ["eyes", eyes(p, 50, 49, 9, 0.92)],
  ] as Layers;
}

/** A shell plate: a soft hexagon. */
function plate(p: Paint, x: number, y: number, r: number) {
  const pts = Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i + Math.PI / 6;
    return `${(x + Math.cos(a) * r).toFixed(1)},${(y + Math.sin(a) * r * 0.82).toFixed(1)}`;
  }).join(" ");
  return `<polygon points="${pts}" fill="${light(p.c.accent, 0.22)}" stroke="${dark(p.c.accent, 0.35)}" stroke-width="1.2" opacity=".95"/>`;
}

function shellkin(p: Paint, view: PetView): Layers {
  const { c, line } = p;
  const leg = (x: number, y: number, rx: number, ry: number, fill = c.body) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${line}" stroke-width="1.6"/>` +
    `<path d="M${x - rx * 0.45} ${y + ry * 0.35} l .4 1.4 M${x} ${y + ry * 0.45} l 0 1.5 M${x + rx * 0.45} ${y + ry * 0.35} l -.4 1.4" stroke="${line}" stroke-width=".8" stroke-linecap="round" opacity=".45"/>`;
  if (view === "side") {
    // A long dome on four legs (the far two in shade), the head out in
    // front on its neck, a little pointed tail behind.
    const shell =
      `<path d="M27 80 C 26.5 53 43 42 60 42 C 77 42 91 55 90 80 Z" fill="${url(p, "leaf")}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>` +
      `<g class="pet-plates">${plate(p, 59, 52.5, 8.5)}${plate(p, 44, 61.5, 7.2)}${plate(p, 74, 60.5, 7.5)}${plate(p, 34, 72, 4.6)}${plate(p, 84.5, 71, 4.8)}${plate(p, 59, 70.5, 5.6)}</g>` +
      `<ellipse cx="47" cy="48" rx="9" ry="4" fill="#fff" opacity=".28" transform="rotate(-18 47 48)"/>` +
      `<path d="M26 80 Q 58.5 87 91 80 Q 58.5 83 26 80 Z" fill="${c.belly}" stroke="${line}" stroke-width="1.6"/>`;
    const head =
      `<path d="M21 70.5 C 25 69 30 70 33 73 L 33 81 C 29 82.5 24.5 82 21.5 80 Z" fill="${c.body}" stroke="${line}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M23 79.5 C 26 80.8 29.5 80.8 32 79.8" fill="none" stroke="${dark(c.body, 0.2)}" stroke-width="1" opacity=".5"/>` +
      `<ellipse cx="16" cy="69" rx="11" ry="10.5" fill="${url(p, "body")}" stroke="${line}" stroke-width="2"/>` +
      `<ellipse cx="13" cy="63" rx="4.5" ry="2.6" fill="#fff" opacity=".3" transform="rotate(-20 13 63)"/>` +
      `<path d="M6.8 72.4 Q 9.2 74.8 12.4 73.4" fill="none" stroke="${p.ink}" stroke-width="1.5" stroke-linecap="round"/>` +
      cheek(p, 17, 73.6, 0.8);
    return [
      [
        "tail",
        `<path d="M88 76.5 C 92 77 95.5 79.2 97 82 C 93.5 82.6 90.5 82.2 88 81 Z" fill="${c.body}" stroke="${line}" stroke-width="1.5" stroke-linejoin="round"/>`,
      ],
      ["footR", leg(44, 84.6, 6, 4.4, far(c.body))],
      ["legBR", leg(86, 84.4, 5.6, 4.4, far(c.body))],
      ["body", shell],
      ["head", head],
      ["eyes", sideEye(p, 12.6, 66.4, 0.82)],
      ["legBL", leg(78, 87, 7, 5.2)],
      ["footL", leg(36, 87.2, 6.8, 5)],
    ] as Layers;
  }
  if (view === "front3q" || view === "back3q") {
    // Three-quarters round: the shell a little longer, its head out at
    // the front left (from behind, hidden there), the near legs in front.
    const behind = view === "back3q";
    const shell =
      `<path d="M19 77 C 17.5 48 36 39.5 53.5 39.5 C 71 39.5 89 48.5 87.5 77 Z" fill="${url(p, "leaf")}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>` +
      `<g class="pet-plates">${plate(p, 55, 51, 8.5)}${plate(p, 39, 61, 7.4)}${plate(p, 70, 60.5, 7.5)}${plate(p, 28.5, 72, 4.8)}${plate(p, 80.5, 71.5, 5)}${plate(p, behind ? 58 : 55, 69.5, behind ? 6 : 5)}</g>` +
      `<ellipse cx="${behind ? 47 : 42}" cy="46" rx="9" ry="4" fill="#fff" opacity=".28" transform="rotate(-18 ${behind ? 47 : 42} 46)"/>` +
      `<path d="M18 77 Q 53 85.5 88.5 77 Q 53 80.5 18 77 Z" fill="${c.belly}" stroke="${line}" stroke-width="1.6"/>`;
    if (behind)
      return [
        ["footL", leg(51.5, 82.5, 5.8, 4.2, far(c.body))],
        ["footR", leg(37, 84.5, 6.4, 4.6, far(c.body))],
        ["legBL", leg(80.5, 84.5, 6.8, 5)],
        ["body", shell],
        ["legBR", leg(60, 87.6, 7.8, 5.6)],
        [
          "tail",
          `<path d="M71 79.5 C 72.5 84 76 87.4 78 88.2 C 78.6 86.4 78.4 82.8 77 79 Z" fill="${c.body}" stroke="${line}" stroke-width="1.5" stroke-linejoin="round"/>`,
        ],
      ] as Layers;
    const head =
      `<ellipse cx="31" cy="69.5" rx="12.5" ry="12.5" fill="${url(p, "body")}" stroke="${line}" stroke-width="2"/>` +
      `<ellipse cx="27" cy="63" rx="4.6" ry="2.7" fill="#fff" opacity=".3" transform="rotate(-20 27 63)"/>` +
      `<path d="M24.6 74.6 Q 27.6 77.2 30.8 74.6" fill="none" stroke="${p.ink}" stroke-width="1.5" stroke-linecap="round"/>` +
      cheek(p, 38, 72.6, 0.82);
    return [
      ["legBL", leg(58, 81.5, 6.2, 4.4, far(c.body))],
      ["legBR", leg(80.5, 84.5, 7, 5.2)],
      ["footL", leg(40, 85.5, 6.4, 4.6)],
      ["body", shell],
      ["head", head],
      [
        "eyes",
        `<g class="pet-eyes">${eye(p, 33.6, 67, 3, 3.85, -1)}${eye(p, 24.8, 67, 1.6, 3.6, -1)}</g>`,
      ],
      ["footR", leg(52, 88, 7, 5)],
    ] as Layers;
  }
  const shell =
    `<path d="M16 76 C 14 46 34 38 50 38 C 66 38 86 46 84 76 Z" fill="${url(p, "leaf")}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>` +
    `<g class="pet-plates">${plate(p, 50, 50, 8.5)}${plate(p, 34, 60, 7.5)}${plate(p, 66, 60, 7.5)}${plate(p, 26, 71, 5)}${plate(p, 74, 71, 5)}${view === "back" ? plate(p, 50, 68, 6) : ""}</g>` +
    `<ellipse cx="38" cy="45" rx="9" ry="4" fill="#fff" opacity=".28" transform="rotate(-18 38 45)"/>` +
    `<path d="M15 76 Q 50 86 85 76 Q 50 80 15 76 Z" fill="${c.belly}" stroke="${line}" stroke-width="1.6"/>`;
  if (view === "back") {
    // From behind: the whole shell, its back legs and tail toward us, the
    // front feet peeking out at its sides; the head hidden in front.
    return [
      ["footL", leg(21, 80.5, 6, 4.4, far(c.body))],
      ["footR", leg(79, 80.5, 6, 4.4, far(c.body))],
      ["body", shell],
      ["legBL", leg(33, 85.5, 7.5, 5.5)],
      ["legBR", leg(67, 85.5, 7.5, 5.5)],
      [
        "tail",
        `<path d="M46.5 80.5 C 47 85 49 88.6 50 89.6 C 51 88.6 53 85 53.5 80.5 Z" fill="${c.body}" stroke="${line}" stroke-width="1.5" stroke-linejoin="round"/>`,
      ],
    ] as Layers;
  }
  const head =
    `<ellipse cx="50" cy="69" rx="14" ry="13" fill="${url(p, "body")}" stroke="${line}" stroke-width="2"/>` +
    `<ellipse cx="45" cy="62" rx="5" ry="3" fill="#fff" opacity=".3" transform="rotate(-20 45 62)"/>` +
    `<path d="M46.5 74 Q 50 76.8 53.5 74" fill="none" stroke="${p.ink}" stroke-width="1.5" stroke-linecap="round"/>` +
    cheeks(p, 50, 67, 5.6, 0.82);
  return [
    ["legBL", leg(27, 83, 7.5, 5.5)],
    ["legBR", leg(73, 83, 7.5, 5.5)],
    ["footL", leg(39, 88, 6.5, 4.5)],
    ["footR", leg(61, 88, 6.5, 4.5)],
    ["body", shell],
    ["head", head],
    ["eyes", eyes(p, 50, 67, 5.6, 0.82)],
  ] as Layers;
}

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
  "dew-pendant": (p, { neck: n }) => ({
    front:
      `<path d="M${n.x - n.w * 0.38} ${n.y - 4} Q ${n.x} ${n.y + 4} ${n.x + n.w * 0.38} ${n.y - 4}" fill="none" stroke="${dark(p.c.accent, 0.2)}" stroke-width="1.2"/>` +
      `<path d="M${n.x} ${n.y + 1} C ${n.x + 4.5} ${n.y + 7} ${n.x + 4.5} ${n.y + 11} ${n.x} ${n.y + 11} C ${n.x - 4.5} ${n.y + 11} ${n.x - 4.5} ${n.y + 7} ${n.x} ${n.y + 1} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.2"/>` +
      `<ellipse cx="${n.x - 1.3}" cy="${n.y + 7.5}" rx="1.1" ry="1.8" fill="#fff" opacity=".9"/>`,
  }),
  "bee-wings": (p, { back: b }) => ({
    back: [-1, 1]
      .map(
        (d) =>
          `<ellipse cx="${b.x + d * 26}" cy="${b.y - 10}" rx="13" ry="8.5" fill="${p.c.trim}" opacity=".75" stroke="${p.line}" stroke-width="1.3" transform="rotate(${d * -28} ${b.x + d * 26} ${b.y - 10})"/>` +
          `<ellipse cx="${b.x + d * 24}" cy="${b.y + 2}" rx="8" ry="5.5" fill="${p.c.trim}" opacity=".6" stroke="${p.line}" stroke-width="1.2" transform="rotate(${d * 20} ${b.x + d * 24} ${b.y + 2})"/>`,
      )
      .join(""),
    front: `<path d="M38 74 Q 50 77 62 74 M34 66 Q 50 70 66 66" fill="none" stroke="${p.c.accent}" stroke-width="3" stroke-linecap="round" opacity=".85"/>`,
  }),
  "lotus-crown": (p, { head: h }) => {
    const petals = [-2, -1, 0, 1, 2]
      .map((i) => {
        const a = i * 22;
        return `<path d="M${h.x} ${h.y + 4} C ${h.x - 6} ${h.y - 4} ${h.x - 3} ${h.y - 12} ${h.x} ${h.y - 15} C ${h.x + 3} ${h.y - 12} ${h.x + 6} ${h.y - 4} ${h.x} ${h.y + 4} Z" fill="${i % 2 ? light(p.c.trim, 0.35) : p.c.trim}" stroke="${p.line}" stroke-width="1.2" transform="rotate(${a} ${h.x} ${h.y + 4})"/>`;
      })
      .join("");
    return {
      front:
        petals +
        `<circle cx="${h.x}" cy="${h.y + 1}" r="3.4" fill="#ffd84d" stroke="${p.line}" stroke-width="1"/>`,
    };
  },
  "vine-cape": (p, { back: b }) => ({
    back:
      `<path d="M${b.x - 18} ${b.y - 18} C ${b.x - 30} ${b.y} ${b.x - 32} ${b.y + 22} ${b.x - 24} ${b.y + 30} L ${b.x + 24} ${b.y + 30} C ${b.x + 32} ${b.y + 22} ${b.x + 30} ${b.y} ${b.x + 18} ${b.y - 18} Z" fill="${dark(p.c.accent, 0.1)}" stroke="${p.line}" stroke-width="1.6"/>` +
      [-22, -12, 12, 22]
        .map(
          (dx, i) =>
            `<ellipse cx="${b.x + dx}" cy="${b.y + 24 - (i % 2) * 6}" rx="5" ry="2.6" fill="${p.c.body2 ?? p.c.accent}" transform="rotate(${dx > 0 ? -35 : 35} ${b.x + dx} ${b.y + 24 - (i % 2) * 6})"/>`,
        )
        .join(""),
    front: [-1, 1]
      .map(
        (d) =>
          `<path d="M${b.x + d * 14} ${b.y + 10} q ${d * 3} -3 ${d * 7} 0" stroke="${p.c.trim}" stroke-width="2" fill="none"/>` +
          `<circle cx="${b.x + d * 21}" cy="${b.y + 10}" r="2.2" fill="${p.c.trim}" stroke="${p.line}" stroke-width=".8"/>`,
      )
      .join(""),
  }),
  "starlit-halo": (p, { head: h }) => ({
    back: `<ellipse cx="${h.x}" cy="${h.y - 16}" rx="${h.w * 0.42}" ry="5" fill="none" stroke="${light(p.c.trim, 0.3)}" stroke-width="5" opacity=".45"/>`,
    front:
      `<ellipse cx="${h.x}" cy="${h.y - 16}" rx="${h.w * 0.42}" ry="5" fill="none" stroke="${p.c.trim}" stroke-width="2.4"/>` +
      star(
        h.x - h.w * 0.42,
        h.y - 16,
        4,
        p.c.trim,
        ` stroke="${p.line}" stroke-width=".7"`,
      ) +
      star(
        h.x + h.w * 0.42,
        h.y - 16,
        4,
        p.c.trim,
        ` stroke="${p.line}" stroke-width=".7"`,
      ) +
      star(h.x, h.y - 22, 3, "#fff"),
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
    const lens = (dx: number) =>
      `<circle cx="${h.x + dx}" cy="${h.y + 8}" r="6.2" fill="${dark(p.c.trim, 0.2)}" stroke="${p.line}" stroke-width="1.5"/>` +
      `<circle cx="${h.x + dx}" cy="${h.y + 8}" r="4.4" fill="${url(p, "glass")}"/>` +
      `<path d="M${h.x + dx - 2.5} ${h.y + 6} q 1.5 -1.5 3.5 -1.2" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
    return {
      front:
        `<path d="M${h.x - 21} ${h.y + 12} Q ${h.x} ${h.y + 3} ${h.x + 21} ${h.y + 12}" stroke="${dark(p.c.trim, 0.3)}" stroke-width="3.2" fill="none"/>` +
        lens(-7) +
        lens(7),
    };
  },
  "knight-helm": (p, { head: h }) => ({
    front:
      `<path d="M${h.x - 20} ${h.y + 13} C ${h.x - 21} ${h.y - 7} ${h.x + 21} ${h.y - 7} ${h.x + 20} ${h.y + 13} Q ${h.x} ${h.y + 8} ${h.x - 20} ${h.y + 13} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.7"/>` +
      `<path d="M${h.x} ${h.y - 4} L ${h.x} ${h.y + 10}" stroke="${dark(p.c.trim, 0.3)}" stroke-width="2"/>` +
      `<path d="M${h.x - 20} ${h.y + 12} Q ${h.x} ${h.y + 7} ${h.x + 20} ${h.y + 12}" stroke="${dark(p.c.trim, 0.35)}" stroke-width="2.4" fill="none"/>` +
      `<path d="M${h.x} ${h.y - 3} C ${h.x - 3} ${h.y - 14} ${h.x + 8} ${h.y - 18} ${h.x + 14} ${h.y - 14} C ${h.x + 8} ${h.y - 13} ${h.x + 4} ${h.y - 8} ${h.x + 2} ${h.y - 2} Z" fill="${p.c.accent === p.c.trim ? "#e63946" : light(p.c.accent, 0.15)}" stroke="${p.line}" stroke-width="1.2"/>`,
  }),
  "bow-tie": (p, { neck: n }) => ({
    front:
      `<path d="M${n.x} ${n.y + 2} L ${n.x - 9} ${n.y - 3} L ${n.x - 9} ${n.y + 7} Z M${n.x} ${n.y + 2} L ${n.x + 9} ${n.y - 3} L ${n.x + 9} ${n.y + 7} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<circle cx="${n.x}" cy="${n.y + 2}" r="2.6" fill="${dark(p.c.trim, 0.2)}" stroke="${p.line}" stroke-width="1"/>`,
  }),
  headphones: (p, { head: h }) => ({
    front:
      `<path d="M${h.x - 20} ${h.y + 16} C ${h.x - 22} ${h.y - 6} ${h.x + 22} ${h.y - 6} ${h.x + 20} ${h.y + 16}" fill="none" stroke="${dark(p.c.trim, 0.55)}" stroke-width="3.4" stroke-linecap="round"/>` +
      [-1, 1]
        .map(
          (d) =>
            `<rect x="${h.x + d * 21 - 4.5}" y="${h.y + 12}" width="9" height="12" rx="4" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.4"/>` +
            `<rect x="${h.x + d * 21 - 2}" y="${h.y + 15}" width="4" height="6" rx="2" fill="#fff" opacity=".55"/>`,
        )
        .join(""),
  }),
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
    const flames = [-28, -18, -8, 0, 8, 18, 28]
      .map((dx, i) => {
        const tall = 14 + (3 - Math.abs(i - 3)) * 4;
        const x = h.x + dx,
          y = h.y + 12 + Math.abs(dx) * 0.35;
        return `<path d="M${x - 7} ${y} C ${x - 8} ${y - tall * 0.5} ${x - 1} ${y - tall * 0.7} ${x} ${y - tall} C ${x + 2} ${y - tall * 0.6} ${x + 8} ${y - tall * 0.45} ${x + 7} ${y} Z" fill="${url(p, "flame")}" stroke="${dark(p.c.accent, 0.1)}" stroke-width="1.2"/>`;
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
  "comet-crown": (p, { head: h }) => ({
    back: [0, 1, 2]
      .map(
        (i) =>
          `<path d="M${h.x + 8} ${h.y - 4 + i * 3} q 14 ${-6 + i * 3} 26 ${-4 + i * 4}" stroke="${light(p.c.accent, 0.2)}" stroke-width="${2.6 - i * 0.6}" fill="none" stroke-linecap="round" opacity="${0.8 - i * 0.2}"/>`,
      )
      .join(""),
    front:
      `<path d="M${h.x - 13} ${h.y + 7} L ${h.x - 15} ${h.y - 6} L ${h.x - 7} ${h.y + 1} L ${h.x} ${h.y - 9} L ${h.x + 7} ${h.y + 1} L ${h.x + 15} ${h.y - 6} L ${h.x + 13} ${h.y + 7} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.5" stroke-linejoin="round"/>` +
      star(
        h.x,
        h.y - 13,
        5,
        "#fff",
        ` stroke="${p.c.accent}" stroke-width="1"`,
      ) +
      `<circle cx="${h.x - 7}" cy="${h.y + 4}" r="1.6" fill="${p.c.accent}"/><circle cx="${h.x + 7}" cy="${h.y + 4}" r="1.6" fill="${p.c.accent}"/>`,
  }),

  /* ---- Shellkin ---- */
  "sailor-cap": (p, { head: h }) => ({
    front:
      `<ellipse cx="${h.x}" cy="${h.y + 1}" rx="13" ry="6" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.5"/>` +
      `<path d="M${h.x - 10} ${h.y + 3} Q ${h.x} ${h.y + 8} ${h.x + 10} ${h.y + 3} L ${h.x + 10} ${h.y + 6} Q ${h.x} ${h.y + 11} ${h.x - 10} ${h.y + 6} Z" fill="${p.c.accent}" stroke="${p.line}" stroke-width="1.2"/>` +
      `<path d="M${h.x + 9} ${h.y + 6} l 4 7 l 2 -1 l -3 -7 Z" fill="${p.c.accent}"/>` +
      `<circle cx="${h.x}" cy="${h.y - 4}" r="1.8" fill="${p.c.accent}"/>`,
  }),
  "top-hat": (p, { head: h }) => ({
    front: `<g transform="rotate(-8 ${h.x} ${h.y + 4})">
      <ellipse cx="${h.x}" cy="${h.y + 4}" rx="13" ry="3.6" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.4"/>
      <rect x="${h.x - 8}" y="${h.y - 13}" width="16" height="17" rx="1.5" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.4"/>
      <rect x="${h.x - 8}" y="${h.y - 1}" width="16" height="3.6" fill="${p.c.accent}"/>
      <rect x="${h.x - 5.5}" y="${h.y - 11}" width="2.4" height="9" rx="1" fill="#fff" opacity=".25"/></g>`,
  }),
  "scuba-mask": (p, { eyes: e }) => ({
    front:
      `<rect x="${e.x - 11}" y="${e.y - 6}" width="22" height="12" rx="5" fill="${url(p, "glass")}" stroke="${dark(p.c.trim, 0.2)}" stroke-width="2.6"/>` +
      `<path d="M${e.x - 7} ${e.y - 3} q 2 -2 5 -1.5" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round"/>` +
      `<path d="M${e.x + 12} ${e.y + 2} L ${e.x + 16} ${e.y + 2} L ${e.x + 16} ${e.y - 14} q 0 -3 3 -3" fill="none" stroke="${p.c.accent}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  }),
  "captain-scarf": (p, { neck: n }) => ({
    front:
      `<path d="M${n.x - n.w / 2 - 2} ${n.y - 4} Q ${n.x} ${n.y + 1} ${n.x + n.w / 2 + 2} ${n.y - 4} L ${n.x + 3} ${n.y + 9} L ${n.x} ${n.y + 6} L ${n.x - 3} ${n.y + 9} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.3" stroke-linejoin="round"/>` +
      `<circle cx="${n.x}" cy="${n.y}" r="2.2" fill="#ffd166" stroke="${p.line}" stroke-width=".8"/>`,
  }),
  "pearl-necklace": (p, { neck: n }) => ({
    front: Array.from({ length: 9 }, (_, i) => {
      const t = i / 8,
        x = n.x - n.w * 0.55 + t * n.w * 1.1,
        y = n.y - 4 + Math.sin(t * Math.PI) * 5;
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i === 4 ? 2.6 : 1.8}" fill="${url(p, "pearl")}" stroke="${dark(p.c.trim, 0.3)}" stroke-width=".5"/>`;
    }).join(""),
  }),
  "shell-lantern": (p) => ({
    front:
      `<path d="M50 38 L 50 33" stroke="${p.line}" stroke-width="1.4"/>` +
      `<circle cx="50" cy="28" r="9" fill="${p.c.trim}" opacity=".25"/>` +
      `<path d="M44 26 L 56 26 L 54 36 L 46 36 Z" fill="${url(p, "glass")}" stroke="${p.line}" stroke-width="1.3" stroke-linejoin="round"/>` +
      `<ellipse cx="50" cy="31" rx="2.6" ry="3.6" fill="${p.c.trim}"/>` +
      `<path d="M43 26 L 57 26 L 54 22 L 46 22 Z" fill="${dark(p.c.accent, 0.25)}" stroke="${p.line}" stroke-width="1.2"/>` +
      `<path d="M46 22 Q 50 16 54 22" fill="none" stroke="${p.line}" stroke-width="1.3"/>`,
  }),
  "coral-crown": (p, { head: h }) => ({
    front: [-9, -3, 4, 10]
      .map((dx, i) => {
        const x = h.x + dx,
          tall = 9 + (i % 2) * 4;
        return (
          `<path d="M${x} ${h.y + 4} L ${x} ${h.y - tall}" stroke="${url(p, "acc")}" stroke-width="3.2" stroke-linecap="round"/>` +
          `<path d="M${x} ${h.y - tall * 0.4} l ${i % 2 ? 4 : -4} -4" stroke="${p.c.trim}" stroke-width="2.4" stroke-linecap="round"/>` +
          `<circle cx="${x}" cy="${h.y - tall}" r="1.9" fill="${light(p.c.trim, 0.4)}"/>`
        );
      })
      .join(""),
  }),
  "wizard-hat": (p, { head: h }) => ({
    front:
      `<ellipse cx="${h.x}" cy="${h.y + 3}" rx="15" ry="4" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.4"/>` +
      `<path d="M${h.x - 9} ${h.y + 2} L ${h.x + 2} ${h.y - 22} Q ${h.x + 8} ${h.y - 25} ${h.x + 12} ${h.y - 19} Q ${h.x + 6} ${h.y - 19} ${h.x + 5} ${h.y - 15} L ${h.x + 9} ${h.y + 2} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.4" stroke-linejoin="round"/>` +
      star(h.x - 1, h.y - 7, 2.6, "#ffd60a") +
      star(h.x + 4, h.y - 1, 1.8, "#fff"),
  }),
  "gem-shell": (p) => ({
    front: [
      [50, 49, 4.4, p.c.trim],
      [34, 59, 3.6, light(p.c.trim, 0.3)],
      [66, 59, 3.6, mix(p.c.trim, "#ff4d6d", 0.5)],
      [42, 41.5, 2.4, "#fff"],
      [58, 41.5, 2.4, "#fff"],
    ]
      .map(([x, y, r, fill]) =>
        gem(x as number, y as number, r as number, fill as string, p.line),
      )
      .join(""),
  }),
  "nebula-crown": (p, { head: h }) => ({
    back: `<circle cx="${h.x}" cy="${h.y - 6}" r="12" fill="${p.c.body2 ?? p.c.trim}" opacity=".25"/>`,
    front:
      [-8, 0, 8]
        .map((dx) => {
          const tall = dx ? 12 : 17,
            x = h.x + dx;
          return `<path d="M${x - 3.6} ${h.y + 4} L ${x} ${h.y - tall} L ${x + 3.6} ${h.y + 4} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.2" stroke-linejoin="round"/>`;
        })
        .join("") +
      `<path d="M${h.x - 12} ${h.y + 4} Q ${h.x} ${h.y + 1} ${h.x + 12} ${h.y + 4} L ${h.x + 11} ${h.y + 7} Q ${h.x} ${h.y + 4} ${h.x - 11} ${h.y + 7} Z" fill="${p.c.trim}" stroke="${p.line}" stroke-width="1"/>` +
      star(h.x, h.y - 21, 3, "#fff"),
  }),
};

/* ------------------------------------------------- accessories, turned */

/** What each accessory is worn on: it decides how it looks turned. */
type AccKind = "head" | "neck" | "back" | "shell";
const ACC_KIND: Record<PetAccessory, AccKind> = {
  "flower-crown": "head",
  "acorn-cap": "head",
  "mushroom-cap": "head",
  "straw-hat": "head",
  "petal-scarf": "neck",
  "dew-pendant": "neck",
  "bee-wings": "back",
  "lotus-crown": "head",
  "vine-cape": "back",
  "starlit-halo": "head",
  bandana: "head",
  goggles: "head",
  "knight-helm": "head",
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

/** The side and back views of what doesn't just turn with the head. */
const ACC_TURNED: Partial<
  Record<PetAccessory, Partial<Record<"side" | "back", AccTurned>>>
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
    side: (p, { neck: n }) => {
      const f = throat(n);
      return {
        front:
          `<path d="M${n.x + n.w / 2} ${n.y - 5} Q ${n.x} ${n.y + 1.5} ${f.x} ${f.y - 1}" fill="none" stroke="${dark(p.c.accent, 0.2)}" stroke-width="1.2"/>` +
          `<path d="M${f.x + 1} ${f.y - 1} C ${f.x + 4.6} ${f.y + 5} ${f.x + 4} ${f.y + 9} ${f.x + 0.6} ${f.y + 9} C ${f.x - 2.6} ${f.y + 9} ${f.x - 2.2} ${f.y + 5} ${f.x + 1} ${f.y - 1} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.2"/>` +
          `<ellipse cx="${f.x}" cy="${f.y + 5.6}" rx=".8" ry="1.5" fill="#fff" opacity=".9"/>`,
      };
    },
    back: (p, { neck: n }) => ({
      front: `<path d="M${n.x - n.w * 0.38} ${n.y - 4} Q ${n.x} ${n.y + 4} ${n.x + n.w * 0.38} ${n.y - 4}" fill="none" stroke="${dark(p.c.accent, 0.2)}" stroke-width="1.2"/><circle cx="${n.x}" cy="${n.y}" r="1.3" fill="${dark(p.c.accent, 0.2)}"/>`,
    }),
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
  "captain-scarf": {
    side: (p, { neck: n }) => {
      const f = throat(n);
      return {
        front:
          collarSide(p, n, url(p, "acc"), 5) +
          `<path d="M${f.x + 2} ${f.y} L ${f.x + 3} ${f.y + 9} L ${f.x - 2} ${f.y + 6} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.2" stroke-linejoin="round"/>` +
          `<circle cx="${f.x + 1}" cy="${f.y}" r="2" fill="#ffd166" stroke="${p.line}" stroke-width=".8"/>`,
      };
    },
  },
  "pearl-necklace": {
    side: (p, { neck: n }) => ({
      front: Array.from({ length: 6 }, (_, i) => {
        const t = i / 5,
          x = n.x - n.w / 2 + 1 + t * (n.w - 2),
          y = n.y + 1.6 - t * 5.5 + Math.sin(t * Math.PI) * 1.8;
        return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i === 0 ? 2.5 : 1.8}" fill="${url(p, "pearl")}" stroke="${dark(p.c.trim, 0.3)}" stroke-width=".5"/>`;
      }).join(""),
    }),
  },

  /* ---- headwear with a face side ---- */
  goggles: {
    side: (p, { head: h }) => ({
      front:
        `<path d="M${h.x - 12} ${h.y + 9} Q ${h.x + 2} ${h.y + 4} ${h.x + 19} ${h.y + 11}" stroke="${dark(p.c.trim, 0.3)}" stroke-width="3.2" fill="none" stroke-linecap="round"/>` +
        `<ellipse cx="${h.x - 12}" cy="${h.y + 8.5}" rx="4" ry="6.2" fill="${dark(p.c.trim, 0.2)}" stroke="${p.line}" stroke-width="1.5"/>` +
        `<ellipse cx="${h.x - 13.2}" cy="${h.y + 8.5}" rx="2.4" ry="4.4" fill="${url(p, "glass")}"/>` +
        `<path d="M${h.x - 14} ${h.y + 6} q .6 -1.6 1.8 -1.6" stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round"/>`,
    }),
    back: (p, { head: h }) => ({
      front:
        `<path d="M${h.x - 21} ${h.y + 12} Q ${h.x} ${h.y + 19} ${h.x + 21} ${h.y + 12}" stroke="${dark(p.c.trim, 0.3)}" stroke-width="3.2" fill="none"/>` +
        `<rect x="${h.x - 3}" y="${h.y + 13.4}" width="6" height="4" rx="1" fill="${p.c.trim}" stroke="${p.line}" stroke-width=".9"/>`,
    }),
  },
  bandana: {
    side: (p, { head: h }) => ({
      front:
        `<path d="M${h.x - 16} ${h.y + 11} Q ${h.x} ${h.y + 1} ${h.x + 17} ${h.y + 9} L ${h.x + 17} ${h.y + 14} Q ${h.x} ${h.y + 6} ${h.x - 15} ${h.y + 16} Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.5"/>` +
        `<path d="M${h.x + 16} ${h.y + 11} l 8 -2 l -2 6 l 6 4 l -9 -1 Z" fill="${url(p, "acc")}" stroke="${p.line}" stroke-width="1.3" stroke-linejoin="round"/>` +
        [-10, -3, 4, 11]
          .map(
            (dx) =>
              `<circle cx="${h.x + dx}" cy="${h.y + 9 - dx * 0.05}" r="1.1" fill="#fff"/>`,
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
        `<path d="M${h.x + 2} ${h.y - 4} C ${h.x + 4} ${h.y - 14} ${h.x + 14} ${h.y - 16} ${h.x + 22} ${h.y - 10} C ${h.x + 15} ${h.y - 10} ${h.x + 9} ${h.y - 6} ${h.x + 6} ${h.y - 1} Z" fill="${p.c.accent === p.c.trim ? "#e63946" : light(p.c.accent, 0.15)}" stroke="${p.line}" stroke-width="1.2"/>`,
    }),
  },
  "scuba-mask": {
    side: (p, { eyes: e }) => ({
      back: `<path d="M${e.x + 9} ${e.y + 3} L ${e.x + 13} ${e.y + 3} L ${e.x + 13} ${e.y - 13} q 0 -3 3 -3" fill="none" stroke="${p.c.accent}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
      front:
        `<path d="M${e.x + 4} ${e.y - 3} Q ${e.x + 10} ${e.y - 5} ${e.x + 14} ${e.y - 1}" fill="none" stroke="${dark(p.c.trim, 0.2)}" stroke-width="2.2"/>` +
        `<rect x="${e.x - 4.5}" y="${e.y - 6}" width="9.5" height="12" rx="4" fill="${url(p, "glass")}" stroke="${dark(p.c.trim, 0.2)}" stroke-width="2.4"/>` +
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
    side: (p, { back: b }) => {
      const wing = (dx: number, dy: number, r: number, k: number) =>
        `<ellipse cx="${b.x + dx}" cy="${b.y + dy}" rx="${13 * k}" ry="${8 * k}" fill="${p.c.trim}" opacity=".75" stroke="${p.line}" stroke-width="1.3" transform="rotate(${r} ${b.x + dx} ${b.y + dy})"/>`;
      return {
        back: wing(10, -17, -58, 0.9) + wing(14, -4, -12, 0.6),
        front:
          wing(5, -13, -40, 1) +
          wing(9, -1, 8, 0.65) +
          `<path d="M29.5 66 Q 50 71 71.5 64.5 M33.5 75 Q 50 79.5 69 72.5" fill="none" stroke="${p.c.accent}" stroke-width="3" stroke-linecap="round" opacity=".85"/>`,
      };
    },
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
    // From the side it covers the back of its body, tied at its middle;
    // from behind, all of its back.
    side: (p, { back: b }) => ({
      back:
        `<path d="M${b.x - 4} ${b.y - 21} C ${b.x + 8} ${b.y - 20} ${b.x + 16} ${b.y - 6} ${b.x + 19} ${b.y + 8} C ${b.x + 21} ${b.y + 17} ${b.x + 22} ${b.y + 22} ${b.x + 21} ${b.y + 26} Q ${b.x + 9} ${b.y + 29} ${b.x - 3} ${b.y + 26} C ${b.x - 5} ${b.y + 16} ${b.x - 5} ${b.y + 4} ${b.x - 3} ${b.y - 6} C ${b.x - 2} ${b.y - 12} ${b.x - 4} ${b.y - 18} ${b.x - 4} ${b.y - 21} Z" fill="${url(p, "leaf")}" stroke="${p.line}" stroke-width="1.6" stroke-linejoin="round"/>` +
        vine(p, [
          [b.x + 2, b.y - 16],
          [b.x + 8, b.y - 4],
          [b.x + 6, b.y + 8],
          [b.x + 11, b.y + 20],
        ]) +
        [b.x + 1, b.x + 9, b.x + 17]
          .map(
            (x, i) =>
              `<ellipse cx="${x}" cy="${b.y + 26 - (i % 2) * 1.5}" rx="4.6" ry="2.4" fill="${p.c.body2 ?? p.c.accent}" stroke="${p.line}" stroke-width=".7" transform="rotate(${i % 2 ? -20 : 20} ${x} ${b.y + 26 - (i % 2) * 1.5})"/>`,
          )
          .join("") +
        `<path d="M${b.x - 4} ${b.y + 8} q -4 -2.5 -7.5 0" stroke="${p.c.trim}" stroke-width="2" fill="none"/>` +
        `<circle cx="${b.x - 4}" cy="${b.y + 8}" r="2.4" fill="${p.c.trim}" stroke="${p.line}" stroke-width=".8"/>`,
      over: true,
    }),
    back: (p, { back: b }) => ({
      back: squeeze(
        `<path d="M${b.x - 16} ${b.y - 19} C ${b.x - 28} ${b.y - 2} ${b.x - 31} ${b.y + 20} ${b.x - 25} ${b.y + 27} Q ${b.x - 12} ${b.y + 30} ${b.x} ${b.y + 27} Q ${b.x + 12} ${b.y + 30} ${b.x + 25} ${b.y + 27} C ${b.x + 31} ${b.y + 20} ${b.x + 28} ${b.y - 2} ${b.x + 16} ${b.y - 19} Q ${b.x} ${b.y - 23} ${b.x - 16} ${b.y - 19} Z" fill="${url(p, "leaf")}" stroke="${p.line}" stroke-width="1.6" stroke-linejoin="round"/>` +
          `<path d="M${b.x - 20} ${b.y + 20} Q ${b.x} ${b.y + 25} ${b.x + 20} ${b.y + 20}" fill="none" stroke="${light(p.c.accent, 0.35)}" stroke-width="1.2" opacity=".6"/>` +
          vine(p, [
            [b.x, b.y - 17],
            [b.x - 5, b.y - 5],
            [b.x + 5, b.y + 7],
            [b.x - 2, b.y + 19],
          ]) +
          [-14, -7, 0, 7, 14]
            .map(
              (dx) =>
                `<ellipse cx="${b.x + dx}" cy="${b.y - 18.5 + Math.abs(dx) * 0.06}" rx="4.4" ry="2.4" fill="${p.c.body2 ?? light(p.c.accent, 0.3)}" stroke="${p.line}" stroke-width=".7" transform="rotate(${dx * 2} ${b.x + dx} ${b.y - 18.5})"/>`,
            )
            .join("") +
          [-22, -11, 11, 22]
            .map(
              (dx, i) =>
                `<ellipse cx="${b.x + dx}" cy="${b.y + 26 - (i % 2) * 2}" rx="5" ry="2.6" fill="${p.c.body2 ?? p.c.accent}" stroke="${p.line}" stroke-width=".7" transform="rotate(${dx > 0 ? -30 : 30} ${b.x + dx} ${b.y + 26 - (i % 2) * 2})"/>`,
            )
            .join(""),
        b.x,
        0.86,
      ),
      over: true,
    }),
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
  "shell-lantern": {
    side: (p) => ({
      front: `<g transform="translate(10 4)">${ACCESSORIES["shell-lantern"](p, SHAPES.shellkin.front).front}</g>`,
    }),
  },
  "gem-shell": {
    side: (p) => ({
      front: [
        [59, 52, 4.4, p.c.trim],
        [44, 61, 3.6, light(p.c.trim, 0.3)],
        [74, 60, 3.6, mix(p.c.trim, "#ff4d6d", 0.5)],
        [50, 46.5, 2.4, "#fff"],
        [69, 46, 2.4, "#fff"],
      ]
        .map(([x, y, r, fill]) =>
          gem(x as number, y as number, r as number, fill as string, p.line),
        )
        .join(""),
    }),
    back: (p) => ({
      front:
        ACCESSORIES["gem-shell"](p, SHAPES.shellkin.front).front +
        gem(50, 68, 3, light(p.c.trim, 0.3), p.line),
    }),
  },
};

/** A vine through `pts`, a leaf at each bend. */
function vine(p: Paint, pts: [number, number][]) {
  const [first, ...rest] = pts;
  const d =
    `M${first[0]} ${first[1]}` +
    rest
      .map(([x, y], i) => {
        const [px, py] = pts[i];
        return ` Q ${(px + x) / 2 + (i % 2 ? 4 : -4)} ${(py + y) / 2} ${x} ${y}`;
      })
      .join("");
  const leaf = light(p.c.accent, 0.45);
  return (
    `<path d="${d}" fill="none" stroke="${leaf}" stroke-width="1.5" stroke-linecap="round" opacity=".85"/>` +
    rest
      .map(
        ([x, y], i) =>
          `<ellipse cx="${x + (i % 2 ? -2.6 : 2.6)}" cy="${y - 1}" rx="2.8" ry="1.5" fill="${leaf}" opacity=".9" transform="rotate(${i % 2 ? 35 : -35} ${x + (i % 2 ? -2.6 : 2.6)} ${y - 1})"/>`,
      )
      .join("")
  );
}

/** A cut gem (a diamond with a glint). */
function gem(x: number, y: number, r: number, fill: string, line: string) {
  return (
    `<path d="M${x} ${y - r} L ${x + r} ${y} L ${x} ${y + r} L ${x - r} ${y} Z" fill="${fill}" stroke="${line}" stroke-width="1"/>` +
    `<path d="M${x - r * 0.3} ${y - r * 0.4} l ${r * 0.4} -0.2" stroke="#fff" stroke-width=".9"/>`
  );
}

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
  if (view === "front3q" || view === "back3q") {
    // Three-quarters round: the front's or the back's drawing, at the
    // turned anchors (SHAPES), what sits on the head or neck narrower.
    const behind = view === "back3q";
    const own = behind ? ACC_TURNED[acc]?.back : undefined;
    const drawn = own ? own(p, shape) : ACCESSORIES[acc](p, shape);
    const kind = ACC_KIND[acc];
    const { neck: n } = shape;
    const at =
      kind === "head" ? shape.head.x : kind === "neck" ? n.x : undefined;
    const narrow = (svg?: string) => {
      const out = at === undefined ? svg : squeeze(svg, at, 0.9);
      return kind === "neck" && n.r && out
        ? `<g transform="rotate(${n.r} ${n.x} ${n.y})">${out}</g>`
        : out;
    };
    return { ...drawn, back: narrow(drawn.back), front: narrow(drawn.front) };
  }
  const own = ACC_TURNED[acc]?.[view as "side" | "back"];
  if (own) {
    const drawn = own(p, shape);
    const { neck: n } = shape;
    if (ACC_KIND[acc] !== "neck" || !n.r) return drawn;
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
    };
  return drawn;
}

/* ----------------------------------------------------------- particles */

/**
 * The skin's particles in the Shop (CSS moves them: pets.css). Each is a
 * small shape around the pet; the battle draws its own (pet-follow.ts).
 */
function particle(effect: PetEffect, c: PetColors, i: number) {
  const spots = [
    [18, 40],
    [82, 34],
    [24, 70],
    [78, 64],
    [50, 18],
  ];
  const [x, y] = spots[i % spots.length];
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
  return `<g class="pet-particle" style="--i:${i}" transform="translate(${x} ${y})"><g>${shape}</g></g>`;
}

/* ---------------------------------------------------------------- the svg */

const SHELLKIN_HEADWEAR: readonly string[] = [
  "sailor-cap",
  "top-hat",
  "coral-crown",
  "wizard-hat",
  "nebula-crown",
];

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

/**
 * A skin's parts, back to front, and the gradients they paint with (ids
 * made unique by `scope`). `petSvg` puts them together; the Plaza paints
 * each on its own to move it (pets/pet-rig.ts).
 */
export function petLayers(
  skin: PetSkin,
  scope: string,
  view: PetView = "front",
) {
  const c = skin.colors;
  const id = (name: string) => `pet-${scope}-${name}`;
  const line = dark(c.body2 ? mix(c.body, c.body2, 0.5) : c.body, 0.62);
  const ink = eyeInk(c);
  const p: Paint = { id, c, line, skin, ink: ink.pupil };
  const shape = SHAPES[skin.species][view];
  const acc = skin.accessory;
  const drawn: AccParts = acc ? accessoryIn(p, acc, shape, view) : {};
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
    ].includes(acc);
  const parts =
    skin.species === "sproutling"
      ? sproutling(p, hatted, view)
      : skin.species === "quillpup"
        ? quillpup(p, view)
        : shellkin(p, view);
  let back = scaled(drawn.back),
    front = scaled(drawn.front);
  if (
    skin.species === "shellkin" &&
    (view === "back" || view === "back3q") &&
    acc
  ) {
    // From behind, its head is hidden by the shell: so is what it wears
    // there, but for the top of a tall hat; a collar doesn't show at all.
    const kind = ACC_KIND[acc];
    if (kind === "head") {
      back = (back ?? "") + (front ?? "");
      front = undefined;
    } else if (kind === "neck") back = front = undefined;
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
  // Seen from the side, a collar goes round the body under the near arm.
  const collarAt =
    front && view === "side" && acc && ACC_KIND[acc] === "neck"
      ? parts.findIndex(
          ([n]) => n === (skin.species === "shellkin" ? "eyes" : "body"),
        )
      : -1;
  parts.forEach((part, i) => {
    layers.push(part);
    if (i === overAt) layers.push(["accBack", back!]);
    if (i === collarAt) layers.push(["accFront", front!]);
  });
  if (front && collarAt < 0) layers.push(["accFront", front]);
  const body2 = c.body2 ?? dark(c.body, 0.16);
  const defs = `<defs>
<linearGradient id="${id("body")}" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="${light(c.body, 0.28)}"/><stop offset=".5" stop-color="${c.body}"/><stop offset="1" stop-color="${body2}"/></linearGradient>
<linearGradient id="${id("leaf")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light(c.accent, 0.25)}"/><stop offset="1" stop-color="${dark(c.accent, 0.12)}"/></linearGradient>
<linearGradient id="${id("acc")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light(c.trim, 0.3)}"/><stop offset="1" stop-color="${dark(c.trim, 0.15)}"/></linearGradient>
<linearGradient id="${id("flame")}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${c.accent}"/><stop offset=".6" stop-color="${c.body2 ?? c.trim}"/><stop offset="1" stop-color="#fff3b0"/></linearGradient>
<radialGradient id="${id("glass")}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="${light(c.trim, 0.55)}"/><stop offset="1" stop-color="${mix(c.trim, "#2b6fa8", 0.45)}"/></radialGradient>
<linearGradient id="${id("eye")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ink.pupil}"/><stop offset=".45" stop-color="${ink.pupil}"/><stop offset="1" stop-color="${ink.iris}"/></linearGradient>
<radialGradient id="${id("pearl")}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="${mix(c.trim, "#d8cfe8", 0.5)}"/></radialGradient>
<radialGradient id="${id("glow")}"><stop offset="0" stop-color="${skin.glow ?? c.trim}" stop-opacity=".75"/><stop offset="1" stop-color="${skin.glow ?? c.trim}" stop-opacity="0"/></radialGradient>
</defs>`;
  return { defs, layers };
}

export function petSvg(skin: PetSkin, o: PetSvgOptions) {
  const c = skin.colors;
  const id = (name: string) => `pet-${o.scope}-${name}`;
  const view = o.view ?? "front";
  const { defs, layers } = petLayers(skin, o.scope, view);
  const shadow = o.shadow
    ? `<ellipse class="pet-shadow" cx="50" cy="${skin.species === "shellkin" ? 92 : 93}" rx="${skin.species === "shellkin" ? 34 : 24}" ry="4.5" fill="#0a0c1c" opacity=".28"/>`
    : "";
  const glow =
    o.fx && skin.glow
      ? `<ellipse class="pet-glow" cx="50" cy="70" rx="44" ry="30" fill="url(#${id("glow")})"/>`
      : "";
  const fx =
    o.fx && skin.effect
      ? `<g class="pet-particles" aria-hidden="true">${Array.from(
          { length: skin.rarity === "epic" ? 4 : 5 },
          (_, i) => particle(skin.effect!, c, i),
        ).join("")}</g>`
      : "";
  const label = o.label
    ? `role="img" aria-label="${o.label.replace(/"/g, "&quot;")}"`
    : 'aria-hidden="true" focusable="false"';
  const cls = [
    "pet-art",
    `pet-${skin.species}`,
    `pet-motion-${skin.motion}`,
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
