import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import type { CreaturePart } from "../creature-design";
import { GOLDMEND_LOOK, ELEMENT_LIGHT, GLAZE } from "./goldmend-look";
import { r1, seeded, stageKit } from "./goldmend-kit";
import {
  bandFront,
  browLine,
  skullTop,
  wrapBand,
  wrapBandLine,
} from "./head-fit";
import { angelWings } from "./goldmend-wings";
import { goldmendHeld } from "./goldmend-held";
import {
  DESIGNS,
  backUnder,
  torso,
  type Design,
  type Kit,
} from "./modern-designs";

/**
 * Goldmend (Mythical, proposal, draft 4): an angel in glazed porcelain over
 * the champion's own colours, cracked in battle and mended, the element's
 * light in every seam. The owner's stages (12 Dec):
 *
 *  - Stage I, Cracked (this file): a porcelain cuirass with lit, gold-edged
 *    seams and the element's heart seal at the collar, its back the same
 *    garment (`backUnder`); a gold circlet worn on the head with the
 *    element's gem at the brow; Terradon's sapling re-fired in porcelain.
 *  - Stage II, Mended: feathered angel wings (goldmend-wings.ts), each on
 *    the layer where it really is in each view.
 *  - Stage III, Radiant: their primaries lit, and a gilded halo turning
 *    behind the back (an effect, as the Void Knights' seal is:
 *    goldmend-fx.ts).
 */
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

/**
 * Stage III's gold on the cuirass, so it reads a step up from II (lead's
 * review of pass 2): a gold yoke across the chest from shoulder to
 * shoulder, rays from the heart seal in front; from behind, the yoke across
 * the shoulders.
 */
function stageGold(k: Kit, light: string) {
  const x = k.C + k.side * 5,
    w = k.side ? k.W * 0.7 : k.W * 0.85,
    y = k.T + 1;
  const yoke = `M${r1(x - w)} ${r1(y)}Q${r1(x)} ${r1(y + 16)} ${r1(x + w)} ${r1(y)}`;
  const gold =
    k.line(yoke, k.ink, 4) +
    k.line(yoke, GLAZE.gilt, 2.4) +
    k.line(yoke, GLAZE.white, 0.6);
  if (k.back) return gold;
  const seal = { x, y: k.T + 6 };
  const rays = [-2, -1, 1, 2]
    .map((i) => {
      const a = Math.PI / 2 + i * 0.42;
      const p = (d: number) =>
        `${r1(seal.x + Math.cos(a) * d)} ${r1(seal.y + Math.sin(a) * d)}`;
      return `M${p(7)}L${p(13)}`;
    })
    .join("");
  return (
    gold +
    k.lume("pulse", k.line(rays, light, 2.2), 4, light) +
    k.line(rays, GLAZE.gilt, 1)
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

/** One champion's costume: the cuirass (front and side) and its back, the same garment. */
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
    k.put(
      "flame",
      (id === "terradon" ? porcelainSprout(k, light, hot) : "") +
        circlet(k, light, hot),
    );
    goldmendHeld(id, k, light, hot);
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

/** The pieces a Goldmend wears at an Awakening stage, by rig part: its wings from Stage II. */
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
  if (stage >= 2) out.push(...angelWings(k, light, hot, stage));
  if (stage >= 3) k.put("body", stageGold(k, light));
  return out;
}
