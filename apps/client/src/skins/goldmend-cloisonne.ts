import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import { along, cutPoints, inset, inside, type Pt } from "./cut-outline";
import { fashionCut } from "./fashion-fits";
import { GLAZE } from "./goldmend-look";
import { r1 } from "./goldmend-kit";
import type { Kit } from "./modern-designs";

/**
 * Cloisonné on the Goldmend cuirass: gold wire round cells of the element's
 * enamel, to make up for the cracks taken off (owner, 15 Dec: "bỏ vết nứt
 * thì áo quần của tướng nhìn đơn giản quá. thiết kế thêm họa tiết bù lại";
 * direction 3 of docs/goldmend/motifs/, the owner's pick).
 *
 *  - A bib of enamel petals hanging below the collar, low enough that the
 *    head never hides it, the same bib at the back of the neck from behind.
 *  - Enamel scallops along the hem, front, side and back.
 *  - Stage III: a second row of petals between the first, gilt beads at the
 *    petals' tips and between the scallops, and glints.
 *
 * Everything is placed by the champion's own garment cut for the view
 * (fashion-fits.ts, the cut the cuirass is clipped to) and clipped to it, so
 * it follows the same edge in every view. Nothing is jagged: no line reads
 * as a crack (tests/unit/goldmend-cloisonne.test.ts).
 */

/** One element's colours (goldmend-look.ts ELEMENT_LIGHT, the `--el-*` tokens). */
type Light = { light: string; hot: string };

const hex = (h: string, i: number) =>
  parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16);
/** Mix two #rrggbb colours (t = 0 keeps a). */
export function mix(a: string, b: string, t: number) {
  return `#${[0, 1, 2]
    .map((i) =>
      Math.round(hex(a, i) + (hex(b, i) - hex(a, i)) * t)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

/** A colour's hue in degrees. */
function hue(c: string) {
  const [r, g, b] = [0, 1, 2].map((i) => hex(c, i) / 255);
  const max = Math.max(r, g, b),
    d = max - Math.min(r, g, b);
  if (!d) return 0;
  const h =
    max === r
      ? ((g - b) / d) % 6
      : max === g
        ? (b - r) / d + 2
        : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}

/**
 * The enamel for an element: a deep shade round a light core. A warm light
 * (gold's own hues, 15°–75°: electric, light, earth, fire) is deepened
 * further, so its enamel never melts into the gold wire.
 */
export function enamelOf(el: Light) {
  const h = hue(el.light);
  const warm = h >= 15 && h <= 75;
  return {
    deep: mix(el.light, GLAZE.ink, warm ? 0.62 : 0.3),
    core: el.light,
    warm,
  };
}

/** A petal's outline from its base (0, 0) down to its tip (0, l), half-width w. */
const petalD = (l: number, w: number) =>
  `M${-w} 0C${r1(-w * 1.1)} ${r1(l * 0.6)} ${r1(-w * 0.35)} ${r1(l * 0.95)} 0 ${l}C${r1(w * 0.35)} ${r1(l * 0.95)} ${r1(w * 1.1)} ${r1(l * 0.6)} ${w} 0Z`;

export interface Cloisonne {
  svg: string;
  /** Where each piece is anchored (petal bases, scallops, beads): all inside the cut. */
  anchors: Pt[];
  /** How many petals the bib's first row has (none on a back split in two). */
  petals: number;
}

/** The cloisonné for a champion's cuirass in one view at a stage, clipped to its cut. */
export function goldmendCloisonne(
  id: CharacterId,
  dir: Facing,
  stage: number,
  k: Kit,
  el: Light,
): Cloisonne {
  const side = k.side,
    bx = 100 + side * 7;
  const cut = fashionCut(id, dir, "wayfarer");
  const edge = cutPoints(cut, bx);
  const midY = (k.T + k.B) / 2;
  const { deep, core } = enamelOf(el);
  const rich = stage >= 3;
  const anchors: Pt[] = [];
  const at = (x: number, y: number, rot: number, body: string) => {
    anchors.push({ x, y });
    return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)})">${body}</g>`;
  };
  /** An enamel cell: the deep shade, its light core, gold wire round it. */
  const cell = (d: string, coreD: string, coreAt = "") =>
    `<path d="${d}" fill="${deep}"/><path${coreAt} d="${coreD}" fill="${core}"/>` +
    `<path d="${d}" fill="none" stroke="${GLAZE.giltDark}" stroke-width="1.8" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${GLAZE.gilt}" stroke-width=".9" stroke-linejoin="round"/>`;
  const petal = (l: number, w: number) =>
    cell(
      petalD(l, w),
      petalD(l * 0.55, w * 0.5),
      ` transform="translate(0 ${r1(l * 0.2)})"`,
    );
  const bead = (p: Pt, r: number) => {
    anchors.push(p);
    return `<circle cx="${r1(p.x)}" cy="${r1(p.y)}" r="${r}" fill="${GLAZE.gilt}" stroke="${GLAZE.giltDark}" stroke-width=".6"/>`;
  };
  const glint = (p: Pt, r: number, i: number) =>
    k.lume(
      "twinkle",
      k.path(k.star(p.x, p.y, r, 4, 0.28), "#ffffff", "none", 0),
      i,
      el.hot,
    );

  // The bib: petals fanning down from below the collar, hung from where
  // the cut's top really is on the middle line (under a V-neck's point).
  const cx = k.back ? k.C : k.C + side * 3;
  let neck = k.T - 2;
  while (neck < k.B && !inside(edge, { x: cx, y: neck })) neck += 0.5;
  const cy = neck + 4;
  // A back open nearly to the hem (Lumoth's) has no room for a bib.
  const bib = neck < midY;
  const span = side ? 1.1 : 2.2,
    lean = side * 0.15;
  const room = inset(edge, 1.5);
  const row = (n: number, r: number, l: number, w: number, off: number) =>
    Array.from({ length: n }, (_, i) => {
      const a =
        Math.PI / 2 +
        (i - (n - 1) / 2 + off) * (span / Math.max(1, n - 1)) -
        lean;
      return { a, x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
    })
      // A petal whose base falls outside the cut (a back open down the middle) is left off.
      .filter((p) => inside(edge, p))
      .map((p) => ({
        tip: {
          x: cx + Math.cos(p.a) * (r + l),
          y: cy + Math.sin(p.a) * (r + l),
        },
        svg: at(p.x, p.y, (p.a * 180) / Math.PI - 90, petal(l, w)),
      }));
  const n = side ? 4 : 5;
  const back = rich ? row(n - 1, 6, 12, 4.4, 0) : [];
  const front = row(n, 2.5, 14, 5, 0);
  let art = bib
    ? back.map((p) => p.svg).join("") + front.map((p) => p.svg).join("")
    : "";
  // The band the petals hang from.
  const bandA = Math.PI / 2 - span / 2 - 0.25 - lean,
    bandB = Math.PI / 2 + span / 2 + 0.25 - lean,
    br = 3;
  const band = `M${r1(cx + Math.cos(bandA) * br)} ${r1(cy + Math.sin(bandA) * br)}A${br} ${br} 0 0 1 ${r1(cx + Math.cos(bandB) * br)} ${r1(cy + Math.sin(bandB) * br)}`;
  if (bib)
    art +=
      `<path d="${band}" fill="none" stroke="${GLAZE.giltDark}" stroke-width="3.6" stroke-linecap="round"/>` +
      `<path d="${band}" fill="none" stroke="${GLAZE.gilt}" stroke-width="2.2" stroke-linecap="round"/>`;
  if (rich && bib)
    art += front
      .filter((p) => inside(room, p.tip))
      .map((p) => bead(p.tip, 1.1))
      .join("");

  // Enamel scallops along the hem.
  const hem = along(inset(edge, 3.2), 7.5).filter(
    (p) => p.y > midY + 5 && inside(room, p),
  );
  const scallop = (r: number) =>
    cell(
      `M${-r} 0A${r} ${r} 0 0 0 ${r} 0Z`,
      `M${r1(-r * 0.45)} 0A${r1(r * 0.45)} ${r1(r * 0.45)} 0 0 0 ${r1(r * 0.45)} 0Z`,
    );
  art += hem
    .map((p) => at(p.x, p.y, (p.a * 180) / Math.PI, scallop(3.3)))
    .join("");
  if (rich)
    art += hem
      .map((p) =>
        bead({ x: p.x + Math.cos(p.a) * 3, y: p.y + Math.sin(p.a) * 3 }, 0.8),
      )
      .join("");
  if (rich)
    art +=
      glint({ x: cx - 7, y: cy + 15 }, 2.4, 2) +
      glint({ x: cx + 9, y: cy + 12 }, 1.8, 5);

  const clipId = `gm-cloisonne-${id}-${dir}-${stage}`;
  return {
    svg: `<defs><clipPath id="${clipId}"><path d="${cut}" transform="translate(${bx} 0)"/></clipPath></defs><g class="goldmend-cloisonne" clip-path="url(#${clipId})">${art}</g>`,
    anchors,
    petals: bib ? front.length : 0,
  };
}
