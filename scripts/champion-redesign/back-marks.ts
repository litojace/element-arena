// How much of each mark on a champion's back (champion-redesign/back-mark.ts)
// a costume covers, seen from behind. Used by tests/visual/back-marks.spec.ts.
//   npx tsx scripts/champion-redesign/back-marks.ts [champion ...]
import { pathToFileURL } from "node:url";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import type { Page } from "playwright";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { creatureSvg } from "../../apps/client/src/creature-design";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import {
  redesignOf,
  useRedesign,
} from "../../apps/client/src/champion-redesign/registry";
import { WORN_PIECES } from "../skins/headwear-measure";
import { withPage } from "./browser";

interface MarkArt {
  skin: string;
  mark: string;
  svg: string;
}
export interface SeenMark {
  skin: string;
  mark: string;
  /** The share of it under what the costume adds, 0 to 1. */
  covered: number;
}

/** Every skin's back view that shows a mark, one entry for each mark in it. */
export function markArt(ids = Object.keys(POLISHED) as CharacterId[]) {
  const art: MarkArt[] = [];
  for (const id of ids) {
    // The design a caller had on goes back on: specs share one Node process.
    const before = redesignOf(id) ?? null;
    useRedesign(id, POLISHED[id]!);
    for (const { id: skin } of CHAMPION_SKINS.filter(
      (s) => s.champion === id,
    )) {
      const svg = creatureSvg(id, "up", undefined, undefined, "normal", {
        skin,
        stage: 3,
      });
      // A mark can be drawn twice, with what a costume lays over its layer.
      const marks = [...svg.matchAll(/data-back-mark="([a-z]+)"/g)];
      for (const mark of new Set(marks.map((m) => m[1])))
        art.push({ skin, mark, svg });
    }
    useRedesign(id, before);
  }
  return art;
}

/** The mark in flat magenta, and no costume, to count its pixels by. */
const PAINT = (mark: string) => {
  const own = `[data-back-mark="${mark}"]`;
  return (
    `${own} *{opacity:1!important;fill-opacity:1!important}` +
    `${own} :not([fill="none"]):not(g){fill:#f0f!important}` +
    `${own} [stroke]:not([stroke="none"]){stroke:#f0f!important}`
  );
};
const BARE = `${WORN_PIECES}{display:none!important}`;

export async function seenMarks(
  page: Page,
  art: MarkArt[],
): Promise<SeenMark[]> {
  const out: SeenMark[] = [];
  for (const { skin, mark, svg } of art) {
    const styled = (css: string) =>
      svg.replace(/(<svg[^>]*>)/, `$1<style>${css}</style>`);
    const [bare, worn] = await page.evaluate(
      async (pictures) => {
        const counts: number[] = [];
        for (const picture of pictures) {
          const image = new Image();
          image.src = `data:image/svg+xml,${encodeURIComponent(picture)}`;
          await image.decode();
          const canvas = new OffscreenCanvas(600, 570);
          const pen = canvas.getContext("2d")!;
          pen.drawImage(image, 0, 0, canvas.width, canvas.height);
          const { data } = pen.getImageData(0, 0, canvas.width, canvas.height);
          let seen = 0;
          for (let i = 0; i < data.length; i += 4)
            if (data[i] > 225 && data[i + 1] < 40 && data[i + 2] > 225) seen++;
          counts.push(seen);
        }
        return counts;
      },
      [styled(PAINT(mark) + BARE), styled(PAINT(mark))],
    );
    if (!bare) throw new Error(`${skin}: its ${mark} is not drawn`);
    out.push({ skin, mark, covered: Math.max(0, 1 - worn / bare) });
  }
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const named = process.argv.slice(2) as CharacterId[];
  const ids = named.length ? named : undefined;
  for (const id of named)
    if (!CHARACTERS[id]) throw new Error(`No champion is called ${id}`);
  await withPage({ width: 400, height: 400 }, async (page) => {
    for (const { skin, mark, covered } of await seenMarks(page, markArt(ids)))
      if (covered > 0.005)
        console.log(`${skin} ${mark}: ${Math.round(covered * 100)}% covered`);
  });
}
