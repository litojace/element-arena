import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import { fashionCut } from "./fashion-fits";
import { GLAZE } from "./goldmend-look";
import { r1 } from "./goldmend-kit";
import type { Kit } from "./modern-designs";

/**
 * Ornament on the Goldmend cuirass, to make up for the cracks taken off
 * (owner, 15 Dec: "bỏ vết nứt thì áo quần của tướng nhìn đơn giản quá.
 * thiết kế thêm họa tiết bù lại"). PROPOSAL: three directions for the owner
 * to pick from (docs/goldmend/motifs/); none is drawn until one is chosen
 * (`setGoldmendMotif`, the review script's MOTIF).
 *
 * Every motif is laid inside the champion's own garment cut for the view
 * (fashion-fits.ts, the cut the cuirass is clipped to), placed by that
 * outline inset: so it follows the same edge in front, side and back, and
 * the back is the same garment. Stage III adds to Stage I.
 *
 *  - filigree: gold only. An embossed gilt border inside the edge, a row of
 *    gilt dots, volutes either side of the heart seal and at the hem; III a
 *    beaded medallion round the seal, volutes up the sides, glints.
 *  - painted: blue-and-white porcelain painted in the champion's element
 *    colour (one element, one colour): a wave-scroll band at the hem between
 *    two fine lines, a lotus on the chest; III gilt-lined lotus, gilt dots
 *    between the waves, clouds at the shoulders.
 *  - cloisonne: a petal collar of gold wire round the neck, its cells
 *    enamelled in the element's light, a scalloped gilt hem; III a second
 *    row of petals, beads at their tips, glints.
 */
export type GoldmendMotif = "filigree" | "painted" | "cloisonne";

let motif: GoldmendMotif | null = null;
/** Which direction is drawn (proposal review); null draws none. */
export function setGoldmendMotif(next: GoldmendMotif | null) {
  motif = next;
}

type Pt = { x: number; y: number };

/** The cut's outline as points (M, L, H, V, Q and Z, absolute), moved to `bx`. */
export function cutPoints(d: string, bx: number): Pt[] {
  const pts: Pt[] = [];
  let cur: Pt = { x: 0, y: 0 };
  for (const [, cmd, args] of d.matchAll(/([MLQHVZ])([^MLQHVZ]*)/gi)) {
    const n = (args.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    const C = cmd.toUpperCase();
    if (C === "M" || C === "L") cur = { x: n[0], y: n[1] };
    else if (C === "H") cur = { x: n[0], y: cur.y };
    else if (C === "V") cur = { x: cur.x, y: n[0] };
    else if (C === "Q") {
      const [qx, qy, x, y] = n;
      for (let i = 1; i < 6; i++) {
        const t = i / 6,
          u = 1 - t;
        pts.push({
          x: u * u * cur.x + 2 * u * t * qx + t * t * x,
          y: u * u * cur.y + 2 * u * t * qy + t * t * y,
        });
      }
      cur = { x, y };
    } else continue;
    pts.push(cur);
  }
  return pts.map((p) => ({ x: p.x + bx, y: p.y }));
}

/** The outline moved `d` inward at every corner (along the corner's bisector). */
export function inset(pts: Pt[], d: number): Pt[] {
  const n = pts.length;
  let area = 0;
  for (let i = 0; i < n; i++) {
    const a = pts[i],
      b = pts[(i + 1) % n];
    area += a.x * b.y - b.x * a.y;
  }
  const s = area > 0 ? 1 : -1;
  const normal = (a: Pt, b: Pt) => {
    const dx = b.x - a.x,
      dy = b.y - a.y,
      l = Math.hypot(dx, dy) || 1;
    return { x: (-dy / l) * s, y: (dx / l) * s };
  };
  return pts.map((p, i) => {
    const n0 = normal(pts[(i - 1 + n) % n], p),
      n1 = normal(p, pts[(i + 1) % n]);
    const mx = n0.x + n1.x,
      my = n0.y + n1.y,
      l = Math.hypot(mx, my) || 1;
    const cos = Math.max(0.5, (mx / l) * n1.x + (my / l) * n1.y);
    return { x: p.x + (mx / l) * (d / cos), y: p.y + (my / l) * (d / cos) };
  });
}

/** Points every `step` along the closed outline, each with its direction. */
function along(pts: Pt[], step: number) {
  const out: (Pt & { a: number })[] = [];
  let carry = step / 2;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i],
      b = pts[(i + 1) % pts.length];
    const l = Math.hypot(b.x - a.x, b.y - a.y);
    const ang = Math.atan2(b.y - a.y, b.x - a.x);
    for (let t = carry; t < l; t += step)
      out.push({
        x: a.x + ((b.x - a.x) * t) / l,
        y: a.y + ((b.y - a.y) * t) / l,
        a: ang,
      });
    carry = (((carry - l) % step) + step) % step;
  }
  return out;
}

const poly = (pts: Pt[]) =>
  `M${pts.map((p) => `${r1(p.x)} ${r1(p.y)}`).join("L")}Z`;

/** Mix two #rrggbb colours (t = 0 keeps a). */
function mix(a: string, b: string, t: number) {
  const c = (h: string, i: number) =>
    parseInt(h.slice(1 + 2 * i, 3 + 2 * i), 16);
  return `#${[0, 1, 2]
    .map((i) =>
      Math.round(c(a, i) + (c(b, i) - c(a, i)) * t)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

/** A volute (an S-curl of filigree) at x, y, mirrored by `flip`, scale `s`. */
const volute = (x: number, y: number, s: number, flip: number, rot = 0) =>
  `<path transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)}) scale(${r1(flip * s)} ${r1(s)})" d="M0 0C1.5 -2.6 5 -2.8 6 -0.6C6.8 1.2 5 2.4 3.8 1.4C3 0.7 3.6 -0.4 4.4 -0.2M0 0C-1.2 2.2 -3.6 3 -5.2 2"/>`;

/** One element's colours, from the element tokens (goldmend-look.ts ELEMENT_LIGHT). */
type Light = { light: string; hot: string };

/** The ornament for a champion's cuirass in one view at a stage, clipped to its cut. */
export function goldmendMotifSvg(
  id: CharacterId,
  dir: Facing,
  stage: number,
  k: Kit,
  el: Light,
): string {
  if (!motif) return "";
  const side = k.side,
    bx = 100 + side * 7;
  const cut = fashionCut(id, dir, "wayfarer");
  const edge = cutPoints(cut, bx);
  const midY = (k.T + k.B) / 2;
  // The heart seal (front, side) or the back's twin rosette.
  const seal = k.back
    ? { x: k.C, y: k.T + 9 }
    : { x: k.C + side * 5, y: k.T + 6 };
  const ink = GLAZE.ink;
  const g = (sw: number, color: string, svg: string, cap = "round") =>
    `<g fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="${cap}" stroke-linejoin="round">${svg}</g>`;
  /** Gilt wire: a dark bevel under a gold line, the gold's light on it. */
  const gilt = (svg: string, sw = 1) =>
    g(sw + 0.8, GLAZE.giltDark, svg) + g(sw, GLAZE.gilt, svg);
  const dot = (p: Pt, r: number, fill: string) =>
    `<circle cx="${r1(p.x)}" cy="${r1(p.y)}" r="${r}" fill="${fill}" stroke="${GLAZE.giltDark}" stroke-width=".35"/>`;
  const glint = (p: Pt, r: number, i: number) =>
    k.lume(
      "twinkle",
      k.path(k.star(p.x, p.y, r, 4, 0.28), "#ffffff", "none", 0),
      i,
      el.hot,
    );
  /** The hem: the inset outline's points in the lower part. */
  const hem = (d: number, step: number) =>
    along(inset(edge, d), step).filter((p) => p.y > midY + 3);
  /** The bottom middle of the inset outline (the hem's centre). */
  const hemMid = (d: number) =>
    hem(d, 1).reduce(
      (b, p) => (Math.abs(p.x - k.C) < Math.abs(b.x - k.C) ? p : b),
      { x: k.C, y: k.B, a: 0 },
    );
  const rich = stage >= 3;
  let art = "";

  if (motif === "filigree") {
    // An embossed gilt line inside the gold edge, a row of gilt dots inside it.
    art += gilt(`<path d="${poly(inset(edge, 4))}"/>`, 0.9);
    art += along(inset(edge, 6.6), rich ? 3.4 : 4.6)
      .map((p) => dot(p, rich ? 0.75 : 0.65, GLAZE.gilt))
      .join("");
    // Volutes either side of the seal (the rosette's on the back).
    const fl = [-1, 1]
      .map((f) => volute(seal.x + f * 7, seal.y + 3, 1.15, f, f * 18))
      .join("");
    art += gilt(fl, 0.9);
    if (k.back)
      art +=
        k.circle(seal.x, seal.y, 3.2, GLAZE.gilt, GLAZE.giltDark, 0.6) +
        k.circle(seal.x, seal.y, 1.3, el.light, GLAZE.giltDark, 0.4);
    // Mid-chest (mid-back), where the head never hides it: a quatrefoil of
    // four mirrored gilt loops round a bead of the element's light (mirror
    // symmetric on purpose: four curls turning one way read as a pinwheel).
    const mx = k.C + side * 3,
      my = midY + 1;
    const loop = (a: number) =>
      `<path transform="translate(${r1(mx)} ${r1(my)}) rotate(${a})" d="M0 -1.6C-2.4 -3.2 -2 -6.2 0 -6.4C2 -6.2 2.4 -3.2 0 -1.6Z"/>`;
    art += gilt([0, 90, 180, 270].map(loop).join(""), 0.8);
    art += dot({ x: mx, y: my }, 1.4, el.light);
    // The hem's centre: a palmette of three volutes.
    const h = hemMid(9);
    art += gilt(
      volute(h.x - 1, h.y - 1, 1, -1, -70) +
        volute(h.x + 1, h.y - 1, 1, 1, 70) +
        `<path d="M${r1(h.x)} ${r1(h.y + 1)}V${r1(h.y - 6)}"/>`,
      0.85,
    );
    if (rich) {
      // A beaded medallion round the seal, volutes up both sides, glints.
      art += Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2;
        return dot(
          { x: seal.x + Math.cos(a) * 8.2, y: seal.y + Math.sin(a) * 8.2 },
          0.8,
          GLAZE.gilt,
        );
      }).join("");
      const sides = along(inset(edge, 10), 1).filter(
        (p) => Math.abs(p.y - (midY + 2)) < 0.6,
      );
      art += gilt(
        sides
          .map((p) =>
            volute(p.x, p.y, 1, p.x < k.C ? 1 : -1, p.x < k.C ? -60 : 60),
          )
          .join(""),
        0.8,
      );
      art +=
        glint({ x: seal.x - 6, y: seal.y + 7 }, 2.2, 3) +
        glint({ x: h.x + 5, y: h.y - 4 }, 1.8, 6);
    }
  } else if (motif === "painted") {
    const paint = mix(el.light, ink, 0.55),
      wash = mix(el.light, "#ffffff", 0.55);
    // Two fine painted lines framing a band of wave scrolls at the hem.
    const inner = inset(edge, 3.2),
      outer = inset(edge, 10.5);
    art += g(
      0.7,
      paint,
      `<path d="${poly(inner)}"/><path d="${poly(outer)}"/>`,
    );
    art += g(
      0.9,
      paint,
      hem(6.8, 6)
        .filter((p) => p.y > midY + 5)
        .map(
          (p) =>
            `<path transform="translate(${r1(p.x)} ${r1(p.y)}) rotate(${r1((p.a * 180) / Math.PI)}) scale(1.25)" d="M-2.6 1.2C-2.6 -1.6 1.4 -2.2 1.6 0.2C1.7 1.4 0.2 1.6 -0.2 0.8"/>`,
        )
        .join(""),
    );
    // A lotus under the seal (front, side), in the middle of the back.
    const lx = k.C + side * 3,
      ly = midY + 4;
    const petal = (a: number, l: number) =>
      `<path transform="translate(${r1(lx)} ${r1(ly)}) rotate(${a})" d="M0 0C-2.4 -${r1(l * 0.4)} -1.8 -${r1(l * 0.85)} 0 -${l}C1.8 -${r1(l * 0.85)} 2.4 -${r1(l * 0.4)} 0 0Z"/>`;
    const lotus = [-60, -30, 0, 30, 60]
      .map((a) => petal(a, a ? 7 : 8.6))
      .join("");
    art += `<g fill="${rich ? wash : "none"}" stroke="${paint}" stroke-width="1" stroke-linejoin="round">${lotus}</g>`;
    art += g(
      1,
      paint,
      `<path d="M${r1(lx - 9)} ${r1(ly + 1.5)}Q${r1(lx)} ${r1(ly + 5)} ${r1(lx + 9)} ${r1(ly + 1.5)}"/>`,
    );
    if (rich) {
      art += gilt(lotus, 0.5);
      art += hem(6.8, 5.2)
        .filter((p) => p.y > midY + 5)
        .map((p) =>
          dot(
            {
              x: p.x + Math.cos(p.a) * 2.6,
              y: p.y + Math.sin(p.a) * 2.6 - 3.4,
            },
            0.6,
            GLAZE.gilt,
          ),
        )
        .join("");
      // Clouds at the shoulders.
      const cloud = (x: number, y: number, f: number) =>
        `<path transform="translate(${r1(x)} ${r1(y)}) scale(${f} 1)" d="M-4 1C-5 -1 -3 -2.4 -1.6 -1.4C-1.2 -3.4 1.8 -3.4 2.2 -1.2C3.8 -1.8 5 0.4 3.6 1.4Z"/>`;
      const sh = k.side
        ? [{ x: k.C - side * (k.W - 7), f: -side }]
        : [-1, 1].map((f) => ({ x: k.C + f * (k.W - 7), f }));
      art += `<g fill="${wash}" stroke="${paint}" stroke-width=".8">${sh.map((s) => cloud(s.x, k.T + 9, s.f)).join("")}</g>`;
      art += glint({ x: lx + 6, y: ly - 6 }, 2, 4);
    }
  } else if (motif === "cloisonne") {
    const enamel = el.light,
      enamel2 = mix(el.light, "#ffffff", 0.45);
    // The collar: petals hanging round the neck, gold wire round each cell.
    const cx = k.back ? k.C : k.C + side * 3,
      cy = k.T + 4;
    const row = (
      r: number,
      l: number,
      n: number,
      span: number,
      fill: string,
      off = 0,
    ) =>
      Array.from({ length: n }, (_, i) => {
        const a =
          Math.PI / 2 +
          (i - (n - 1) / 2 + off) * (span / (n - 1)) -
          side * 0.35;
        const x = cx + Math.cos(a) * r,
          y = cy + Math.sin(a) * r;
        const deg = (a * 180) / Math.PI - 90;
        return {
          tip: { x: cx + Math.cos(a) * (r + l), y: cy + Math.sin(a) * (r + l) },
          svg: `<path transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(deg)})" fill="${fill}" d="M-3.2 0C-3.4 ${r1(l * 0.6)} -1.2 ${r1(l * 0.95)} 0 ${l}C1.2 ${r1(l * 0.95)} 3.4 ${r1(l * 0.6)} 3.2 0Z"/>`,
        };
      });
    const span = k.side ? 1.7 : 2.3;
    const outerRow = rich ? row(11, 8, 9, span, enamel2, 0) : [];
    const innerRow = row(3.5, 9, 7, span, enamel);
    const cells = (rs: typeof innerRow) => rs.map((p) => p.svg).join("");
    /** Enamel cells inside gold wire (the wire over the enamel's edge). */
    const wired = (svg: string) =>
      `<g stroke="${GLAZE.giltDark}" stroke-width="1.6" stroke-linejoin="round">${svg}</g><g stroke="${GLAZE.gilt}" stroke-width=".8" stroke-linejoin="round">${svg}</g>`;
    art += wired(cells(outerRow)) + wired(cells(innerRow));
    if (rich) art += outerRow.map((p) => dot(p.tip, 0.75, GLAZE.gilt)).join("");
    // A scalloped gilt hem.
    art += gilt(
      hem(4.5, 4)
        .filter((p) => p.y > midY + 5)
        .map(
          (p) =>
            `<path transform="translate(${r1(p.x)} ${r1(p.y)}) rotate(${r1((p.a * 180) / Math.PI)})" d="M-2 0A2 2 0 0 0 2 0"/>`,
        )
        .join(""),
      0.8,
    );
    if (rich)
      art +=
        glint({ x: cx - 9, y: cy + 17 }, 2.2, 2) +
        glint({ x: cx + 12, y: cy + 15 }, 1.6, 5);
  }
  if (!art) return "";
  const clipId = `gm-motif-${id}-${dir}-${stage}`;
  return `<defs><clipPath id="${clipId}"><path d="${cut}" transform="translate(${bx} 0)"/></clipPath></defs><g clip-path="url(#${clipId})">${art}</g>`;
}
