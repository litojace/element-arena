import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import type { CreaturePart } from "../creature-design";
import { PROFILE_HEAD_WIDTH } from "../creature-profile";
import {
  GOLDMEND_LOOK,
  ELEMENT_LIGHT,
  GLAZE,
  HALO_OF,
  type GoldmendLook,
  type HaloKind,
} from "./goldmend-look";
import { fashionCut } from "./fashion-fits";
import {
  bandFront,
  browLine,
  headSpan,
  skullTop,
  wrapBand,
  wrapBandLine,
} from "./head-fit";
import {
  DESIGNS,
  backUnder,
  torso,
  type Design,
  type Kit,
} from "./modern-designs";
import { cutBox } from "./rare-fashion";

/**
 * Goldmend (Mythical, first pass for the proposal): glazed porcelain armour
 * mended with gold, the element's light in every seam.
 *
 *  - Stage I, Cracked: a porcelain cuirass with gold-mended seams and an
 *    element heart seal at the collar, a porcelain circlet worn on the head
 *    with the element's gem at the brow, and the element's halo floating
 *    over the head (a ring of light, never a hat: it does not touch it).
 *  - Stage II, Mended: a porcelain aureole, a wheel behind the shoulders,
 *    mended with gold and studded with the element's light.
 *  - Stage III, Radiant: the aureole throws rays and the halo doubles.
 *
 * The costume is a modern design (`garment`, `backUnder`), so its back is
 * the same garment as its front; the stage pieces come from
 * `goldmendStageSvg`, called where the Void Knights' Awakening is.
 */
const r1 = (v: number) => +v.toFixed(1);

/** A deterministic random stream per champion and view. */
function seeded(key: string) {
  let h = 2166136261;
  for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return () => {
    h = (Math.imul(h ^ (h >>> 15), 2246822507) + 0x6d2b79f5) >>> 0;
    return h / 4294967296;
  };
}

/**
 * Mended seams across a box: cracks that start at its edge and wander in,
 * each a wide line of the element's light round a white-hot core between
 * dark edges (the element, not gold, so it reads at battle size on any
 * body; gold is the garment's edges, the circlet and the halo's bevel).
 */
function seams(
  k: Kit,
  light: string,
  hot: string,
  box: { x0: number; y0: number; x1: number; y1: number },
  n: number,
) {
  const r = seeded(`${k.id}:${k.side}:${k.back}:${box.x0}`);
  let glow = "",
    gold = "";
  for (let i = 0; i < n; i++) {
    const fromLeft = i % 2 === 0;
    let x = fromLeft ? box.x0 - 2 : box.x1 + 2,
      y = box.y0 + (box.y1 - box.y0) * (0.15 + r() * 0.7);
    let d = `M${r1(x)} ${r1(y)}`;
    const steps = 3 + Math.floor(r() * 2);
    for (let s = 0; s < steps; s++) {
      x += (fromLeft ? 1 : -1) * (4 + r() * 6);
      y += (r() - 0.5) * 9;
      d += `L${r1(x)} ${r1(y)}`;
    }
    glow += `<path d="${d}" fill="none" stroke="#000000" stroke-width="5.8" stroke-opacity=".38" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${light}" stroke-width="4.4" stroke-opacity=".9" stroke-linecap="round" stroke-linejoin="round"/>`;
    gold += `<path d="${d}" fill="none" stroke="${hot}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  return k.lume("pulse", glow, 2, light) + gold;
}

/** The glaze's sheen: light on the upper left of a piece, shade low right. */
const sheen = (k: Kit) =>
  k.path(
    `M${k.L - 2} ${k.B - 7}Q${k.C} ${k.B - 1} ${k.R + 2} ${k.B - 9}L${k.R + 2} ${k.B + 6}L${k.L - 2} ${k.B + 6}Z`,
    GLAZE.shade,
    "none",
    0,
  ) +
  k.path(
    `M${k.L + 3} ${k.T + 4}Q${k.C - k.W * 0.2} ${k.T + 1} ${k.C + k.W * 0.1} ${k.T + 5}`,
    "none",
    "#ffffff",
    2.6,
  ) +
  k.path(
    `M${k.R - 2} ${k.T + 8}Q${k.R - 4} ${k.B - 4} ${k.C} ${k.B + 1}`,
    "none",
    GLAZE.shade,
    3,
  );

/** The heart seal at the collar: porcelain in a gold ring round the element's gem. */
function heartSeal(k: Kit, light: string, hot: string) {
  const x = k.C + k.side * 5,
    y = k.T + 6;
  return (
    k.circle(x, y, 5.6, GLAZE.white, k.ink, 0.9) +
    k.circle(x, y, 4.4, "none", GLAZE.gilt, 1.3) +
    k.lume("pulse", k.circle(x, y, 2.6, light, GLAZE.giltDark, 0.5), 1, light) +
    k.lume("twinkle", k.circle(x - 0.9, y - 1, 0.8, hot, "none", 0), 7, hot)
  );
}

/** The porcelain circlet, worn on the head round its widest band, its gem at the brow. */
function circlet(k: Kit, light: string, hot: string) {
  const top = skullTop(k),
    brow = browLine(k);
  const y = top + (brow - top) * 0.42,
    h = 4.2;
  const band =
    wrapBand(k, y, h, GLAZE.gilt, k.ink, 0.8) +
    k.path(wrapBandLine(k, y, h, 0.5, 1.5), "none", GLAZE.white, 1.4) +
    k.path(wrapBandLine(k, y, h, 0.85, 1.5), "none", GLAZE.giltDark, 0.7);
  if (k.back) return band;
  const [gx, gy] = bandFront(k, y, h);
  const gem =
    k.path(
      `M${gx} ${gy - 4.6}L${gx + 3.2} ${gy}L${gx} ${gy + 3.4}L${gx - 3.2} ${gy}Z`,
      light,
      GLAZE.giltDark,
      0.7,
    ) + k.circle(gx - 0.8, gy - 1.4, 0.7, hot, "none", 0);
  return band + k.lume("pulse", gem, 3, light);
}

/** Where a champion's halo floats, and how wide it is, in this view. */
function haloPlace(k: Kit, look: GoldmendLook) {
  if (look.halo) {
    const [a, b] = headSpan(k, look.halo.y);
    return {
      x: (a + b) / 2,
      y: look.halo.y,
      r: look.halo.r,
      through: !!look.halo.through,
    };
  }
  const top = skullTop(k);
  const [a, b] = headSpan(k, top + 10);
  return {
    x: (a + b) / 2,
    y: top - 9,
    r: Math.min(24, (b - a) * 0.34),
    through: false,
  };
}

/** The halo's ring: a soft glow, a gold band and a white-hot core. */
function ring(
  k: Kit,
  x: number,
  y: number,
  rx: number,
  light: string,
  hot: string,
  half?: "far" | "near",
) {
  const ry = rx * 0.3;
  // A half ring (far half behind a hood's tip, near half in front of it).
  const d =
    half === "far"
      ? `M${r1(x - rx)} ${r1(y)}A${r1(rx)} ${r1(ry)} 0 0 1 ${r1(x + rx)} ${r1(y)}`
      : half === "near"
        ? `M${r1(x + rx)} ${r1(y)}A${r1(rx)} ${r1(ry)} 0 0 1 ${r1(x - rx)} ${r1(y)}`
        : `M${r1(x - rx)} ${r1(y)}A${r1(rx)} ${r1(ry)} 0 1 1 ${r1(x + rx)} ${r1(y)}A${r1(rx)} ${r1(ry)} 0 1 1 ${r1(x - rx)} ${r1(y)}Z`;
  return (
    `<path d="${d}" fill="none" stroke="${light}" stroke-width="8" stroke-opacity=".55" stroke-linecap="round"/>` +
    `<path d="${d}" fill="none" stroke="${GLAZE.giltDark}" stroke-width="3.6" stroke-linecap="round"/>` +
    `<path d="${d}" fill="none" stroke="${light}" stroke-width="2.4" stroke-linecap="round"/>` +
    `<path d="${d}" fill="none" stroke="${hot}" stroke-width="0.9" stroke-linecap="round"/>`
  );
}

/** The element's marks on the halo, round its ring (above it: its far side rises behind). */
function haloMarks(
  kind: HaloKind,
  x: number,
  y: number,
  rx: number,
  light: string,
  hot: string,
  ink: string,
) {
  const ry = rx * 0.3;
  const at = (a: number) =>
    [x + Math.cos(a) * rx, y + Math.sin(a) * ry] as const;
  const out: string[] = [];
  const n = kind === "rays" ? 9 : kind === "stones" ? 5 : 6;
  for (let i = 0; i < n; i++) {
    // Spread over the visible ring, upper half a little denser.
    const a = Math.PI + (i / (n - 1)) * Math.PI * 1 - 0 + (i % 2 ? 0 : 0);
    const [px, py] = at(a + (kind === "stones" ? 0 : 0));
    const s = 5;
    switch (kind) {
      case "bolts":
        out.push(
          `<path d="M${r1(px + 0.6)} ${r1(py - 0.5)}L${r1(px - 1.8)} ${r1(py - s * 1.3)}L${r1(px + 0.2)} ${r1(py - s * 1.3)}L${r1(px - 1.2)} ${r1(py - s * 2.6)}L${r1(px + 2.4)} ${r1(py - s)}L${r1(px + 0.4)} ${r1(py - s)}Z" fill="${light}" stroke="${ink}" stroke-width="0.9" stroke-linejoin="round"/>`,
        );
        break;
      case "rays":
        out.push(
          `<path d="M${r1(px)} ${r1(py - 1)}L${r1(px)} ${r1(py - s * 2.4)}" stroke="${light}" stroke-width="2.4" stroke-opacity=".5" stroke-linecap="round"/><path d="M${r1(px)} ${r1(py - 1)}L${r1(px)} ${r1(py - s * 2.4)}" stroke="${hot}" stroke-width="1" stroke-linecap="round"/>`,
        );
        break;
      case "stones":
        out.push(
          `<path d="M${r1(px - s)} ${r1(py - 1.2)}L${r1(px - s * 0.7)} ${r1(py - s * 1.5)}L${r1(px + s * 0.2)} ${r1(py - s * 2)}L${r1(px + s)} ${r1(py - s * 1.1)}L${r1(px + s * 0.8)} ${r1(py - 0.8)}Z" fill="${light}" stroke="${ink}" stroke-width="0.8" stroke-linejoin="round"/>` +
            `<path d="M${r1(px - s * 0.7)} ${r1(py - s * 1.5)}L${r1(px + s * 0.1)} ${r1(py - s * 0.9)}L${r1(px + s)} ${r1(py - s * 1.1)}M${r1(px + s * 0.1)} ${r1(py - s * 0.9)}L${r1(px + s * 0.2)} ${r1(py - s * 2)}" fill="none" stroke="${hot}" stroke-width="0.9"/>`,
        );
        break;
      case "crescent": {
        const c = `M${r1(px - s * 0.4)} ${r1(py - s * 2.2)}A${r1(s * 1.1)} ${r1(s * 1.1)} 0 1 0 ${r1(px + s * 0.9)} ${r1(py - 0.4)}A${r1(s * 0.85)} ${r1(s * 0.85)} 0 1 1 ${r1(px - s * 0.4)} ${r1(py - s * 2.2)}Z`;
        out.push(
          `<path d="${c}" fill="${hot}" stroke="${light}" stroke-width="0.9"/>`,
        );
        break;
      }
      default:
        out.push(
          `<circle cx="${r1(px)}" cy="${r1(py - 1.5)}" r="1.4" fill="${hot}" stroke="${light}" stroke-width="0.8"/>`,
        );
    }
  }
  return out.join("");
}

/** The halo, on the head-top layer; un-widened in profile like a hat. */
function halo(k: Kit, look: GoldmendLook, stage: number) {
  const { light, hot } = ELEMENT_LIGHT[look.element];
  const p = haloPlace(k, look);
  const kind = HALO_OF[look.element];
  const outer = stage >= 3 ? ring(k, p.x, p.y - 3, p.r * 1.32, light, hot) : "";
  const body = p.through
    ? // Round a tall tip: the far half behind it, the near half in front.
      ring(k, p.x, p.y, p.r, light, hot, "far") +
      haloMarks(kind, p.x, p.y, p.r, light, hot, k.ink) +
      ring(k, p.x, p.y, p.r, light, hot, "near")
    : ring(k, p.x, p.y, p.r, light, hot) +
      haloMarks(kind, p.x, p.y, p.r, light, hot, k.ink);
  const svg = k.lume("pulse", outer + body, 4, light);
  const m = 1 / PROFILE_HEAD_WIDTH;
  return k.side
    ? `<g data-halo="1" transform="matrix(${+m.toFixed(5)} 0 0 1 ${+(100 - 100 * m).toFixed(3)} 0)">${svg}</g>`
    : `<g data-halo="1">${svg}</g>`;
}

/** Terradon's sprout, re-fired in porcelain: a gold-mended stem, two leaves and a lit bud. */
function porcelainSprout(k: Kit, light: string, hot: string) {
  const x = k.hx,
    y = Math.max(k.ht, 16);
  return (
    k.path(
      `M${x} ${y + 4}Q${x - 1} ${y - 6} ${x + 1} ${y - 12}`,
      "none",
      k.ink,
      3.4,
    ) +
    k.path(
      `M${x} ${y + 4}Q${x - 1} ${y - 6} ${x + 1} ${y - 12}`,
      "none",
      GLAZE.white,
      2,
    ) +
    k.path(
      `M${x} ${y - 6}Q${x - 12} ${y - 14} ${x - 15} ${y - 5}Q${x - 7} ${y - 1} ${x} ${y - 6}Z`,
      GLAZE.white,
      k.ink,
      0.9,
    ) +
    k.path(
      `M${x + 1} ${y - 8}Q${x + 13} ${y - 18} ${x + 16} ${y - 9}Q${x + 8} ${y - 3} ${x + 1} ${y - 8}Z`,
      GLAZE.white,
      k.ink,
      0.9,
    ) +
    k.path(
      `M${x - 13} ${y - 6}L${x - 7} ${y - 8}L${x - 4} ${y - 6}`,
      "none",
      GLAZE.gilt,
      0.9,
    ) +
    k.path(
      `M${x + 14} ${y - 10}L${x + 8} ${y - 11}L${x + 5} ${y - 9}`,
      "none",
      GLAZE.gilt,
      0.9,
    ) +
    k.lume(
      "pulse",
      k.circle(x + 1, y - 14, 3, light, GLAZE.giltDark, 0.6) +
        k.circle(x + 0.2, y - 15, 0.9, hot, "none", 0),
      5,
      light,
    )
  );
}

/** One champion's Stage I costume: the cuirass (front and side), its back, and the circlet. */
function goldmendDesign(id: CharacterId): Design {
  return (k) => {
    const look = GOLDMEND_LOOK[id];
    if (!look) return;
    const { light, hot } = ELEMENT_LIGHT[look.element];
    const box = { x0: k.L, y0: k.T, x1: k.R, y1: k.B };
    if (k.back)
      backUnder(k, GLAZE.white, sheen(k) + seams(k, light, hot, box, 4));
    else
      k.put(
        "body",
        torso(k, GLAZE.white, sheen(k) + seams(k, light, hot, box, 3)) +
          heartSeal(k, light, hot),
      );
    const head =
      (id === "terradon" ? porcelainSprout(k, light, hot) : "") +
      circlet(k, light, hot);
    k.put("flame", head);
  };
}

Object.assign(
  (DESIGNS.goldmend ??= {}),
  Object.fromEntries(
    (Object.keys(GOLDMEND_LOOK) as CharacterId[]).map((id) => [
      id,
      goldmendDesign(id),
    ]),
  ),
);

/**
 * Mended wings: ceramic plates fanning from the shoulder blades like a
 * porcelain fan, each edged in gold with the element's light along its seam
 * (Stage II: three a side; Stage III: five, longer, their tips lit). Broad
 * round tiles, never blades (the Void Knights' Stage III is a fan of swords)
 * and never feathers.
 */
function wings(k: Kit, light: string, hot: string, stage: number) {
  const n = stage >= 3 ? 5 : 3,
    len = stage >= 3 ? 60 : 52;
  const plate = (
    bx: number,
    by: number,
    s: number,
    deg: number,
    l: number,
    i: number,
  ) => {
    const a = (deg * Math.PI) / 180;
    const dx = Math.cos(a) * s,
      dy = -Math.sin(a);
    // Perpendicular, for the plate's width.
    const px = -dy * s,
      py = dx * s;
    const w = 9;
    // A ceramic plate: a broad tile with a round tip, its glazed face, its
    // fired thickness showing as a darker band along the lower edge, a gold
    // rim and the element's light down its seam. Never a feather or a blade.
    const P = (u: number, v: number) =>
      `${r1(bx + dx * u + px * v)} ${r1(by + dy * u + py * v)}`;
    const d = `M${P(0, -w * 0.5)}L${P(l - w, -w)}A${r1(w)} ${r1(w)} 0 0 ${s > 0 ? 1 : 0} ${P(l - w, w)}L${P(0, w * 0.5)}Z`;
    const edge = `M${P(2, w * 0.25)}L${P(l - w, w * 0.62)}A${r1(w * 0.62)} ${r1(w * 0.62)} 0 0 ${s > 0 ? 1 : 0} ${P(l - w * 0.6, w * 0.1)}`;
    const seam = `M${P(5, 0)}L${P(l * 0.5, -1.5)}L${P(l - w * 0.6, 0.5)}`;
    return (
      k.path(d, GLAZE.white, k.ink, 1.2) +
      `<path d="${edge}" fill="none" stroke="${GLAZE.shade}" stroke-width="3.2" stroke-linecap="round"/>` +
      `<path d="${d}" fill="none" stroke="${GLAZE.gilt}" stroke-width="1" transform="translate(0 0)"/>` +
      `<path d="${seam}" fill="none" stroke="#000000" stroke-width="5" stroke-opacity=".38" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="${seam}" fill="none" stroke="${light}" stroke-width="3.6" stroke-opacity=".9" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="${seam}" fill="none" stroke="${hot}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>` +
      (stage >= 3
        ? k.lume(
            "twinkle",
            k.circle(bx + dx * (l - w), by + dy * (l - w), 1.6, hot, "none", 0),
            i,
            light,
          )
        : "")
    );
  };
  const fan = (bx: number, by: number, s: number, from: number, to: number) => {
    let svg = "";
    for (let i = n - 1; i >= 0; i--) {
      const deg = from + ((to - from) * i) / (n - 1);
      svg += plate(
        bx,
        by,
        s,
        deg,
        len * (1 - Math.abs(i - (n - 1) / 2) * 0.08),
        i,
      );
    }
    return svg;
  };
  const y = k.T + 3;
  // Out past the big head from the front: the chibi head hides what rises behind it.
  const [lo, hi] = stage >= 3 ? [-30, 64] : [-24, 50];
  if (k.side)
    return fan(k.C - k.side * k.W * 0.55, y, -k.side, lo + 14, hi + 20);
  return (
    fan(k.C - (k.back ? 4 : k.W * 0.5), y, -1, lo, hi) +
    fan(k.C + (k.back ? 4 : k.W * 0.5), y, 1, lo, hi)
  );
}

/** A kit for the stage pieces, the same measurements a modern costume uses. */
function stageKit(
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
    star: () => "",
  };
}

/**
 * Where a champion's halo floats in this view, in the head layer's own
 * coordinates (before the profile widening), and its half-width: what the
 * effects pass to the rig's `mount` so a moment lights the halo the fighter
 * wears rather than drawing a second one (goldmend-fx.ts).
 */
export function haloAnchor(
  id: CharacterId,
  dir: Facing,
  head: { cx: number; top: number },
) {
  const look = GOLDMEND_LOOK[id];
  if (!look) return undefined;
  const p = haloPlace(stageKit(id, dir, head, []), look);
  const m = 1 / PROFILE_HEAD_WIDTH;
  return {
    x: dir === "left" || dir === "right" ? 100 + (p.x - 100) * m : p.x,
    y: p.y,
    r: p.r,
  };
}

/** The pieces a Goldmend wears at an Awakening stage, by rig part. */
export function goldmendStageSvg(
  id: CharacterId,
  stage: number,
  dir: Facing,
  head: { cx: number; top: number },
): [CreaturePart, string][] {
  const look = GOLDMEND_LOOK[id];
  if (!look) return [];
  const out: [CreaturePart, string][] = [];
  const k = stageKit(id, dir, head, out);
  const { light, hot } = ELEMENT_LIGHT[look.element];
  out.push(["flame", halo(k, look, stage)]);
  if (stage >= 2) out.push(["wings", wings(k, light, hot, stage)]);
  return out;
}
