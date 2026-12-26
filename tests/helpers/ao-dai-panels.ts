import { rigAssets } from "../../apps/client/src/animation/assets";
import type { CharacterId } from "../../packages/shared/src/index";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";

export const svgOf = (url: string) => atob(url.split(",")[1]);

/** An áo dài's panel, wherever a costume draws one: 22 units past the waist. */
const PANEL = /M(-?[\d.]+) (-?[\d.]+)L(-?[\d.]+) \2L(-?[\d.]+) (-?[\d.]+)Q/g;

/**
 * The bodies of every costume that hang one, in the cast that is drawn (the
 * rig keeps a look's art once made: one cast a test file). `who`: one
 * champion's alone.
 */
export const aoDaiPanels = (who?: CharacterId) =>
  CHAMPION_SKINS.filter((s) => !who || s.champion === who).flatMap(
    ({ champion, id }) =>
      rigAssets(champion, { skin: id }).filter(
        (a) =>
          a.key.includes("-body") &&
          [...svgOf(a.url).matchAll(PANEL)].some(
            ([, x0, y0, x1, , y1]) => +x1 - +x0 === 16 && +y1 - +y0 === 22,
          ),
      ),
  );
