// Paints the fire every skill burns with and writes the sheets the game loads:
//   npx tsx scripts/fire/paint/build.ts [molten|coals|ghost|candle]
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Sculptor } from "../../boss-skills/paint/sculptor";
import { laySheet, type Loose } from "../../boss-skills/paint/sheet";
import { SHEETS } from "./manners";

const OUT = join(
  fileURLToPath(new URL(".", import.meta.url)),
  "../../../apps/client/src/fire/sheet",
);
/** Texels a world px: the fire's, fire's wound round a funnel, which is seen
 * wider than it is painted, and its plain dark shapes'. */
const FINE = 1.3,
  WOUND = 1.5,
  COARSE = 0.6,
  /** One as large as a breath, never seen closer than it is painted. */
  LARGE: Record<string, number> = { breath: 0.85 };
const asked = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
await Promise.all(
  Object.entries(SHEETS).map(async ([name, list]) => {
    if (asked.length && !asked.includes(name)) return;
    await Sculptor.work(async (sculptor) => {
      const pieces: Loose[] = [];
      for (const s of list) {
        const density = s.name.endsWith("-ink")
            ? COARSE
            : s.endless
              ? WOUND
              : (LARGE[s.name] ?? FINE),
          frames = await sculptor.frames(s, { density, samples: 3 });
        frames.forEach((png, i) =>
          pieces.push({
            name: `${s.name}-${i}`,
            png,
            ax: s.ax * density,
            ay: s.ay * density,
            density,
            keep: s.endless ? "height" : undefined,
          }),
        );
      }
      const sheet = await laySheet(sculptor.page, pieces, 2048);
      writeFileSync(join(OUT, `${name}.webp`), sheet.webp);
      writeFileSync(join(OUT, `${name}.json`), JSON.stringify(sheet.cells));
      console.log(
        `${name}: ${pieces.length} pictures, ${sheet.width}x${sheet.height}, ${Math.round(sheet.webp.length / 1024)} KB`,
      );
    });
  }),
);
