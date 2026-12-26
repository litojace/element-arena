import { garmentLine, seamed } from "./garment-line";
import { headSpan } from "./head-fit";
import { turnedRound } from "./one-side";
import type { CharacterId } from "@arena/shared";
import type { CreaturePart } from "../creature-design";
import type { Facing } from "../animation/controller";
import { redesignOf } from "../champion-redesign/registry";
import { haloHeight } from "./halo-height";
import type { Palette } from "./skin-art";

export type RareCollection = "moonlit-tea" | "astral-court";

/**
 * Two of the Rare costume collections, each with its own silhouette so they
 * read apart at a glance, even at battle size where a chibi champion's body
 * is small under a big head:
 *
 *  - Moonlit Tea: a wrapped kimono with long furisode sleeves hanging at the
 *    sides, a wide obi whose butterfly bow shows past the waist (and fills the
 *    back), and a kanzashi hairpin with dangling blossoms.
 *  - Astral Court: a long velvet robe with gold trim, a starry shoulder mantle
 *    with gold epaulettes, and a floating star circlet over the head.
 *
 * The third, Wayfarer, is tailored for the 2.0 bodies (tailored/wayfarer/).
 * Every piece is fitted to the champion's own torso cut (fashion-fits.ts) and
 * head anchor in each facing, and sits on a part the rig keeps steady (body,
 * flame), inside that part's crop box. `under` pieces go behind the part's
 * own art (sleeves behind the arms).
 */
/** Marks an accessory's SVG to be drawn under its part's own art. */
export const UNDER = "<!--under-->";
export interface RarePiece {
  part: CreaturePart;
  svg: string;
  under?: boolean;
}

/** Bounding box of a torso cut (absolute M/L/Q/H/V commands). */
export function cutBox(d: string) {
  const xs: number[] = [],
    ys: number[] = [];
  const tokens = d.match(/[MLQHVZ]|-?\d*\.?\d+/g) ?? [];
  let cmd = "M";
  for (let i = 0; i < tokens.length; ) {
    const t = tokens[i];
    if (/[MLQHVZ]/.test(t)) {
      cmd = t;
      i++;
      continue;
    }
    if (cmd === "H") xs.push(+tokens[i++]);
    else if (cmd === "V") ys.push(+tokens[i++]);
    else {
      xs.push(+tokens[i]);
      ys.push(+tokens[i + 1]);
      i += 2;
    }
  }
  return {
    x0: Math.min(...xs),
    x1: Math.max(...xs),
    y0: Math.min(...ys),
    y1: Math.max(...ys),
  };
}

const isBulky = (id: CharacterId) => ["terradon", "wombolder", "pangrove", "mossloth"].includes(id);
/** How much lower a long robe's embroidery is than a jacket's, at most. */
const EMBROIDERY_DROP = 8;
/** How far inside the head's edge a hairpin's blossom sits. */
const PIN_IN = 3;
/** How much further out and up it goes where wide-set eyes come under its strands. */
const PIN_CLEAR: Partial<Record<CharacterId, readonly [number, number]>> = { pangrove: [9, 4] };
/** The cloth of a Rare robe and the edge of its sleeves. */
export function rareCloth(collection: RareCollection, id: CharacterId) {
  if (collection === "moonlit-tea") return { cloth: isBulky(id) ? "#5b7d58" : "#45528a", trim: "#f2a6bf" };
  if (collection === "astral-court") return { cloth: "#161a36", trim: "#e6c46a" };
  return null;
}

/** Half its width in profile at most: a barrel is widest at the hips, not the shoulders. */
const MANTLE_IN_PROFILE = 36;
/** The Astral Court's shoulder mantle on a torso this wide. */
export function mantleShape(torso: ReturnType<typeof cutBox>, dir: Facing) {
  const C = 100 + (dir === "left" ? -7 : dir === "right" ? 7 : 0) + (torso.x0 + torso.x1) / 2,
    past = (torso.x1 - torso.x0) / 2 + 9,
    half = dir === "left" || dir === "right" ? Math.min(past, MANTLE_IN_PROFILE) : past,
    top = torso.y0 - 3;
  // The scalloped hem, from right to left.
  const hem = Array.from({ length: 6 }, (_, i) => {
    const x0 = C + half - (i * half) / 3,
      x1 = x0 - half / 3;
    return `Q${(x0 + x1) / 2} ${top + 19} ${x1} ${top + 13}`;
  }).join("");
  return {
    half,
    top,
    path: `M${C - half} ${top + 13}Q${C - half} ${top - 1} ${C} ${top - 2}Q${C + half} ${top - 1} ${C + half} ${top + 13}${hem}Z`,
  };
}

/** `cut` is the garment's outline; `hip`, the same ending at the hips, places what is worn at the waist. */
export function rareFashion(
  collection: RareCollection,
  id: CharacterId,
  dir: Facing,
  p: Palette,
  head: { cx: number; top: number },
  cut: string,
  hip = cut,
): RarePiece[] {
  const side = dir === "left" ? -1 : dir === "right" ? 1 : 0;
  const back = dir === "up";
  const bx = 100 + side * 7;
  const box = cutBox(hip);
  // Torso extents in final coordinates.
  const L = bx + box.x0,
    R = bx + box.x1,
    T = box.y0,
    B = box.y1,
    W = (R - L) / 2,
    C = (L + R) / 2;
  // How far a robe hangs below the hips.
  const whole = cutBox(cut),
    hem = whole.y1 - B;
  // Its cloth, over a skirt that flares wider than the hips.
  const clothL = Math.min(L, bx + whole.x0) - 2,
    clothW = Math.max(R, bx + whole.x1) + 2 - clothL;
  // On a robe down to the feet its embroidery goes lower, clear of the paws.
  const low = back ? 0 : Math.min(hem, EMBROIDERY_DROP);
  const robe = rareCloth(collection, id);
  const ink = p.dark;
  const out: RarePiece[] = [];
  // From behind, shells and glider membranes (the wings part) cover the
  // back, so back-mounted pieces go on the scarf part, painted last there.
  const backPart: CreaturePart = back ? "scarf" : "body";
  const put = (part: CreaturePart, svg: string, under = false) =>
    out.push({
      part,
      under,
      svg: `<g class="fashion-signature rare-${collection}" data-champion="${id}" data-view="${dir}">${svg}</g>`,
    });
  const path = (d: string, fill: string, stroke = ink, sw = 1.1) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const line = (d: string, color: string, sw = 1.1) => path(d, "none", color, sw);
  const circle = (x: number, y: number, r: number, fill: string, stroke = ink, sw = 0.8) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const ellipse = (x: number, y: number, rx: number, ry: number, fill: string, stroke = ink, sw = 1) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const rect = (x: number, y: number, w: number, h: number, r: number, fill: string, stroke = ink, sw = 1.1) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const star = (x: number, y: number, r: number, fill: string) =>
    path(
      `M${x} ${y - r}L${x + r * 0.3} ${y - r * 0.3}L${x + r} ${y}L${x + r * 0.3} ${y + r * 0.3}L${x} ${y + r}L${x - r * 0.3} ${y + r * 0.3}L${x - r} ${y}L${x - r * 0.3} ${y - r * 0.3}Z`,
      fill,
      "none",
    );
  // The torso garment, clipped to the champion's own cut.
  const clipId = `rare-${collection}-${id}-${dir}`;
  const { line: open, seam } = garmentLine(id, dir, cut, robe ? "sewn" : "bare");
  const onCut = (svg: string) => svg.replace("<path", `<path transform="translate(${bx} 0)"`);
  const torso = (svg: string) =>
    put(
      "body",
      `<defs><clipPath id="${clipId}"><path d="${cut}" transform="translate(${bx} 0)"/></clipPath></defs><g clip-path="url(#${clipId})">${svg}</g>` +
        onCut(seamed(seam)) +
        onCut(path(open, "none", ink, 1.2)),
    );

  switch (collection) {
    case "moonlit-tea": {
      const silk = robe!.cloth,
        lining = robe!.trim,
        obi = "#e87f9f",
        cord = "#f3d27a",
        collar = "#fbf1e4";
      const obiY = T + (B - T) * 0.52;
      const bloomX = low && !side ? C - 12 : L + 7;
      // Wrapped kimono: left panel over right, a white under-collar, the obi.
      torso(
        rect(clothL, T - 2, clothW, B + hem - T + 4, 0, silk, "none") +
          (back
            ? line(`M${C} ${T}V${obiY - 5}`, "#33406e", 1)
            : side
              ? path(`M${C + side * 2} ${T - 1}L${C + side * 9} ${obiY - 4}`, "none", collar, 2.6)
              : path(`M${L + 3} ${T}L${C + 6} ${obiY - 4}`, "none", collar, 3) + path(`M${R - 3} ${T}L${C + 2} ${obiY - 6}`, "none", collar, 2.4) + line(`M${L + 3} ${T}L${C + 6} ${obiY - 4}`, ink, 0.6)) +
          // A blossom on the silk.
          (back ? "" : [0, 1, 2, 3, 4].map((i) => circle(bloomX + Math.cos(i * 1.256) * 2.2, B - 7 + low + Math.sin(i * 1.256) * 2.2, 1.5, lining, "none")).join("")) +
          rect(clothL, obiY - 4.5, clothW, 9, 0, obi) +
          line(`M${clothL + 2} ${obiY}H${clothL + clothW - 2}`, cord, 1.1) +
          circle(back ? C : C + (side ? side * 4 : 0), obiY, 1.6, cord, ink, 0.5),
      );
      // Furisode sleeves: long drapes that hang from under the arms and flare
      // out past them, lined in pink, rounded at the bottom. A redesigned
      // champion wears its sleeves on its arms (sleeves.ts).
      if (!redesignOf(id)) {
        const sleeve = (x: number, s: number) =>
          path(`M${x} ${T + 6}q${s * 9} 0 ${s * 14} 4l${s * 3} 19q${s * 1} 7 ${-s * 7} 8l${-s * 8} 0q${-s * 4} 0 ${-s * 4} -5Z`, silk) +
          path(`M${x + s * 3} ${T + 27}q${s * 8} 1 ${s * 13} -1q${s * 1} 6 ${-s * 6} 8l${-s * 6} 0q${-s * 2} 0 ${-s * 1} -7Z`, lining, ink, 0.6) +
          line(`M${x + s * 6} ${T + 12}l${s * 3} 12`, "#33406e", 0.8);
        put("body", side ? sleeve(C + side * (W - 9), side) : sleeve(L + 1, -1) + sleeve(R - 1, 1), true);
      }
      // The butterfly bow: its wings past the waist from the front, the whole
      // bow across the back, beside the back in profile.
      const bow = (x: number, y: number, k: number) =>
        path(`M${x} ${y}q${-14 * k} ${-12 * k} ${-17 * k} ${-2 * k}q${2 * k} ${9 * k} ${17 * k} ${2 * k}Z`, obi) +
        path(`M${x} ${y}q${14 * k} ${-12 * k} ${17 * k} ${-2 * k}q${-2 * k} ${9 * k} ${-17 * k} ${2 * k}Z`, obi) +
        path(`M${x - 2} ${y + 1}l${-5 * k} ${13 * k}l${4 * k} 0l${2 * k} ${-11 * k}Z`, "#d4688a") +
        path(`M${x + 2} ${y + 1}l${5 * k} ${13 * k}l${-4 * k} 0l${-2 * k} ${-11 * k}Z`, "#d4688a") +
        rect(x - 3.5 * k, y - 4 * k, 7 * k, 8 * k, 2, "#f4a3bc");
      if (back) put(backPart, bow(C, obiY, 1.25));
      else if (side) put("body", bow(C - side * (W + 3), obiY, 0.8));
      else put("body", bow(C, obiY, 1.55), true);
      // Kanzashi: a cluster of blossoms at the side of the head with dangling
      // strands of petals.
      const ks = side ? -side : turnedRound({ id, back }) ? -1 : 1;
      const [out, up] = (redesignOf(id) && !side && PIN_CLEAR[id]) || [0, 0];
      const ky = Math.max(10, head.top) + (back ? 16 : 14) - up;
      let kx = head.cx + ks * (side ? 18 : 30);
      if (redesignOf(id) && !side) {
        // Pinned to the head, however narrow a hood is there.
        const [left, right] = headSpan({ id, side, back }, ky);
        kx += ks * out;
        kx = Math.min(Math.max(kx, left + PIN_IN), right - PIN_IN);
      }
      const blossom = (x: number, y: number, r: number, c: string) =>
        [0, 1, 2, 3, 4].map((i) => circle(x + Math.cos(i * 1.256 - 1.57) * r * 0.62, y + Math.sin(i * 1.256 - 1.57) * r * 0.62, r * 0.55, c, ink, 0.5)).join("") + circle(x, y, r * 0.3, cord, "none");
      put(
        "flame",
        line(`M${kx - ks * 3} ${ky + 2}l${-ks * 9} ${-7}`, "#7a4e2c", 1.6) +
          [-1, 0, 1]
            .map((k) => {
              const sx = kx + k * 4 * ks;
              return line(`M${sx} ${ky + 3}V${ky + 16 + Math.abs(k) * -3}`, cord, 0.6) + circle(sx, ky + 17 + Math.abs(k) * -3, 1.2, lining, ink, 0.4);
            })
            .join("") +
          blossom(kx, ky, 6.5, lining) +
          blossom(kx + ks * 6, ky - 4, 4.5, "#fbf1e4"),
      );
      break;
    }
    case "astral-court": {
      const velvet = robe!.cloth,
        mantle = "#2a3170",
        gold = robe!.trim,
        pale = "#cfe6ff";
      // A long robe: gold-trimmed opening, star embroidery, a jewelled clasp.
      torso(
        rect(clothL, T - 2, clothW, B + hem - T + 4, 0, velvet, "none") +
          (back
            ? line(`M${C - 6} ${T + 4}L${C} ${B + hem}L${C + 6} ${T + 4}`, gold, 0.9)
            : line(`M${C + (side * 4 || -2)} ${T}V${B + hem}`, gold, 1.4) + (side ? "" : line(`M${C + 2} ${T}V${B + hem}`, gold, 1.4))) +
          line(`M${L - hem} ${B + hem - 2}H${R + hem}`, gold, 1.6) +
          [
            [L + 6, T + 10],
            [R - 7, T + 14],
            [L + 9, B - 9 + low],
            [R - 9, B - 8 + low],
          ]
            .map(([x, y]) => star(x, y, 2, pale))
            .join(""),
      );
      // Shoulder mantle, scalloped, with fringed gold epaulettes. It sits on
      // the shoulders, under the chin, so it never paints over the face.
      const { path: mantlePath, half: mW, top: mY } = mantleShape(box, dir);
      put(
        backPart,
        path(mantlePath, mantle) +
          path(`M${C - mW + 2} ${mY + 12}Q${C} ${mY + 17} ${C + mW - 2} ${mY + 12}`, "none", gold, 1.2) +
          [0.25, 0.5, 0.75].map((k) => star(C - mW + mW * 2 * k, mY + 7 + (k === 0.5 ? 1 : 0), 1.5, pale)).join("") +
          (side
            ? ""
            : [-1, 1]
                .map((s) =>
                  ellipse(C + s * (mW - 3), mY + 5, 5.5, 3.5, gold) +
                  [0, 1, 2].map((i) => line(`M${C + s * (mW - 6 + i * 3)} ${mY + 8}v4`, gold, 0.9)).join(""),
                )
                .join("")) +
          (back ? "" : circle(side ? C + side * 5 : C, mY + 3, 2.6, "#7fb6ff", gold, 1)),
      );
      // A circlet of stars floats over the head, tilted toward the viewer.
      const cy = haloHeight(id, Math.max(10, head.top - 9)),
        rx = side ? 12 : 17,
        ry = 4.5;
      put(
        "flame",
        // Over a redesigned champion's pale ears in profile: a dark line under the gold.
        (redesignOf(id) ? ellipse(head.cx, cy, rx, ry, "none", ink, 3.2) : "") +
          ellipse(head.cx, cy, rx, ry, "none", gold, redesignOf(id) ? 1.9 : 1.4) +
          ellipse(head.cx, cy, rx, ry, "none", "#fff3c4", 0.5) +
          Array.from({ length: 5 }, (_, i) => {
            const a = Math.PI * (0.15 + (i / 4) * 0.7);
            return star(head.cx + Math.cos(a) * rx * (i % 2 ? 1 : 0.98), cy + Math.sin(a) * ry, i === 2 ? 3.6 : 2.2, i === 2 ? "#fff3c4" : gold);
          }).join(""),
      );
      break;
    }
  }
  return out;
}
