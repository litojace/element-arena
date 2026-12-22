import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import { ELEMENT_LIGHT, GLAZE, GOLDMEND_LOOK } from "./goldmend-look";
import { r1, stageKit } from "./goldmend-kit";
import type { Kit } from "./modern-designs";
import {
  boxOf,
  feather,
  gem,
  goldBand,
  halo,
  type HeadCtx,
  type HeadPieces,
  type Rect,
} from "./goldmend-head-kit";
import {
  bandFront,
  browLine,
  headSpan,
  layerX,
  onWrapBand,
  skullTop,
} from "./head-fit";

/**
 * Each Goldmend champion's own head piece (pass 3 of
 * docs/goldmend/PROPOSAL.md), in place of the circlet they all shared. Where
 * the champion wears something of its own on its head (a crest, a yuzu, a
 * clip), that piece is re-made for the set in porcelain and gold, where it
 * sat, or replaced by a piece of Goldmend's own (Voltkit's goggles,
 * Coilemur's magnet, Halcyra's monocle, Tidefin's bandana: owner, 15 Dec); where its head-top is anatomy (Lumoth's forelock,
 * Astrabun's moon, Wombolder's pebble) or bare, it keeps it and wears an
 * angel's halo floating over the head, with its own mark on the halo.
 *
 * A re-made crest that moves on its own (Cindrake's flame, Terradon's
 * sapling, Sunbara's yuzu: ANIMATED_CRESTS) is marked data-crest, so it
 * stays on the crest's layer and moves as the crest did.
 */
type HeadDesign = (h: HeadCtx) => Partial<HeadPieces>;

/** The art of a layer without its wrapper's closing tag, for keeping it. */
const own = (h: HeadCtx) => h.own;
/** A piece that is the crest itself (it moves as the crest did). */
const crest = (svg: string) => `<g data-crest="1">${svg}</g>`;
/** The middle of a box. */
const mid = (b: Rect): [number, number] => [
  (b.x0 + b.x1) / 2,
  (b.y0 + b.y1) / 2,
];

/** A Goldmend head piece, marked so a test can find it (data-gm-piece). */
const piece = (name: string, svg: string) =>
  `<g data-gm-piece="${name}">${svg}</g>`;

/**
 * Voltkit's goggles gone for Goldmend's own piece (owner, 15 Dec: every base
 * accessory replaced, not re-made): a gold circlet on the brow with a
 * porcelain lightning bolt rising from its front, lit with its light.
 */
const boltCirclet: HeadDesign = ({ k, light, hot }) => {
  const top = skullTop(k),
    brow = browLine(k);
  const y = top + (brow - top) * 0.5,
    h = 3.6;
  /** A lightning bolt standing on (x, by), `s` tall. */
  const bolt = (x: number, by: number, s: number) => {
    const d = `M${r1(x - s * 0.2)} ${r1(by)}L${r1(x + s * 0.22)} ${r1(by - s * 0.5)}L${r1(x + s * 0.02)} ${r1(by - s * 0.5)}L${r1(x + s * 0.18)} ${r1(by - s)}L${r1(x - s * 0.24)} ${r1(by - s * 0.42)}L${r1(x - s * 0.04)} ${r1(by - s * 0.42)}Z`;
    return (
      // A gold bezel round an ink outline, the element's light inside, a
      // white-hot spine: it reads on a cream head (LEAD's review).
      k.path(d, "none", GLAZE.giltDark, 4.2) +
      k.path(d, "none", GLAZE.gilt, 3) +
      k.path(d, light, k.ink, 1.2) +
      k.lume("pulse", k.path(d, "none", light, 1.8), 2, light) +
      k.line(
        `M${r1(x - s * 0.02)} ${r1(by - s * 0.12)}L${r1(x + s * 0.1)} ${r1(by - s * 0.46)}M${r1(x + s * 0.04)} ${r1(by - s * 0.56)}L${r1(x + s * 0.12)} ${r1(by - s * 0.85)}`,
        hot,
        0.9,
      ) +
      k.circle(x, by + 1, 2.8, GLAZE.gilt, k.ink, 0.8) +
      k.circle(x - 0.6, by + 0.4, 0.9, hot, "none", 0)
    );
  };
  const crest = k.back
    ? ""
    : k.side
      ? bolt(...bandFront(k, y, h), 34)
      : bolt(...onWrapBand(k, y, h, 0), 40);
  return { flame: piece("bolt-circlet", goldBand(k, y, h) + crest) };
};

/** Cindrake's three-tongue crest, re-made as three gold and porcelain flame-feathers, tips lit. */
const flameFeathers: HeadDesign = ({ k, light, hot }) => {
  const top = skullTop(k);
  const [a, b] = headSpan(k, top + 4);
  const x = layerX(k, (a + b) / 2),
    y = top + 6;
  const tongues: [number, number, string][] = [
    [-0.5, 26, GLAZE.white],
    [0.5, 26, GLAZE.white],
    [0, 35, GLAZE.gilt],
  ];
  return {
    flame: crest(
      tongues
        .map(([t, len, fill]) =>
          feather(k, x + t * 8, y, -Math.PI / 2 + t * 0.9, len, 11, fill),
        )
        .join("") +
        tongues
          .map(([t, len]) => {
            const a2 = -Math.PI / 2 + t * 0.9;
            return k.lume(
              "pulse",
              k.circle(
                x + t * 8 + Math.cos(a2) * len,
                y + Math.sin(a2) * len,
                2.6,
                light,
                "none",
                0,
              ) +
                k.circle(
                  x + t * 8 + Math.cos(a2) * len,
                  y + Math.sin(a2) * len,
                  1,
                  hot,
                  "none",
                  0,
                ),
              1,
              light,
            );
          })
          .join(""),
    ),
  };
};

/**
 * Tidefin's bandana gone for Goldmend's own piece (owner, 15 Dec: every base
 * accessory replaced, not re-made): a gold circlet with a fount at its
 * front, a tall drop of its water light in a gold bezel with porcelain spray
 * curling out at its foot. Its near gill fronds lie over the band in
 * profile, as they grow from the side of the head (profileFaceOrder).
 */
const fountCirclet: HeadDesign = ({ k, light, hot }) => {
  const top = skullTop(k),
    brow = browLine(k);
  const y = top + (brow - top) * 0.4,
    h = 3.6;
  /** The fount standing on (x, by), `s` tall. */
  const fount = (x: number, by: number, s: number) => {
    const r = s * 0.28;
    const drop = `M${r1(x)} ${r1(by - s)}Q${r1(x + r * 1.3)} ${r1(by - r * 1.6)} ${r1(x + r)} ${r1(by - r * 0.9)}Q${r1(x + r * 0.8)} ${r1(by)} ${r1(x)} ${r1(by)}Q${r1(x - r * 0.8)} ${r1(by)} ${r1(x - r)} ${r1(by - r * 0.9)}Q${r1(x - r * 1.3)} ${r1(by - r * 1.6)} ${r1(x)} ${r1(by - s)}Z`;
    const spray = [-1, 1]
      .map(
        (d) =>
          `M${r1(x + d * r * 0.6)} ${r1(by - 1)}C${r1(x + d * r * 1.6)} ${r1(by - 1)} ${r1(x + d * r * 2.4)} ${r1(by - r * 1.2)} ${r1(x + d * r * 1.9)} ${r1(by - r * 1.9)}C${r1(x + d * r * 1.6)} ${r1(by - r * 2.2)} ${r1(x + d * r * 1.2)} ${r1(by - r * 1.8)} ${r1(x + d * r * 1.5)} ${r1(by - r * 1.4)}`,
      )
      .join("");
    return (
      k.line(spray, k.ink, 3.6) +
      k.line(spray, GLAZE.white, 2.2) +
      // A gold bezel round an ink outline, its water light inside.
      k.path(drop, "none", GLAZE.giltDark, 4.2) +
      k.path(drop, "none", GLAZE.gilt, 3) +
      k.path(drop, light, k.ink, 1.2) +
      k.lume("pulse", k.path(drop, "none", light, 1.8), 2, light) +
      k.circle(x - r * 0.35, by - r * 0.9, r * 0.28, hot, "none", 0) +
      k.circle(x, by + 1, 2.6, GLAZE.gilt, k.ink, 0.8)
    );
  };
  const crest = k.back
    ? ""
    : k.side
      ? fount(...bandFront(k, y, h), 15)
      : fount(...onWrapBand(k, y, h, 0), 18);
  return { flame: piece("fount-circlet", goldBand(k, y, h) + crest) };
};

/** Auralynx's forehead gem, re-made as a gold diadem with a tall porcelain-set gem. */
const diadem: HeadDesign = ({ k, light, hot, stage }) => {
  const top = skullTop(k),
    brow = browLine(k);
  const y = top + (brow - top) * 0.5,
    h = 3.4;
  const [gx, gy] = bandFront(k, y, h);
  // On the forehead: not seen from behind.
  const front = k.back
    ? ""
    : stage >= 2
      ? starCrown(k, gx, gy + 1, light, stage)
      : k.path(
          `M${gx - 7} ${gy + 1}L${gx} ${gy - 13}L${gx + 7} ${gy + 1}Z`,
          GLAZE.gilt,
          k.ink,
          0.9,
        ) + gem(k, gx, gy - 3, 4.2, light, hot);
  return { flame: goldBand(k, y, h) + front };
};

/**
 * Auralynx's crystal star crown (the owner's pick, 14 Dec, in place of a
 * mandorla): from Stage II the diadem's gem grows into a five-point crystal
 * star set in gold, rising from the band at `base`, a small star either
 * side; drawn with a heavy ink edge so it reads at battle size, all above
 * the band, clear of the eyes. At III it glows.
 */
const STAR = { r: 13, side: 0.45, apart: 17 };
function starCrown(
  k: Kit,
  x: number,
  base: number,
  light: string,
  stage: number,
) {
  const star = (cx: number, cy: number, r: number, ink: number) => {
    const pts: string[] = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        d = i % 2 ? r * 0.45 : r;
      pts.push(`${r1(cx + Math.cos(a) * d)} ${r1(cy + Math.sin(a) * d)}`);
    }
    const path = `M${pts.join("L")}Z`;
    return (
      k.path(path, "none", k.ink, ink) +
      k.path(path, GLAZE.white, GLAZE.gilt, ink * 0.45) +
      k.path(
        `M${r1(cx)} ${r1(cy - r * 0.32)}L${r1(cx + r * 0.22)} ${r1(cy)}L${r1(cx)} ${r1(cy + r * 0.32)}L${r1(cx - r * 0.22)} ${r1(cy)}Z`,
        light,
        "none",
        0,
      )
    );
  };
  const side = STAR.r * STAR.side;
  // In profile one small star shows, behind the big one on the band (the
  // other is round the far side of the head); in front, one each side.
  const beside = k.side ? [-k.side] : [-1, 1];
  const crown =
    beside
      .map((s) => star(x + s * STAR.apart, base - side * 0.8, side, 2.4))
      .join("") + star(x, base - STAR.r * 0.95, STAR.r, 3.4);
  const lit = stage >= 3 ? k.lume("pulse", crown, 3, light) : crown;
  return `<g data-goldmend-crown="1">${lit}</g>`;
}

/** Mystowl's forehead gem and crescent, re-made: a gold crescent cradling a porcelain-set gem. */
const crescentGem: HeadDesign = (h) => {
  const { k, light, hot } = h;
  // From Stage II a halo of gold stars floats between its horn tufts (the
  // oracle's own stars, from its wings' constellation).
  const stars = h.stage >= 2 ? halo(h, starMark(k), MYSTOWL_HALO) : {};
  // On the forehead: not seen from behind.
  if (k.back) return stars;
  const b = boxOf(h.own);
  const top = skullTop(k),
    brow = browLine(k);
  const [x, y] = b ? mid(b) : bandFront(k, top + (brow - top) * 0.5, 4);
  const arc = `M${x - 9} ${y - 3}Q${x} ${y + 8} ${x + 9} ${y - 3}`;
  return {
    ...stars,
    flame:
      k.line(arc, k.ink, 4.2) +
      k.line(arc, GLAZE.gilt, 2.6) +
      gem(k, x, y - 1, 3.6, light, hot),
  };
};

/**
 * Terradon's sapling, re-made: a porcelain stem whose two leaves have grown
 * into two little white feathers with gold quills (a cherub's wings in
 * miniature, from its own sprout, never wings on its back), its bud lit.
 */
const porcelainSprout: HeadDesign = ({ k, light, hot }) => {
  const x = k.hx,
    y = Math.max(k.ht, 16);
  const stem = `M${x} ${y + 4}Q${x - 1} ${y - 6} ${x + 1} ${y - 12}`;
  return {
    flame: crest(
      k.line(stem, k.ink, 3.4) +
        k.line(stem, GLAZE.white, 2) +
        feather(k, x, y - 7, Math.PI + 0.55, 21, 10, GLAZE.white) +
        feather(k, x + 1, y - 9, -0.6, 22, 10, GLAZE.white) +
        k.lume(
          "pulse",
          k.circle(x + 1, y - 14, 3, light, GLAZE.giltDark, 0.6) +
            k.circle(x + 0.2, y - 15, 0.9, hot, "none", 0),
          5,
          light,
        ),
    ),
  };
};

/** Duskveil's hood keeps its point: a gold crescent clasp at the brow and gold stitched stars. */
const starStitch: HeadDesign = ({ k, light }) => {
  const brow = browLine(k);
  const [x, y] = bandFront(k, brow - 12, 4);
  const star = (sx: number, sy: number, r: number) =>
    k.path(k.star(sx, sy, r, 4, 0.4), GLAZE.gilt, GLAZE.giltDark, 0.5);
  const stars = k.back
    ? star(k.C - 10, brow - 24, 4.6) + star(k.C + 9, brow - 8, 3.6)
    : star(x - 12 * (k.side || 1), y - 14, 3) +
      star(x + 14 * (k.side || 1), y - 4, 2.4);
  const clasp = k.back
    ? ""
    : k.path(
        `M${x - 6} ${y - 4}Q${x} ${y + 8} ${x + 6} ${y - 4}Q${x} ${y + 3} ${x - 6} ${y - 4}Z`,
        GLAZE.gilt,
        k.ink,
        0.8,
      ) + k.lume("pulse", k.circle(x, y + 1, 1.6, light, "none", 0), 2, light);
  return { flame: stars + clasp };
};

/**
 * Coilemur's horseshoe magnet gone for Goldmend's own piece (owner, 15 Dec:
 * "coilemur vẫn còn thanh nam châm"): a porcelain orb floating where the
 * magnet sat, a tilted gold ring orbiting it, a spark of its light riding
 * the ring. Its far half of the ring behind the orb, its near half in front.
 */
const orbitSigil: HeadDesign = (h) => {
  const { k, light, hot } = h;
  const b = boxOf(h.own);
  if (!b) return halo(h);
  const [x, cy] = mid(b),
    r = Math.min(10.5, (b.x1 - b.x0) * 0.7),
    y = cy - 2;
  const rx = r * 2.2,
    ry = r * 0.7,
    tilt = -14;
  const arc = (far: boolean) =>
    `<path transform="rotate(${tilt} ${r1(x)} ${r1(y)})" d="M${r1(x - rx)} ${r1(y)}A${r1(rx)} ${r1(ry)} 0 0 ${far ? 1 : 0} ${r1(x + rx)} ${r1(y)}" fill="none" stroke-linecap="round"`;
  const ring = (far: boolean) =>
    `${arc(far)} stroke="${k.ink}" stroke-width="3.6"/>${arc(far)} stroke="${GLAZE.gilt}" stroke-width="2.2"/>${arc(far)} stroke="#ffffff" stroke-width=".6"/>`;
  const sparkX = x + rx * 0.92,
    sparkY = y - rx * 0.92 * Math.tan((-tilt * Math.PI) / 180);
  return {
    flame: piece(
      "orbit-sigil",
      ring(true) +
        k.circle(x, y, r, GLAZE.white, k.ink, 0.9) +
        k.lume("pulse", k.circle(x, y, r * 0.55, light, "none", 0), 2, light) +
        k.circle(x - r * 0.35, y - r * 0.35, r * 0.22, "#ffffff", "none", 0) +
        ring(false) +
        k.lume(
          "twinkle",
          k.path(k.star(sparkX, sparkY, 3.2, 4, 0.35), light, "none", 0) +
            k.circle(sparkX, sparkY, 0.9, hot, "none", 0),
          6,
          light,
        ),
    ),
  };
};

/**
 * Glacelle's frost mark, re-made as a crown of porcelain ice points on a
 * gold band; from Stage II it lifts off its head and floats as a halo set
 * with the same ice points (the snow angel's halo).
 */
const frostCrown: HeadDesign = (ctx) => {
  const { k, light } = ctx;
  if (ctx.stage >= 2) return halo(ctx, iceMark(k, light));
  const top = skullTop(k),
    brow = browLine(k);
  const y = top + (brow - top) * 0.35,
    h = 3.4;
  const us = k.side
    ? [k.side * 0.25, k.side * 0.5, k.side * 0.75]
    : [-0.6, -0.3, 0, 0.3, 0.6];
  const points = us
    .map((u, i) => {
      const [x, py] = onWrapBand(k, y, h, u);
      const tall = u === 0 || (k.side && i === 1) ? 11 : 7;
      return (
        k.path(
          `M${x - 3} ${py}L${x} ${py - tall}L${x + 3} ${py}Z`,
          GLAZE.white,
          k.ink,
          0.8,
        ) + k.line(`M${x} ${py - tall + 2}L${x} ${py - 1}`, light, 1)
      );
    })
    .join("");
  return { flame: points + goldBand(k, y, h) };
};

/**
 * Halcyra's monocle gone for Goldmend's own piece (owner, 15 Dec: every base
 * accessory replaced): a gold circlet with three porcelain feathers fanned
 * above its brow, the middle one set with a gem of its light. Its own crest
 * is kept; the monocle and its gem (`data-swap`) are taken off.
 */
const featherCirclet: HeadDesign = (h) => {
  const { k, light, hot } = h;
  const kept = h.own.replace(/<g data-swap="1">[\s\S]*?<\/g>/g, "");
  const top = skullTop(k),
    brow = browLine(k);
  const y = top + (brow - top) * 0.6,
    hh = 3.4;
  /** A porcelain feather standing on (x, by), leaning `lean` degrees. */
  const feather = (x: number, by: number, len: number, lean: number) =>
    `<g transform="rotate(${lean} ${r1(x)} ${r1(by)})">` +
    k.path(
      `M${r1(x)} ${r1(by)}C${r1(x - 7)} ${r1(by - len * 0.4)} ${r1(x - 5)} ${r1(by - len * 0.85)} ${r1(x)} ${r1(by - len)}C${r1(x + 5)} ${r1(by - len * 0.85)} ${r1(x + 7)} ${r1(by - len * 0.4)} ${r1(x)} ${r1(by)}Z`,
      GLAZE.white,
      k.ink,
      1.2,
    ) +
    k.line(`M${r1(x)} ${r1(by)}V${r1(by - len * 0.9)}`, GLAZE.gilt, 1.4) +
    k.line(
      `M${r1(x)} ${r1(by - len * 0.35)}l${r1(-len * 0.12)} ${r1(-len * 0.12)}M${r1(x)} ${r1(by - len * 0.35)}l${r1(len * 0.12)} ${r1(-len * 0.12)}M${r1(x)} ${r1(by - len * 0.6)}l${r1(-len * 0.1)} ${r1(-len * 0.1)}M${r1(x)} ${r1(by - len * 0.6)}l${r1(len * 0.1)} ${r1(-len * 0.1)}`,
      GLAZE.gilt,
      0.8,
    ) +
    `</g>`;
  let crest = "";
  if (!k.back) {
    const [x, by] = k.side ? bandFront(k, y, hh) : onWrapBand(k, y, hh, 0);
    const spread = k.side ? [0] : [-1, 0, 1];
    crest =
      spread
        .filter((u) => u !== 0)
        .map((u) => feather(x + u * 7, by, 26, u * 28))
        .join("") +
      feather(x, by, 34, k.side * 10) +
      gem(k, x, by - 2, 4, light, hot);
  }
  return { flame: kept + piece("feather-circlet", goldBand(k, y, hh) + crest) };
};

/**
 * Sunbara's yuzu, re-made glazed in gold: a porcelain leaf, a mended crack,
 * rays of its light; from Stage II a gold sunburst round it.
 */
const gildedYuzu: HeadDesign = (h) => {
  const { k, light, hot } = h;
  const b = boxOf(h.own);
  const top = skullTop(k);
  const [a, bb] = headSpan(k, top + 4);
  const x = b ? mid(b)[0] : layerX(k, (a + bb) / 2),
    r = 12,
    y = top - r + 4;
  const rays = Array.from({ length: 8 }, (_, i) => {
    const t = (i / 8) * Math.PI * 2;
    return `M${r1(x + Math.cos(t) * (r + 3))} ${r1(y + Math.sin(t) * (r + 3))}L${r1(x + Math.cos(t) * (r + 7))} ${r1(y + Math.sin(t) * (r + 7))}`;
  }).join("");
  // A straight mend down the fruit with one short branch (a zigzag read as a
  // "?" at battle size: lead's review of pass 3).
  const crack = `M${x - 5} ${y - 6}L${x + 4} ${y + 6}M${x} ${y}L${x + 5} ${y - 2}`;
  // From Stage II a sunburst of gold points between its rays: the host's
  // yuzu a little sun over its head.
  const burst =
    h.stage >= 2
      ? Array.from({ length: 8 }, (_, i) => {
          const t = ((i + 0.5) / 8) * Math.PI * 2,
            n = 0.16;
          const at = (rr: number, dt: number) =>
            `${r1(x + Math.cos(t + dt) * rr)} ${r1(y + Math.sin(t + dt) * rr)}`;
          return k.path(
            `M${at(r + 1, -n)}L${at(r + 10, 0)}L${at(r + 1, n)}Z`,
            GLAZE.gilt,
            k.ink,
            0.7,
          );
        }).join("")
      : "";
  return {
    flame: crest(
      burst +
        k.lume("pulse", k.line(rays, light, 1.6), 0, light) +
        k.circle(x, y, r, "#f6d77a", k.ink, 1) +
        k.circle(x - 3, y - 3.5, 2.6, "#fff6d8", "none", 0) +
        k.line(crack, GLAZE.white, 1.6) +
        k.lume("pulse", k.line(crack, hot, 0.7), 2, light) +
        k.path(
          `M${x} ${y - r + 1}Q${x + 4} ${y - r - 8} ${x + 12} ${y - r - 5}Q${x + 7} ${y - r + 1} ${x} ${y - r + 1}Z`,
          GLAZE.white,
          k.ink,
          0.8,
        ) +
        k.line(
          `M${x + 1} ${y - r}Q${x + 6} ${y - r - 4} ${x + 10} ${y - r - 4.5}`,
          GLAZE.gilt,
          0.8,
        ) +
        k.line(`M${x} ${y - r + 1}l1 -3`, k.ink, 1.4),
    ),
  };
};

/** Pangrove's sprout, re-made as two leaf-feathers, gold and porcelain, rising from the crown. */
const leafFeathers: HeadDesign = (h) => {
  const { k, light } = h;
  const b = boxOf(h.own);
  const top = skullTop(k);
  const [a, bb] = headSpan(k, top + 4);
  const x = b ? mid(b)[0] : layerX(k, (a + bb) / 2),
    y = top + 5;
  return {
    flame:
      feather(k, x - 1, y, -Math.PI / 2 - 0.45, 20, 10, GLAZE.gilt) +
      feather(k, x + 1, y, -Math.PI / 2 + 0.35, 24, 10, GLAZE.white) +
      k.lume(
        "pulse",
        k.circle(x, y - 1, 2.2, light, GLAZE.giltDark, 0.5),
        1,
        light,
      ),
  };
};

/** One white-gold blossom: five porcelain petals round a lit gold heart. */
const blossom = (
  k: HeadCtx["k"],
  light: string,
  x: number,
  by: number,
  r: number,
) =>
  [0, 1, 2, 3, 4]
    .map((i) => {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      return k.circle(
        x + Math.cos(a) * r * 0.6,
        by + Math.sin(a) * r * 0.6,
        r * 0.5,
        GLAZE.white,
        k.ink,
        0.6,
      );
    })
    .join("") +
  k.lume(
    "pulse",
    k.circle(x, by, r * 0.32, GLAZE.gilt, GLAZE.giltDark, 0.5),
    0,
    light,
  );

/**
 * Mossloth's moss tuft, re-made as a crown of white-gold blossoms on a gold
 * band; from Stage II the crown lifts off its head and floats as a halo of
 * the same blossoms (its own flowers made its angel's halo).
 */
const blossomCrown: HeadDesign = (ctx) => {
  const { k, light } = ctx;
  if (ctx.stage >= 2) return halo(ctx, (x, y) => blossom(k, light, x, y, 4.4));
  const top = skullTop(k),
    brow = browLine(k);
  const y = top + (brow - top) * 0.28,
    h = 3.6;
  const bloom = ([x, by]: [number, number], r: number) =>
    blossom(k, light, x, by, r);
  const us = k.side
    ? [k.side * 0.15, k.side * 0.5, k.side * 0.85]
    : [-0.75, -0.38, 0, 0.38, 0.75];
  return {
    flame:
      goldBand(k, y, h) +
      us
        .map((u, i) => bloom(onWrapBand(k, y, h, u), i % 2 ? 4.2 : 5.4))
        .join(""),
  };
};

/**
 * Astrabun's own forehead moon, lit (owner, 15 Dec: "bỏ vòng hào quang nhỏ
 * trên đầu astrabun đi, cho cái hình mặt trăng trên trán phát sáng"): no
 * halo over its ears; the crescent itself glows: its white-hot core over
 * it, its psychic light round it as a glowing piece (the rig's lume
 * layer), brightest from Stage III. Its own head-top art is kept as drawn.
 */
const moonGlow: HeadDesign = ({ k, own, light, hot, stage }) => {
  const moon = /<path\b[^>]*fill="url\(#[^"]*-moon\)"[^>]*\/>/.exec(own)?.[0];
  if (!moon) return { flame: own };
  const lit = (fill: string, opacity: number) =>
    moon
      .replace(/fill="url\(#[^"]*\)"/, `fill="${fill}" opacity="${opacity}"`)
      .replace(/\sstroke(-width)?="[^"]*"/g, "");
  const glow =
    `<g data-gm-piece="moon-glow">` +
    // A wide stroke in the light, so the glow spreads round a thin crescent.
    k.lume(
      "pulse",
      lit(light, 1).replace(
        "/>",
        ` stroke="${light}" stroke-width="${stage >= 3 ? 4 : 3}" stroke-linejoin="round"/>`,
      ),
      3,
      light,
    ) +
    lit(hot, stage >= 3 ? 1 : 0.9) +
    `</g>`;
  // A little smaller than its own (owner, 15 Dec: "thu nhỏ mặt trăng lại
  // chút"), the crescent and its glow together, about the crescent's middle.
  const nums = (
    /\sd="([^"]+)"/.exec(moon)?.[1].match(/-?\d*\.?\d+/g) ?? []
  ).map(Number);
  const xs = nums.filter((_, i) => i % 2 === 0),
    ys = nums.filter((_, i) => i % 2 === 1);
  const cx = r1((Math.min(...xs) + Math.max(...xs)) / 2),
    cy = r1((Math.min(...ys) + Math.max(...ys)) / 2);
  const smaller = `<g transform="translate(${cx} ${cy}) scale(${MOON_SCALE}) translate(${-cx} ${-cy})">${moon}${glow}</g>`;
  return { flame: own.replace(moon, smaller) };
};
/** Astrabun's lit moon at this share of its own size. */
const MOON_SCALE = 0.78;
/** A mark on a halo: a gold eye-spot (Lumoth). */
const eyeMark = (k: HeadCtx["k"]) => (x: number, y: number) =>
  k.circle(x, y, 2.6, GLAZE.gilt, GLAZE.giltDark, 0.6) +
  k.circle(x, y, 1, GLAZE.ink, "none", 0);
/** A mark on a halo: a gold pebble (Wombolder). */
const pebbleMark = (k: HeadCtx["k"]) => (x: number, y: number) =>
  k.path(
    `M${x - 3} ${y + 1}Q${x - 3} ${y - 3} ${x} ${y - 3}Q${x + 3.5} ${y - 2} ${x + 3} ${y + 1}Q${x} ${y + 3} ${x - 3} ${y + 1}Z`,
    GLAZE.gilt,
    k.ink,
    0.6,
  );
/** A mark on a halo: an ember (Pyranda). */
const emberMark = (h: HeadCtx) => (x: number, y: number) =>
  h.k.lume(
    "pulse",
    h.k.path(
      `M${x} ${y - 4}Q${x + 3} ${y} ${x} ${y + 2.5}Q${x - 3} ${y} ${x} ${y - 4}Z`,
      h.light,
      GLAZE.giltDark,
      0.5,
    ),
    1,
    h.light,
  );
/** A mark on a halo: an ink drop (Shadopus). */
const inkMark = (k: HeadCtx["k"]) => (x: number, y: number) =>
  k.path(
    `M${x} ${y - 3.5}Q${x + 3} ${y + 0.5} ${x} ${y + 2.5}Q${x - 3} ${y + 0.5} ${x} ${y - 3.5}Z`,
    GLAZE.ink,
    GLAZE.gilt,
    0.8,
  );

/** A mark on a halo: a little gold star (Mystowl). */
const starMark = (k: HeadCtx["k"]) => (x: number, y: number) =>
  k.path(
    `M${x} ${y - 4}L${x + 1.2} ${y - 1.2}L${x + 4} ${y}L${x + 1.2} ${y + 1.2}L${x} ${y + 4}L${x - 1.2} ${y + 1.2}L${x - 4} ${y}L${x - 1.2} ${y - 1.2}Z`,
    GLAZE.gilt,
    k.ink,
    0.6,
  );
/** A mark on a halo: a porcelain ice point lit with its light (Glacelle). */
const iceMark = (k: HeadCtx["k"], light: string) => (x: number, y: number) =>
  k.path(
    `M${x - 2.6} ${y}L${x} ${y - 6}L${x + 2.6} ${y}L${x} ${y + 2.4}Z`,
    GLAZE.white,
    k.ink,
    0.7,
  ) + k.line(`M${x} ${y - 4}L${x} ${y}`, light, 1);
/** Mystowl's halo sits between its horn tufts. */
const MYSTOWL_HALO = 13;

const HEADS: Record<CharacterId, HeadDesign> = {
  voltkit: boltCirclet,
  cindrake: flameFeathers,
  tidefin: fountCirclet,
  auralynx: diadem,
  // Its forelock is anatomy: kept, with a halo of gold eye-spots.
  lumoth: (h) => ({ flame: own(h), ...halo(h, eyeMark(h.k)) }),
  mystowl: crescentGem,
  terradon: porcelainSprout,
  duskveil: starStitch,
  coilemur: orbitSigil,
  pyranda: (h) => halo(h, emberMark(h)),
  glacelle: frostCrown,
  halcyra: featherCirclet,
  sunbara: gildedYuzu,
  // Its moon mark is anatomy: kept, and lit in place of a halo.
  astrabun: moonGlow,
  // Its pebble is anatomy: kept, with a halo of gold pebbles.
  wombolder: (h) => ({ flame: own(h), ...halo(h, pebbleMark(h.k)) }),
  shadopus: (h) => halo(h, inkMark(h.k)),
  pangrove: leafFeathers,
  mossloth: blossomCrown,
};

/**
 * A Goldmend champion's head piece in a view, from its own head-top layer
 * as drawn (`own`): what its head-top layer becomes, what goes over every
 * layer of the head (`hat`), what goes under its ears (`earsUnder`). Each
 * part marked data-goldmend-head with the champion's id.
 */
export function goldmendHead(
  id: CharacterId,
  dir: Facing,
  head: { cx: number; top: number },
  ownFlame: string,
  stage = 1,
): HeadPieces {
  const look = GOLDMEND_LOOK[id];
  const empty = { flame: ownFlame, hat: "", earsUnder: "" };
  if (!look) return empty;
  const { light, hot } = ELEMENT_LIGHT[look.element];
  const k = stageKit(id, dir, head, []);
  const p = HEADS[id]({ k, own: ownFlame, light, hot, stage });
  const mark = (svg = "") =>
    svg ? `<g data-goldmend-head="${id}">${svg}</g>` : "";
  return {
    flame: mark(p.flame),
    hat: mark(p.hat),
    earsUnder: mark(p.earsUnder),
  };
}
