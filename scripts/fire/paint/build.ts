// Paints the fire every skill burns with and writes the sheet the game loads:
//   npx tsx scripts/fire/paint/build.ts
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Sculptor, type Sculpture } from "../../boss-skills/paint/sculptor";
import { laySheet, type Loose } from "../../boss-skills/paint/sheet";
import { curled } from "./curled";
import { living } from "./living";

const OUT = join(
  fileURLToPath(new URL(".", import.meta.url)),
  "../../../apps/client/src/fire/sheet",
);
/** Texels a world px: the fire's, and its plain dark shapes'. */
const FINE = 1.3,
  COARSE = 0.6;
const LOOKS: Record<string, Sculpture[]> = { living, curled };
const asked = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });
await Promise.all(
  Object.entries(LOOKS).map(async ([look, list]) => {
    if (asked.length && !asked.includes(look)) return;
    await Sculptor.work(async (sculptor) => {
      const pieces: Loose[] = [];
      for (const s of list) {
        const density = s.name.endsWith("-ink") ? COARSE : FINE,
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
      writeFileSync(join(OUT, `${look}.webp`), sheet.webp);
      writeFileSync(join(OUT, `${look}.json`), JSON.stringify(sheet.cells));
      console.log(
        `${look}: ${pieces.length} pictures, ${sheet.width}x${sheet.height}, ${Math.round(sheet.webp.length / 1024)} KB`,
      );
    });
  }),
);
