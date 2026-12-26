// Where the polished champions' drawings reach, measured as scripts/rig-bounds
// measures the game's own, so a fight's cost compares like with like. Measured
// anew for each run: a stored table would cut a drawing that changed since.
import type { CharacterId } from "@arena/shared";
import type { Browser } from "@playwright/test";
import type { RedesignCrops } from "../../../tests/visual/harness/redesign";
import {
  lookDrawings,
  type RigLook,
} from "../../../apps/client/src/animation/rig-drawings";
import { POLISHED } from "../../../apps/client/src/champion-redesign/plush/index";
import {
  raisedDrawingsOf,
  useRedesign,
  type Crops,
  type Redesign,
} from "../../../apps/client/src/champion-redesign/registry";
import { creatureSvgRenderer } from "../../../apps/client/src/creature-design";
import { ALPHA, MARGIN } from "../../rig-bounds/files";
import {
  extentOf,
  MEASURE_BOX,
  MEASURE_VIEWBOX,
} from "../../rig-bounds/extent";

type Cast = Partial<Record<CharacterId, Redesign>>;

/** Every drawing of a champion's look, raised arms with the resting. */
function drawingsOf(cast: Cast, { key, id, look }: RigLook) {
  useRedesign(id, cast[id] ?? POLISHED[id]!);
  const drawn = lookDrawings({ key, id, look }).map(({ dir, part, draw }) => {
    const svgs = draw.map((d) => d(MEASURE_VIEWBOX));
    if (raisedDrawingsOf(id, dir).includes(part as "armL" | "armR"))
      svgs.push(
        creatureSvgRenderer(
          id,
          dir,
          "normal",
          look,
          false,
          "raised",
        )(part, MEASURE_VIEWBOX),
      );
    return { dir, part, svgs };
  });
  useRedesign(id, null);
  return drawn;
}

/** `cast`: the designs to measure instead of the polished ones. */
export async function measureCrops(
  browser: Browser,
  looks: RigLook[],
  cast: Cast = {},
) {
  const page = await browser.newPage();
  // extentOf runs in the page: give it what its module defines.
  await page.evaluate(
    `window.__name = (f) => f; var [VX, VY, VW, VH] = ${JSON.stringify(MEASURE_BOX)}; var MEASURE_VIEWBOX = "${MEASURE_VIEWBOX}"; var canvas; window.extentOf = ${extentOf}`,
  );
  const crops: RedesignCrops = {};
  for (const look of looks) {
    const own: Crops = {};
    for (const { dir, part, svgs } of drawingsOf(cast, look))
      (own[dir] ??= {})[part] = await page.evaluate(
        async ({ svgs, alpha, margin }) => {
          const extents = await Promise.all(
            svgs.map((svg) => (window as any).extentOf(svg, alpha)),
          );
          const inked = extents.filter(Boolean) as number[][];
          if (!inked.length) return null;
          const at = (i: number, pick: (...v: number[]) => number) =>
            pick(...inked.map((e) => e[i]));
          const x = at(0, Math.min) - margin,
            y = at(1, Math.min) - margin;
          return [
            x,
            y,
            at(2, Math.max) + margin - x,
            at(3, Math.max) + margin - y,
          ] as const;
        },
        { svgs, alpha: ALPHA, margin: MARGIN },
      );
    crops[look.key] = own;
  }
  await page.close();
  return crops;
}
