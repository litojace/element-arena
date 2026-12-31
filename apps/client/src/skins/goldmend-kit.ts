import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import type { CreaturePart } from "../creature-design";
import { GLAZE } from "./goldmend-look";
import { fashionCut } from "./fashion-fits";
import type { Kit } from "./modern-designs";
import { cutBox } from "./rare-fashion";

/**
 * The drawing kit the Goldmend stage pieces share (the halo, the wings): the
 * same measurements a modern costume uses (its torso cut and head anchor), so
 * the pieces line up with the cuirass in every view.
 */
export const r1 = (v: number) => +v.toFixed(1);

/** A deterministic random stream per key (a champion and view). */
export function seeded(key: string) {
  let h = 2166136261;
  for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return () => {
    h = (Math.imul(h ^ (h >>> 15), 2246822507) + 0x6d2b79f5) >>> 0;
    return h / 4294967296;
  };
}

/** A kit for the stage pieces; what it `put`s lands in `out`. */
export function stageKit(
  id: CharacterId,
  dir: Facing,
  head: { cx: number; top: number },
  out: [CreaturePart, string][],
): Kit {
  const side = dir === "left" ? -1 : dir === "right" ? 1 : 0;
  const back = dir === "up";
  const bx = 100 + side * 7;
  const box = cutBox(fashionCut(id, dir, "wayfarer"));
  const L = bx + box.x0,
    R = bx + box.x1,
    T = box.y0,
    B = box.y1;
  const ink: string = GLAZE.ink;
  const path = (d: string, fill: string, stroke = ink, sw = 1.1) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
  return {
    id,
    side,
    back,
    hx: head.cx,
    ht: Math.max(head.top, 16),
    C: (L + R) / 2,
    T,
    B,
    hem: 0,
    W: (R - L) / 2,
    L,
    R,
    ink,
    put: (part, svg) => out.push([part, svg]),
    path,
    line: (d, color, sw = 1.1) => path(d, "none", color, sw),
    circle: (x, y, r, fill, stroke = ink, sw = 0.7) =>
      `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`,
    rect: (x, y, w, h, r, fill, stroke = ink, sw = 1.1) =>
      `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`,
    lume: (kind, svg, i = 0, color = "#ffffff") =>
      `<g class="lume" data-lume="${kind}" data-i="${i}" data-color="${color}">${svg}</g>`,
    garment: (svg) => svg,
    cutOf: (cut, cloth) => path(cut, cloth),
    // An n-pointed star's outline, its inner points `inner` of its radius.
    star: (x, y, r, n, inner = 0.45) =>
      `M${Array.from({ length: 2 * n }, (_, i) => {
        const a = (i * Math.PI) / n - Math.PI / 2,
          q = i % 2 ? r * inner : r;
        return `${r1(x + Math.cos(a) * q)} ${r1(y + Math.sin(a) * q)}`;
      }).join("L")}Z`,
  };
}
