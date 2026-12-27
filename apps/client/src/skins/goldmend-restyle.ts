import {
  drawBesideMark,
  findMarks,
  markGroup,
  restyleGroups,
  restyleMarks,
  type Marked,
} from "../art/marks";
import { GLAZE } from "./goldmend-look";
import { r1 } from "./goldmend-kit";
import { INK, P, boxOf, path, rim, type Box } from "./goldmend-piece-kit";
import { wingArm } from "./goldmend-pieces-limbs";
import { feather } from "./goldmend-head-kit";
import { svgPoints } from "./svg-points";
import {
  goldStar,
  lily,
  lilyStem,
  oliveSprig,
  roseWindow,
  sunStone,
} from "./goldmend-emblems";
import type { Kit } from "./modern-designs";

/**
 * A Goldmend restyles the champion's own wings, shell, scales and blooms,
 * found by their marks (art/marks.ts), in the place and outline they have in
 * each view (owner, 14 Dec: keep each champion's own wings and back, never
 * one pair of angel wings for all; docs/goldmend/PROPOSAL.md). Each restyle
 * is a step one or more champions use (goldmend-concepts.ts): from Stage II
 * the gilding, at Stage III the emblem of its own angel.
 */
export interface RestyleCtx {
  k: Kit;
  stage: number;
  light: string;
  hot: string;
  /** Unique per drawing, for clip ids. */
  id: string;
}
export type Restyle = (layer: string, c: RestyleCtx) => string;
/** The steps (`RESTYLES`), by name. */
export type RestyleKind =
  | "gild-lobes"
  | "gild-seams"
  | "gild-spots"
  | "gild-scales"
  | "lily-blooms"
  | "constellation"
  | "rose-window"
  | "sun-stone"
  | "olives"
  | "tail-plume"
  | "marble"
  | "lantern-tips"
  | "gild-crest"
  | "tail-bell"
  | "votive-cup"
  | "gilt-tips"
  | "crystal-set"
  | "lily-stems"
  | "folded-wing-arms";

/** A shape's own transform (a scale turned on its spot), for what's drawn over it. */
const transformOf = (svg: string) => / transform="([^"]*)"/.exec(svg)?.[1];
/**
 * What a step adds, tagged with the step (`data-gm`), so a test can tell
 * which steps a view draws (tests/unit/goldmend-art.test.ts: what the front
 * shows, the back shows too).
 */
const tag = (kind: RestyleKind, art: string) =>
  art ? `<g data-gm="${kind}">${art}</g>` : "";
const over = (m: Marked, art: string, kind: RestyleKind) => {
  const t = transformOf(m.svg);
  return m.svg + tag(kind, t ? `<g transform="${t}">${art}</g>` : art);
};
const boxOfShape = (m: Marked) => boxOf(svgPoints(m.svg));
/** The same of what shows of it, where the drawing says so (`mark`'s `at`). */
const boxShown = (m: Marked) => {
  if (m.at?.length !== 4) return boxOfShape(m);
  const [x, y, w, h] = m.at as [number, number, number, number];
  return { x0: x - w / 2, y0: y - h / 2, x1: x + w / 2, y1: y + h / 2 };
};

/** A gold rim along each lobe's outline: a wing's edge, a shell's or stone's rim. */
const gildLobes: Restyle = (layer, c) =>
  restyleMarks(layer, "lobe", (m) =>
    over(m, rim(m.d ?? "", c.stage >= 3), "gild-lobes"),
  );

/** Each seam line mended in gold (a shell's scutes, a stone's cracks). */
const gildSeams: Restyle = (layer) =>
  restyleMarks(layer, "seam", (m) =>
    over(
      m,
      path(m.d ?? "", "none", INK, 4) +
        path(m.d ?? "", "none", GLAZE.gilt, 2.4) +
        path(m.d ?? "", "none", GLAZE.white, 0.6, ' opacity=".7"'),
      "gild-seams",
    ),
  );

/**
 * Each eye-spot ringed in gold (Lumoth's wings "have eyes": a seraph's
 * wings full of eyes); at Stage III each eye lit with the element's light.
 */
const gildSpots: Restyle = (layer, c) =>
  restyleGroups(layer, "spot", (group) => {
    const lit: string[] = [];
    const out = restyleMarks(group, "spot", (m) => {
      const e = m.ellipse;
      if (!e) return m.svg;
      const ring = (sw: number, color: string) =>
        `<ellipse cx="${e.cx}" cy="${e.cy}" rx="${r1(e.rx + 0.8)}" ry="${r1(e.ry + 0.8)}" fill="none" stroke="${color}" stroke-width="${sw}"/>`;
      // Lit over the eye's own iris and pupil, which follow its outer ring.
      if (c.stage >= 3)
        lit.push(
          c.k.lume(
            "pulse",
            `<ellipse cx="${e.cx}" cy="${r1(e.cy + 1)}" rx="${r1(e.rx * 0.62)}" ry="${r1(e.ry * 0.66)}" fill="${c.light}" stroke="${GLAZE.giltDark}" stroke-width=".8"/>` +
              `<ellipse cx="${e.cx}" cy="${r1(e.cy + 1)}" rx="${r1(e.rx * 0.3)}" ry="${r1(e.ry * 0.32)}" fill="${c.hot}" stroke="none"/>`,
            3,
            c.light,
          ),
        );
      return over(m, ring(3.6, INK) + ring(2.2, GLAZE.gilt), "gild-spots");
    });
    return out + tag("gild-spots", lit.join(""));
  });

/** Each leaf scale edged and ribbed in gold. */
const gildScales: Restyle = (layer) =>
  restyleMarks(layer, "scale", (m) => {
    const [x, y, , h] = m.at ?? [];
    const rib =
      x === undefined
        ? ""
        : path(
            `M${P(x, y - h * 0.7)}L${P(x, y + h * 0.75)}`,
            "none",
            GLAZE.gilt,
            1.1,
          );
    return over(
      m,
      path(m.d ?? "", "none", GLAZE.gilt, 1.4, ' stroke-opacity=".95"') + rib,
      "gild-scales",
    );
  });

/** Each bloom a white lily (the herald's flower). */
const lilyBlooms: Restyle = (layer, c) =>
  restyleMarks(layer, "bloom", (m) => {
    const [x, y, r] = m.at ?? [];
    // Still marked: the Stage III stems rise from where the blooms are.
    return x === undefined
      ? m.svg
      : markGroup(tag("lily-blooms", lily(x, y, r * 2.6, c.light)), "bloom", [
          x,
          y,
          r,
        ]);
  });

/**
 * Mystowl's star-lined wings as a constellation: its stars in gold, and
 * stars added inside each wing so the back reads as rich as the front; at
 * Stage III the stars of each wing joined by a fine gold line.
 */
const NIGHT = "#2c2457";
const constellation: Restyle = (layer, c) => {
  let skies = 0;
  return restyleGroups(layer, "lobe", (wing, lobes) => {
    const own = findMarks(wing, "star").map((m) => m.at ?? []);
    const out = restyleMarks(wing, "star", (m) => {
      const [x, y, r] = m.at ?? [];
      return x === undefined
        ? m.svg
        : tag("constellation", goldStar(x, y, r * 1.7));
    });
    const added = lobes.map((lobe) => {
      const b = boxOfShape(lobe);
      const inside = own.filter(
        ([x, y]) => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1,
      );
      const w = b.x1 - b.x0,
        h = b.y1 - b.y0,
        mid = (b.x0 + b.x1) / 2;
      // Toward the wing's outer side, where its feathers are widest.
      const outer = mid >= 100 ? 1 : -1;
      // A wing with a constellation of its own needs none.
      const extra: number[][] = (
        inside.length >= 3
          ? []
          : [
              [mid + outer * w * 0.05, b.y0 + h * 0.3, 3.6],
              [mid + outer * w * 0.18, b.y0 + h * 0.62, 3],
            ]
      ).filter(
        ([x, y]) => !inside.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < 9),
      );
      const stars = [
        ...inside.map(([x, y, r]) => [x, y, r * 1.7]),
        ...extra,
      ].sort((p, q) => p[1] - q[1]);
      if (c.stage < 3)
        return extra.map(([x, y, r]) => goldStar(x, y, r)).join("");
      // Stage III: the wing lined with the night sky inside a porcelain
      // border, its stars joined.
      const d = lobe.d ?? "";
      const clip = `${c.id}-sky${skies++}`;
      const sky =
        `<clipPath id="${clip}"><path d="${d}"/></clipPath>` +
        `<g clip-path="url(#${clip})">${path(d, NIGHT, GLAZE.white, 9)}</g>` +
        rim(d, true);
      const joined =
        stars.length > 1
          ? path(
              `M${stars.map(([x, y]) => P(x, y)).join("L")}`,
              "none",
              GLAZE.gilt,
              1.3,
            )
          : "";
      return (
        sky + joined + stars.map(([x, y, r]) => goldStar(x, y, r)).join("")
      );
    });
    return out + tag("constellation", added.join(""));
  });
};

/** A round emblem set in the middle of the lobe (a shell, a stone). */
const centred =
  (
    kind: RestyleKind,
    draw: (
      cx: number,
      cy: number,
      r: number,
      squash: number,
      light: string,
    ) => string,
    size: number,
    lift: number,
  ): Restyle =>
  (layer, c) => {
    const lobe = findMarks(layer, "lobe")[0];
    if (!lobe || c.stage < 3) return layer;
    const b = boxShown(lobe);
    const w = b.x1 - b.x0,
      h = b.y1 - b.y0;
    const squash = c.k.side ? 0.62 : 1;
    const r = Math.min(w / squash, h) * size;
    const cx = (b.x0 + b.x1) / 2,
      cy = b.y0 + h * lift;
    // Its heart lit with the element, pulsing, so the Stage III step reads
    // at battle size.
    const heart = c.k.lume(
      "pulse",
      `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(r * 0.2 * squash)}" ry="${r1(r * 0.2)}" fill="${c.hot}" stroke="none"/>`,
      3,
      c.light,
    );
    return drawBesideMark(
      layer,
      "lobe",
      tag(kind, draw(cx, cy, r, squash, c.light) + heart),
    );
  };

/**
 * An olive sprig at the tip of the tail: the scale highest and farthest out
 * from the body (a scale high in the middle sits under the head from
 * behind), where it shows from the front, the side and behind.
 */
const olives: Restyle = (layer, c) => {
  if (c.stage < 3) return layer;
  const tip = tailTip(layer);
  if (!tip) return layer;
  const [x, y, , h] = tip;
  const out = x >= 100 ? 1 : -1;
  return drawBesideMark(
    layer,
    "scale",
    tag("olives", oliveSprig(x, y - h * 0.5, -Math.PI / 2 + out * 0.55, 36)),
    (m) => m.at?.[0] === x && m.at?.[1] === y,
  );
};

/**
 * The scale at the tail's tip: the one that reaches furthest out and down
 * (from behind its tail curls up beside it).
 */
const tailTip = (layer: string) => {
  const reach = ([x, y]: number[]) => y - Math.abs(x - 100);
  return findMarks(layer, "scale")
    .map((m) => m.at ?? [])
    .filter((a) => a.length)
    .sort((a, b) => reach(a) - reach(b))[0];
};

/**
 * Pangrove's tail tip as a plume (from Stage II): three little white
 * feathers with gold quills fanning out from its last scale, under the
 * olive sprig that rises from it at III.
 */
const tailPlume: Restyle = (layer, c) => {
  const tip = tailTip(layer);
  if (!tip) return layer;
  const [x, y, , h] = tip;
  const out = x >= 100 ? 1 : -1;
  const base = -Math.PI / 2 + out * 0.55;
  const plume = [1.0, 1.5, 2.0]
    .map((t, i) =>
      feather(c.k, x, y - h * 0.4, base + out * t, 22 - i * 3, 10, GLAZE.white),
    )
    .join("");
  return drawBesideMark(
    layer,
    "scale",
    tag("tail-plume", plume),
    (m) => m.at?.[0] === x && m.at?.[1] === y,
  );
};

/**
 * Wombolder's boulder as white marble (from Stage II): the stone glazed
 * white over its own shading, so it reads as the porcelain it carries, its
 * cracks mended in gold over it (`gild-seams`).
 */
const MARBLE = "#f6f2ea";
const marble: Restyle = (layer) =>
  restyleMarks(layer, "lobe", (m) =>
    over(m, path(m.d ?? "", MARBLE, "none", 0, ' opacity=".8"'), "marble"),
  );

/**
 * A crest's outline without its base, where it meets the head: the closing
 * line, and a last segment that returns to the start (Halcyra's crest from
 * behind closes with a curve along the head).
 */
export function crestEdge(d: string): string {
  const open = d.trim().replace(/Z$/i, "");
  const start = /^M\s*(-?[\d.]+)[\s,]+(-?[\d.]+)/.exec(open);
  const last = /[LQC][^LQCM]*$/i.exec(open);
  if (!start || !last) return open;
  const nums = last[0].match(/-?\d*\.?\d+/g)?.map(Number) ?? [];
  const [ex, ey] = nums.slice(-2);
  const back = Math.hypot(ex - +start[1], ey - +start[2]) < 2;
  return back ? open.slice(0, last.index) : open;
}

/** Halcyra's swept crest rimmed in gold along its points, not its base. */
const gildCrest: Restyle = (layer, c) =>
  restyleMarks(layer, "lobe", (m) =>
    over(m, rim(crestEdge(m.d ?? ""), c.stage >= 3), "gild-crest"),
  );

/**
 * Coilemur's ringed tail (the clinging cherub): a little gold bell hangs
 * from its tip from Stage II; at III its gold rings light, a row of little
 * halos down the tail. The band is the tail's whole length, dashed, to its
 * tip; or the rings themselves, one by one, with the tip in `at`.
 */
const BELL = 1.3;
const tailBell: Restyle = (layer, c) => {
  const band = findMarks(layer, "band")[0];
  const nums = band?.d?.match(/-?\d*\.?\d+/g)?.map(Number);
  if (!band || !nums || nums.length < 2) return layer;
  const [x, y] = band.at ?? nums.slice(-2);
  const lit =
    c.stage >= 3
      ? `<g class="lume" data-lume="pulse" data-i="3" data-color="${c.light}">` +
        path(
          band.d ?? "",
          "none",
          c.light,
          4,
          `${band.at ? "" : ' stroke-dasharray="9 9"'} opacity=".7"`,
        ) +
        "</g>"
      : "";
  // Sized and edged to read at battle size (BELL: its scale on the old 10-unit bell).
  const b = (v: number) => v * BELL;
  const shell = `M${P(x - b(5), y + b(19))}Q${P(x - b(5), y + b(9))} ${P(x, y + b(9))}Q${P(x + b(5), y + b(9))} ${P(x + b(5), y + b(19))}Z`;
  const bell =
    path(`M${P(x, y + 4)}V${r1(y + b(9))}`, "none", INK, 2.6) +
    path(`M${P(x, y + 4)}V${r1(y + b(9))}`, "none", GLAZE.giltDark, 1.4) +
    path(shell, "none", INK, 3.2) +
    path(shell, GLAZE.gilt, INK, 1.2) +
    path(
      `M${P(x - b(2.6), y + b(16.5))}Q${P(x - b(2.8), y + b(11))} ${P(x, y + b(10.6))}`,
      "none",
      GLAZE.white,
      1,
      ' opacity=".85"',
    ) +
    `<circle cx="${r1(x)}" cy="${r1(y + b(20.5))}" r="${r1(b(1.8))}" fill="${GLAZE.giltDark}" stroke="${INK}" stroke-width="1"/>`;
  return drawBesideMark(layer, "band", tag("tail-bell", lit + bell));
};

/**
 * Pyranda's burning tail tip as a votive candle (the shy one's brave little
 * light): from Stage II its flame stands in a gold cup, the same in every
 * view; at III the flame pulses. The candle stands out on the tail's outer
 * curl (CANDLE_OUT, or as far as the mark says after its size), clear of the
 * cheek and the chestnut on the head.
 */
const CANDLE_OUT = { x: 18, y: 20 };
const votiveCup: Restyle = (layer, c) =>
  restyleMarks(layer, "tip", (m) => {
    // The whole flame is marked, at its centre and size (creature-design).
    const [x, y, r, outBy = CANDLE_OUT.x, downBy = CANDLE_OUT.y] = m.at ?? [];
    if (r === undefined) return m.svg;
    const top = y + r * 0.35,
      w = r * 0.95;
    const cup =
      path(
        `M${P(x - w, top)}Q${P(x - w * 0.95, top + r * 1.05)} ${P(x, top + r * 1.1)}Q${P(x + w * 0.95, top + r * 1.05)} ${P(x + w, top)}Z`,
        GLAZE.gilt,
        INK,
        1,
      ) +
      path(`M${P(x - w, top)}H${r1(x + w)}`, "none", GLAZE.giltDark, 1.2) +
      path(
        `M${P(x - w * 0.45, top + r * 1.1)}H${r1(x + w * 0.45)}V${r1(top + r * 1.45)}H${r1(x - w * 0.45)}Z`,
        GLAZE.gilt,
        INK,
        0.9,
      );
    const flame =
      c.stage >= 3
        ? `<g class="lume" data-lume="pulse" data-i="1" data-color="${c.light}">${m.svg}</g>`
        : m.svg;
    const out = x >= 100 ? 1 : -1;
    return `<g data-gm-candle="1" transform="translate(${out * outBy} ${downBy})">${flame}${tag("votive-cup", cup)}</g>`;
  });

/**
 * Auralynx's ear-tip crystals set in gold (the meditating saint; the
 * owner's pick, 14 Dec, in place of a mandorla): each crystal half as big
 * again about its foot on the ear, pale crystal in a gold edge with a
 * deeper facet, in every view; at III they glow. A crystal drawn tall already
 * says how much bigger it may grow, after its foot in the mark.
 */
const CRYSTAL_SET = 1.5;
const crystalSet: Restyle = (layer, c) =>
  restyleMarks(layer, "tip", (m) => {
    const [x, y, grown = CRYSTAL_SET] = m.at ?? [];
    if (y === undefined || !m.d) return m.svg;
    const about = (f: number) =>
      `transform="translate(${r1(x)} ${r1(y)}) scale(${+f.toFixed(3)}) translate(${r1(-x)} ${r1(-y)})"`;
    const set =
      `<g ${about(grown)}>` +
      path(m.d, "none", INK, 2) +
      path(m.d, GLAZE.white, GLAZE.gilt, 0.8) +
      `</g><g ${about(grown * 0.6)}>${path(m.d, c.light, "none", 0, ' opacity=".7"')}</g>`;
    return tag(
      "crystal-set",
      c.stage >= 3
        ? `<g class="lume" data-lume="pulse" data-i="5" data-color="${c.light}">${set}</g>`
        : set,
    );
  });

/**
 * Shadopus's tentacle tips dipped in gold ink (the scribe), from Stage II:
 * each tip a gold bead with a bright point, in every view.
 */
const giltTips: Restyle = (layer) =>
  restyleMarks(layer, "tip", (m) => {
    const e = m.ellipse;
    if (!e) return m.svg;
    const { cx: x, cy: y, rx: r } = e;
    return (
      m.svg +
      tag(
        "gilt-tips",
        `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${GLAZE.gilt}" stroke="${INK}" stroke-width="1"/>` +
          `<circle cx="${r1(x - r * 0.35)}" cy="${r1(y - r * 0.35)}" r="${r1(r * 0.3)}" fill="#fff6d8" stroke="none"/>`,
      )
    );
  });

/**
 * Lumoth's antenna tips as two little lanterns (the porch-light seraph): a
 * gold cap and base round a glass lit with the element's light, where each
 * bulb was, the same in every view. The light pulses at III.
 */
const lanternTips: Restyle = (layer, c) =>
  restyleMarks(layer, "tip", (m) => {
    const e = m.ellipse;
    if (!e) return m.svg;
    const { cx: x, cy: y } = e,
      w = Math.max(e.rx, 3.2) * 1.15,
      h = w * 1.5;
    const glass =
      `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(w)}" ry="${r1(h * 0.62)}" fill="${c.light}" stroke="${INK}" stroke-width="1"/>` +
      `<ellipse cx="${r1(x - w * 0.3)}" cy="${r1(y - h * 0.15)}" rx="${r1(w * 0.22)}" ry="${r1(h * 0.24)}" fill="${c.hot}" stroke="none" opacity=".85"/>`;
    const lit =
      c.stage >= 3
        ? `<g class="lume" data-lume="pulse" data-i="2" data-color="${c.light}">${glass}</g>`
        : glass;
    const cap = path(
      `M${P(x - w * 0.9, y - h * 0.5)}L${P(x - w * 0.45, y - h * 0.9)}H${r1(x + w * 0.45)}L${P(x + w * 0.9, y - h * 0.5)}Z`,
      GLAZE.gilt,
      INK,
      0.9,
    );
    const base = path(
      `M${P(x - w * 0.8, y + h * 0.5)}H${r1(x + w * 0.8)}L${P(x + w * 0.45, y + h * 0.78)}H${r1(x - w * 0.45)}Z`,
      GLAZE.gilt,
      INK,
      0.9,
    );
    const ring = `<circle cx="${r1(x)}" cy="${r1(y - h * 1.02)}" r="${r1(w * 0.28)}" fill="none" stroke="${GLAZE.giltDark}" stroke-width="1"/>`;
    return tag("lantern-tips", ring + lit + cap + base);
  });

/**
 * Tall lilies rising from the garden's two sides, leaning out so their
 * blooms clear the head (from the front the garden is behind it).
 */
const lilyStems: Restyle = (layer, c) => {
  const lobe = findMarks(layer, "bloom");
  if (c.stage < 3 || !lobe.length) return layer;
  const pts = lobe.map((m) => m.at ?? []).filter((a) => a.length);
  const xs = pts.map((p) => p[0]),
    ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    y0 = Math.min(...ys);
  // Their blooms clear the head (about 41 wide either side of the middle)
  // from the front and from behind alike.
  const left = Math.min(x0 - 16, 44),
    right = Math.max(x1 + 16, 156);
  const stems = c.k.side
    ? [lilyStem(x1 - 2, y0 + 6, y0 - 30, 12, c.light)]
    : [
        lilyStem(x0 + 2, y0 + 6, y0 - 22, left - x0 - 2, c.light),
        lilyStem(x1 - 2, y0 + 6, y0 - 26, right - x1 + 2, c.light),
      ];
  return drawBesideMark(layer, "bloom", tag("lily-stems", stems.join("")));
};

/**
 * Halcyra's folded wings, seen from behind, as the drooping wing-arms it
 * wears in front (its arms aren't drawn from behind: they are these wings),
 * so its wings don't vanish when it turns.
 */
const foldedWingArms: Restyle = (layer, c) => {
  const lobes = findMarks(layer, "lobe");
  if (!lobes.length) return layer;
  // Each where its wing hung, in the layer's own scale.
  const [scale] = lobes[0].within ?? [];
  const place = (art: string, transforms: readonly string[]) =>
    transforms.reduceRight((a, t) => `<g transform="${t}">${a}</g>`, art);
  const arms = lobes.map((m) => {
    const pts = svgPoints(m.svg),
      box: Box = { ...boxOf(pts), start: pts[0] };
    return place(
      wingArm({ box, k: c.k, id: c.id, grown: c.stage >= 3 }),
      (m.within ?? []).slice(1),
    );
  });
  return place(
    tag("folded-wing-arms", arms.join("")),
    scale === undefined ? [] : [scale],
  );
};

export const RESTYLES: Record<RestyleKind, Restyle> = {
  "gild-lobes": gildLobes,
  "gild-seams": gildSeams,
  "gild-spots": gildSpots,
  "gild-scales": gildScales,
  "lily-blooms": lilyBlooms,
  constellation,
  "rose-window": centred("rose-window", roseWindow, 0.34, 0.5),
  "sun-stone": centred("sun-stone", sunStone, 0.25, 0.45),
  olives,
  "tail-plume": tailPlume,
  marble,
  "lantern-tips": lanternTips,
  "gild-crest": gildCrest,
  "tail-bell": tailBell,
  "votive-cup": votiveCup,
  "gilt-tips": giltTips,
  "crystal-set": crystalSet,
  "lily-stems": lilyStems,
  "folded-wing-arms": foldedWingArms,
};
