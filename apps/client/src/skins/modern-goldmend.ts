import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import type { CreaturePart } from "../creature-design";
import { GOLDMEND_LOOK, ELEMENT_LIGHT, GLAZE } from "./goldmend-look";
import { r1, stageKit } from "./goldmend-kit";
import { goldmendHeld } from "./goldmend-held";
import { goldmendCloisonne } from "./goldmend-cloisonne";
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
 *  - Stage I (this file): a porcelain cuirass, no cracks (owner, 15 Dec),
 *    with the element's heart seal at the collar, its back the same
 *    garment (`backUnder`); its own head piece re-made in porcelain and
 *    gold, or a halo over the head (goldmend-heads.ts); its held piece
 *    re-made (goldmend-held.ts).
 *  - Stage II, Mended: its own angel (owner, 14 Dec: no angel wings for
 *    all): its own wings, shell or back gilded where they are drawn
 *    (goldmend-concepts.ts, goldmend-restyle.ts).
 *  - Stage III, Radiant: its angel's emblem, a gold yoke on the cuirass,
 *    and a gilded halo turning behind the back (an effect, as the Void
 *    Knights' seal is: goldmend-fx.ts).
 */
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
      // Out to the sides, clear of the cloisonné bib below the seal.
      const a = Math.PI / 2 + Math.sign(i) * (0.75 + Math.abs(i) * 0.4);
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

/** One champion's costume: the cuirass (front and side) and its back, the same garment. */
function goldmendDesign(id: CharacterId): Design {
  return (k) => {
    const look = GOLDMEND_LOOK[id];
    if (!look) return;
    const { light, hot } = ELEMENT_LIGHT[look.element];
    // No crack seams on the cuirass (owner, 15 Dec: no cracks on the body).
    if (k.back) backUnder(k, GLAZE.white, sheen(k));
    else
      k.put("body", torso(k, GLAZE.white, sheen(k)) + heartSeal(k, light, hot));
    // Its head piece: goldmend-heads.ts, drawn where its own sat.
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

/**
 * The pieces a Goldmend wears at an Awakening stage, by rig part: Stage III's
 * gold on the cuirass. Its own wings, shell and back are restyled where they
 * are drawn (goldmend-concepts.ts).
 */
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
  const el = ELEMENT_LIGHT[look.element];
  // Cloisonné on the cuirass (goldmend-cloisonne.ts), under the stage gold.
  k.put("body", goldmendCloisonne(id, dir, stage, k, el).svg);
  if (stage >= 3) k.put("body", stageGold(k, el.light));
  return out;
}
