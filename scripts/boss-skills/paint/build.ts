// Sculpts every boss's effect pictures and writes the sheets the game loads:
//   npx tsx scripts/boss-skills/paint/build.ts [cragmuff|tidelotl|tidelotl-thrown|tidelotl-lagoon|inkpurr|snoozaku|prismell|lumiwick|storm-twins]
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { billow } from "./dust";
import { Sculptor, type Sculpture } from "./sculptor";
import { laySheet, type Loose } from "./sheet";
import { bubble, cell } from "./bubbles";
import { geyser, shore, whirl, wisp } from "./lagoon";
import { gloom, head, poof, puff } from "./dream-clouds";
import { down, dream, note, sheep, star, zee } from "./dream-things";
import { tideBillows } from "./tide-billows";
import { ghost, kitten, mitt, reach } from "./ink-paws";
import {
  climb,
  drop,
  glade,
  lick,
  moon,
  night,
  pool,
  print,
  splat,
  stroke,
  swells,
  wellFar,
  wellNear,
} from "./ink-spills";
import {
  cage,
  gem,
  moon as blackMoon,
  pane,
  plume,
  prism,
  shard,
  teeth,
} from "./glass";
import { laid, plate } from "./armor";
import { basalt, boulder, sunk } from "./boulders";
import { block, cluster, fire, meteor, split } from "./ore";
import { fang } from "./fang";
import { chunk, slab } from "./stone";
import { column } from "./water";
import { breakers } from "./breaker";
import { surge } from "./surge";
import { waves } from "./waves";
import { bead, candle, crown, flame, seal } from "./candle";
import { pool as waxPool, pour, stub } from "./burning-wax";
import { battery, dock } from "./battery";
import { wreck } from "./umbrella";
import { cable, cymbal, filings, hoop, tear, tuft } from "./fittings";
import { bit, fray, hand, knot, link, rope } from "./strands";
import { dart, lantern, scrap, snuffer } from "./paperwork";
import { spark, streak, updraft } from "./hot-air";

const OUT = join(
  fileURLToPath(new URL(".", import.meta.url)),
  "../../../apps/client/src/boss-skills/sheets",
);
/** Each sheet's sculptures, and how fine each is drawn (texels a world px). */
const SHEETS: Record<string, [Sculpture, number][]> = {
  cragmuff: [
    [slab, 1.4],
    [chunk, 1.5],
    [billow, 1.1],
    [block, 1.5],
    [cluster, 1.4],
    [meteor, 1.5],
    [fire, 1],
    [split, 1.5],
    [boulder, 1.5],
    [sunk, 1.5],
    [basalt, 1.5],
    [plate, 1.6],
    [laid, 1.6],
    [fang, 1.4],
  ],
  tidelotl: waves.map((w): [Sculpture, number] => [w, 1.25]),
  "tidelotl-thrown": [
    [column, 1.2],
    [geyser, 1.2],
    [surge, 1],
  ],
  "tidelotl-lagoon": [
    ...breakers.map((w): [Sculpture, number] => [w, 1.15]),
    [wisp, 1.6],
    [shore, 1.2],
    [whirl, 1],
    [bubble, 1.5],
    [cell, 1.3],
  ],
  inkpurr: [
    [mitt, 1.4],
    [reach, 1.3],
    [kitten, 1.4],
    [ghost, 1.5],
    [stroke, 1.3],
    [pool, 1.2],
    [moon, 1.6],
    [wellFar, 1.1],
    [wellNear, 1.1],
    [lick, 1.4],
    ...swells.map((s): [Sculpture, number] => [s, 1.3]),
    [splat, 1.2],
    [drop, 2.4],
    [print, 2.6],
    [climb, 1.4],
    [night, 1.2],
    [glade, 1.1],
  ],
  snoozaku: [
    [puff, 1.4],
    [poof, 1.1],
    [head, 1.2],
    [gloom, 0.4],
    [note, 1.6],
    [zee, 1.3],
    [star, 1.5],
    [dream, 1.7],
    [sheep, 1.8],
    [down, 1.7],
    ...tideBillows.map((b): [Sculpture, number] => [b, 1.3]),
  ],
  prismell: [
    [gem, 1.6],
    [prism, 1.6],
    [shard, 1.6],
    [teeth, 1.3],
    [plume, 1.4],
    [pane, 1.6],
    [blackMoon, 1.5],
    [cage, 1.5],
  ],
  lumiwick: [
    [flame, 1.7],
    [candle, 1.5],
    [crown, 1.3],
    [waxPool, 1.4],
    [pour, 1.4],
    [stub, 1.4],
    [seal, 1.4],
    [bead, 1.8],
    [dart, 1.2],
    [lantern, 1.5],
    [updraft, 0.8],
    [streak, 1.5],
    [spark, 2],
    [scrap, 1.8],
    [snuffer, 1.5],
  ],
  "storm-twins": [
    [rope, 1.6],
    [bit, 1.6],
    [fray, 1.6],
    [knot, 1.6],
    [link, 1.6],
    [hand, 1.5],
    [cymbal, 1.5],
    [filings, 1.4],
    [tuft, 1.7],
    [hoop, 1.5],
    [cable, 1.4],
    [tear, 1.4],
    [battery, 1.8],
    [dock, 1.4],
    [wreck, 1.6],
  ],
};
const asked = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
/** One sculpture's frames, ready to lay out. */
async function sculpted([s, density]: [Sculpture, number]): Promise<Loose[]> {
  let frames: Buffer[] = [];
  await Sculptor.work(async (sculptor) => {
    frames = await sculptor.frames(s, { density, samples: 3 });
  });
  const across = s.width > s.height ? "width" : "height";
  return frames.map((png, i) => ({
    name: `${s.name}-${i}`,
    png,
    ax: s.ax * density,
    ay: s.ay * density,
    density,
    keep: s.endless ? across : undefined,
  }));
}
/** Runs `work` on every item, a few at a time. */
async function each<T, R>(items: T[], work: (item: T) => Promise<R>) {
  const done: R[] = [];
  let next = 0;
  const lane = async () => {
    for (let i = next++; i < items.length; i = next++)
      done[i] = await work(items[i]);
  };
  await Promise.all(Array.from({ length: 3 }, lane));
  return done;
}
for (const [boss, list] of Object.entries(SHEETS)) {
  if (asked.length && !asked.includes(boss)) continue;
  const pieces = (await each(list, sculpted)).flat();
  await Sculptor.work(async ({ page }) => {
    const sheet = await laySheet(page, pieces, 2048);
    writeFileSync(join(OUT, `${boss}.webp`), sheet.webp);
    writeFileSync(join(OUT, `${boss}.json`), JSON.stringify(sheet.cells));
    console.log(
      `${boss}: ${pieces.length} pictures, ${sheet.width}x${sheet.height}, ${Math.round(sheet.webp.length / 1024)} KB`,
    );
  });
}
