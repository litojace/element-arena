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
const SHAPES: Record<PetSpecies, Shape> = {
  sproutling: {
    head: { x: 50, y: 36, w: 44 },
    neck: { x: 50, y: 71, w: 34 },
    back: { x: 50, y: 58, w: 46 },
    eyes: { x: 50, y: 55, w: 26 },
  },
  quillpup: {
    head: { x: 50, y: 33, w: 40 },
    neck: { x: 50, y: 69, w: 26 },
    back: { x: 50, y: 74, w: 34 },
    eyes: { x: 50, y: 49, w: 22 },
  },
  shellkin: {
    head: { x: 50, y: 56, w: 26 },
    neck: { x: 50, y: 80, w: 22 },
    back: { x: 50, y: 50, w: 60 },
    eyes: { x: 50, y: 66, w: 14 },
  },
};

/* ------------------------------------------------------------ the bodies */

interface Paint {
  id: (name: string) => string;
  c: PetColors;
  line: string;
  skin: PetSkin;
}
const url = (p: Paint, name: string) => `url(#${p.id(name)})`;

/** The eyes (their own layer: they blink, pet-rig.ts). */
function eyes(p: Paint, x: number, y: number, gap: number, size = 1) {
  const { c } = p;
  const eye = (ex: number) =>
    `<ellipse cx="${ex}" cy="${y}" rx="${3.9 * size}" ry="${4.7 * size}" fill="${c.eye}"/>` +
    `<circle cx="${ex + 1.3 * size}" cy="${y - 1.7 * size}" r="${1.5 * size}" fill="#fff"/>` +
    `<circle cx="${ex - 1.1 * size}" cy="${y + 1.8 * size}" r="${0.7 * size}" fill="#fff" opacity=".8"/>`;
  return `<g class="pet-eyes">${eye(x - gap)}${eye(x + gap)}</g>`;
}
function cheeks(p: Paint, x: number, y: number, gap: number, size = 1) {
  const { c } = p;
  return (
    `<ellipse cx="${x - gap - 5.5 * size}" cy="${y + 6 * size}" rx="${3.6 * size}" ry="${2.2 * size}" fill="${c.cheek}" opacity=".7"/>` +
    `<ellipse cx="${x + gap + 5.5 * size}" cy="${y + 6 * size}" rx="${3.6 * size}" ry="${2.2 * size}" fill="${c.cheek}" opacity=".7"/>`
  );
}

/**
 * A pet's parts, back to front: each its own layer, so the Plaza can move
 * them like a fighter's (pets/pet-rig.ts). Put together they are the pet.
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

function sproutling(p: Paint, acc: string): Layers {
  const { c, line } = p;
  const leaf = (dir: 1 | -1) => {
    const tip = 50 + dir * 17;
    return (
      `<path d="M50 ${acc ? 27 : 31} C ${50 + dir * 4} ${acc ? 17 : 21} ${tip - dir * 3} ${acc ? 13 : 17} ${tip} ${acc ? 15 : 19} C ${tip - dir * 2} ${acc ? 25 : 29} ${50 + dir * 6} ${acc ? 29 : 33} 50 ${acc ? 27 : 31} Z" fill="${url(p, "leaf")}" stroke="${line}" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<path d="M${50 + dir * 2} ${acc ? 26 : 30} Q ${50 + dir * 9} ${acc ? 19 : 23} ${tip - dir * 2} ${acc ? 16 : 20}" fill="none" stroke="${light(c.accent, 0.45)}" stroke-width="1.1" stroke-linecap="round"/>`
    );
  };
  const sprout =
    `<g class="pet-sprout">` +
    `<path d="M50 ${acc ? 30 : 36} L50 ${acc ? 26 : 30}" stroke="${dark(c.accent, 0.2)}" stroke-width="2.4" stroke-linecap="round"/>` +
    leaf(-1) +
    leaf(1) +
    `</g>`;
  const body =
    `<path d="M50 35 C 70 35 76 52 74.5 64 C 73 78 62.5 85 50 85 C 37.5 85 27 78 25.5 64 C 24 52 30 35 50 35 Z" fill="${url(p, "body")}" stroke="${line}" stroke-width="2"/>` +
    `<ellipse cx="50" cy="69" rx="15" ry="12" fill="${c.belly}" opacity=".9"/>` +
    `<ellipse cx="41" cy="44" rx="8" ry="5" fill="#fff" opacity=".35" transform="rotate(-25 41 44)"/>`;
  const arm = (x: number, r: number) =>
    `<ellipse cx="${x}" cy="66" rx="4.5" ry="6.5" fill="${c.body2 ?? c.body}" stroke="${line}" stroke-width="1.6" transform="rotate(${r} ${x} 66)"/>`;
  const foot = (x: number) =>
    `<ellipse cx="${x}" cy="85" rx="5.5" ry="3.6" fill="${dark(c.body, 0.12)}" stroke="${line}" stroke-width="1.5"/>`;
  const mouth = `<path d="M46.5 64.5 Q 50 67.8 53.5 64.5" fill="none" stroke="${c.eye}" stroke-width="1.6" stroke-linecap="round"/>`;
  return [
    ["footL", foot(42)],
    ["footR", foot(58)],
    ["armL", arm(25.5, 25)],
    ["armR", arm(74.5, -25)],
    ["body", body + cheeks(p, 50, 56, 8.5) + mouth],
    ["eyes", eyes(p, 50, 56, 8.5)],
    ["top", sprout],
  ] as Layers;
}

function quillpup(p: Paint): Layers {
  const { c, line } = p;
  // Quills: a ring of spikes behind the head.
  const spikes: string[] = [];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = Math.PI * (1.08 + (0.84 * i) / (n - 1));
    const r1 = 20,
      r2 = 33 - Math.abs(i - (n - 1) / 2) * 1.2;
    const x0 = 50 + Math.cos(a - 0.17) * r1,
      y0 = 52 + Math.sin(a - 0.17) * r1;
    const x1 = 50 + Math.cos(a) * r2,
      y1 = 52 + Math.sin(a) * r2;
    const x2 = 50 + Math.cos(a + 0.17) * r1,
      y2 = 52 + Math.sin(a + 0.17) * r1;
    spikes.push(
      `${x0.toFixed(1)},${y0.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`,
    );
  }
  const quills = `<g class="pet-quills" fill="${url(p, "leaf")}" stroke="${line}" stroke-width="1.5" stroke-linejoin="round">${spikes.map((s) => `<polygon points="${s}"/>`).join("")}</g>`;
  const tail = `<path d="M63 80 C 74 80 78 72 76 62 L 79 60 L 76 58 L 78 54 L 73 55 C 74 66 70 73 62 75 Z" fill="${url(p, "leaf")}" stroke="${line}" stroke-width="1.5" stroke-linejoin="round"/>`;
  const body =
    `<ellipse cx="50" cy="77" rx="17" ry="13" fill="${url(p, "body")}" stroke="${line}" stroke-width="2"/>` +
    `<ellipse cx="50" cy="80" rx="9" ry="8" fill="${c.belly}"/>`;
  const foot = (x: number) =>
    `<ellipse cx="${x}" cy="89" rx="6" ry="3.8" fill="${light(c.body, 0.1)}" stroke="${line}" stroke-width="1.5"/>`;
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
    ["quills", quills],
    ["tail", tail],
    ["body", body],
    ["footL", foot(42)],
    ["footR", foot(58)],
    ["earL", ear(-1)],
    ["earR", ear(1)],
    ["head", head],
    ["eyes", eyes(p, 50, 49, 9, 0.92)],
  ] as Layers;
}

function shellkin(p: Paint): Layers {
  const { c, line } = p;
  const plate = (x: number, y: number, r: number) => {
    const pts = Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i + Math.PI / 6;
      return `${(x + Math.cos(a) * r).toFixed(1)},${(y + Math.sin(a) * r * 0.82).toFixed(1)}`;
    }).join(" ");
    return `<polygon points="${pts}" fill="${light(c.accent, 0.22)}" stroke="${dark(c.accent, 0.35)}" stroke-width="1.2" opacity=".95"/>`;
  };
  const leg = (x: number, y: number, rx: number, ry: number) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c.body}" stroke="${line}" stroke-width="1.6"/>`;
  const shell =
    `<path d="M16 76 C 14 46 34 38 50 38 C 66 38 86 46 84 76 Z" fill="${url(p, "leaf")}" stroke="${line}" stroke-width="2" stroke-linejoin="round"/>` +
    `<g class="pet-plates">${plate(50, 50, 8.5)}${plate(34, 60, 7.5)}${plate(66, 60, 7.5)}${plate(26, 71, 5)}${plate(74, 71, 5)}</g>` +
    `<ellipse cx="38" cy="45" rx="9" ry="4" fill="#fff" opacity=".28" transform="rotate(-18 38 45)"/>` +
    `<path d="M15 76 Q 50 86 85 76 Q 50 80 15 76 Z" fill="${c.belly}" stroke="${line}" stroke-width="1.6"/>`;
  const head =
    `<ellipse cx="50" cy="69" rx="14" ry="13" fill="${url(p, "body")}" stroke="${line}" stroke-width="2"/>` +
    `<ellipse cx="45" cy="62" rx="5" ry="3" fill="#fff" opacity=".3" transform="rotate(-20 45 62)"/>` +
    `<path d="M46.5 74 Q 50 76.8 53.5 74" fill="none" stroke="${c.eye}" stroke-width="1.5" stroke-linecap="round"/>` +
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

type AccDraw = (p: Paint, s: Shape) => { back?: string; front?: string };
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
      .map(
        ([x, y, r, fill]) =>
          `<path d="M${x} ${(y as number) - (r as number)} L ${(x as number) + (r as number)} ${y} L ${x} ${(y as number) + (r as number)} L ${(x as number) - (r as number)} ${y} Z" fill="${fill}" stroke="${p.line}" stroke-width="1"/>` +
          `<path d="M${(x as number) - (r as number) * 0.3} ${(y as number) - (r as number) * 0.4} l ${(r as number) * 0.4} -0.2" stroke="#fff" stroke-width=".9"/>`,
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
}

/**
 * A skin's parts, back to front, and the gradients they paint with (ids
 * made unique by `scope`). `petSvg` puts them together; the Plaza paints
 * each on its own to move it (pets/pet-rig.ts).
 */
export function petLayers(skin: PetSkin, scope: string) {
  const c = skin.colors;
  const id = (name: string) => `pet-${scope}-${name}`;
  const line = dark(c.body2 ? mix(c.body, c.body2, 0.5) : c.body, 0.62);
  const p: Paint = { id, c, line, skin };
  const shape = SHAPES[skin.species];
  const drawn = skin.accessory ? ACCESSORIES[skin.accessory](p, shape) : {};
  // Shellkin's head is the smallest: what it wears on it is drawn larger.
  const grow =
    skin.species === "shellkin" && skin.accessory
      ? skin.accessory === "scuba-mask"
        ? shape.eyes
        : SHELLKIN_HEADWEAR.includes(skin.accessory)
          ? shape.head
          : null
      : null;
  const scaled = (svg?: string) =>
    svg && grow
      ? `<g transform="translate(${grow.x} ${grow.y}) scale(1.25) translate(${-grow.x} ${-grow.y})">${svg}</g>`
      : svg;
  const hatted =
    skin.species === "sproutling" &&
    !!skin.accessory &&
    [
      "acorn-cap",
      "mushroom-cap",
      "straw-hat",
      "lotus-crown",
      "flower-crown",
    ].includes(skin.accessory);
  const parts =
    skin.species === "sproutling"
      ? sproutling(p, hatted ? "hat" : "")
      : skin.species === "quillpup"
        ? quillpup(p)
        : shellkin(p);
  const back = scaled(drawn.back),
    front = scaled(drawn.front);
  // Behind everything and in front of everything: what it wears. (The
  // sprout comes before a hat: a hat covers its stem, its leaves show.)
  const layers: Layers = [
    ...(back ? ([["accBack", back]] as Layers) : []),
    ...parts,
    ...(front ? ([["accFront", front]] as Layers) : []),
  ];
  const body2 = c.body2 ?? dark(c.body, 0.16);
  const defs = `<defs>
<linearGradient id="${id("body")}" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="${light(c.body, 0.28)}"/><stop offset=".5" stop-color="${c.body}"/><stop offset="1" stop-color="${body2}"/></linearGradient>
<linearGradient id="${id("leaf")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light(c.accent, 0.25)}"/><stop offset="1" stop-color="${dark(c.accent, 0.12)}"/></linearGradient>
<linearGradient id="${id("acc")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light(c.trim, 0.3)}"/><stop offset="1" stop-color="${dark(c.trim, 0.15)}"/></linearGradient>
<linearGradient id="${id("flame")}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${c.accent}"/><stop offset=".6" stop-color="${c.body2 ?? c.trim}"/><stop offset="1" stop-color="#fff3b0"/></linearGradient>
<radialGradient id="${id("glass")}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="${light(c.trim, 0.55)}"/><stop offset="1" stop-color="${mix(c.trim, "#2b6fa8", 0.45)}"/></radialGradient>
<radialGradient id="${id("pearl")}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="${mix(c.trim, "#d8cfe8", 0.5)}"/></radialGradient>
<radialGradient id="${id("glow")}"><stop offset="0" stop-color="${skin.glow ?? c.trim}" stop-opacity=".75"/><stop offset="1" stop-color="${skin.glow ?? c.trim}" stop-opacity="0"/></radialGradient>
</defs>`;
  return { defs, layers };
}

export function petSvg(skin: PetSkin, o: PetSvgOptions) {
  const c = skin.colors;
  const id = (name: string) => `pet-${o.scope}-${name}`;
  const { defs, layers } = petLayers(skin, o.scope);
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
    `<svg class="${cls}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" ${label} data-pet-skin="${skin.id}">` +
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
