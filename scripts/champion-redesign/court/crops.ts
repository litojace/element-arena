// Where the polished champions' drawings reach, measured as scripts/rig-bounds
// measures the game's own, so a fight's cost compares like with like. Measured
// anew for each run: a stored table would cut a drawing that changed since.
import type { Browser } from "@playwright/test";
import type { CharacterId } from "@arena/shared";
import type { RedesignCrops } from "../../../tests/visual/harness/redesign";
import { lookDrawings } from "../../../apps/client/src/animation/rig-drawings";
import { POLISHED } from "../../../apps/client/src/champion-redesign/plush/index";
import {
  raisedDrawingsOf,
  useRedesign,
  type Crops,
} from "../../../apps/client/src/champion-redesign/registry";
import { creatureSvgRenderer } from "../../../apps/client/src/creature-design";
import { ALPHA, MARGIN } from "../../rig-bounds/files";
import {
  extentOf,
  MEASURE_BOX,
  MEASURE_VIEWBOX,
} from "../../rig-bounds/extent";

/** Every drawing of the champion's own look, raised arms with the resting. */
function drawingsOf(id: CharacterId) {
  useRedesign(id, POLISHED[id]!);
  const drawn = lookDrawings({ key: id, id, look: null }).map(
    ({ dir, part, draw }) => {
      const svgs = draw.map((d) => d(MEASURE_VIEWBOX));
      if (raisedDrawingsOf(id, dir).includes(part as "armL" | "armR"))
        svgs.push(
          creatureSvgRenderer(
            id,
            dir,
            "normal",
            null,
            false,
            "raised",
          )(part, MEASURE_VIEWBOX),
        );
      return { dir, part, svgs };
    },
  );
  useRedesign(id, null);
  return drawn;
}

export async function measureCrops(browser: Browser, ids: CharacterId[]) {
  const page = await browser.newPage();
  // extentOf runs in the page: give it what its module defines.
  await page.evaluate(
    `window.__name = (f) => f; var [VX, VY, VW, VH] = ${JSON.stringify(MEASURE_BOX)}; var MEASURE_VIEWBOX = "${MEASURE_VIEWBOX}"; var canvas; window.extentOf = ${extentOf}`,
  );
  const crops: RedesignCrops = {};
  for (const id of ids) {
    const own: Crops = {};
    for (const { dir, part, svgs } of drawingsOf(id))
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
    crops[id] = own;
  }
  await page.close();
  return crops;
}
