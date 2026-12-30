/**
 * The game's own fire, as large and as smooth as a film needs it: the shapes
 * of scripts/fire/paint, painted finer and with more pictures to a loop.
 *   npx tsx scripts/series/props/fire/bake.mts
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Sculptor } from "../../../boss-skills/paint/sculptor";
import { laySheet, type Loose } from "../../../boss-skills/paint/sheet";
import { SHEETS } from "../../../fire/paint/manners";
import { BAKED, PICTURES } from "./baked";
import { oneBody } from "./one-body";

const OUT = fileURLToPath(new URL(".", import.meta.url)),
  /** Texels a px of the game's; a tail comes near the lens. */
  FINE = 3.6,
  LARGE: Readonly<Record<string, number>> = { tail: 6 },
  /** Those that stand or fly alone. */
  ALONE: ReadonlySet<string> = new Set(["tail", "lick"]),
  WIDEST = 8192;

for (const [burns, names] of Object.entries(BAKED))
  await Sculptor.work(async (sculptor) => {
    const pieces: Loose[] = [];
    for (const name of names) {
      const shape = SHEETS[burns as keyof typeof BAKED].find(
        (it) => it.name === name,
      );
      if (!shape) throw new Error(`No ${name} in the game's ${burns} fire`);
      const { seed } = shape.frames[0],
        density = LARGE[name] ?? FINE,
        frames = Array.from({ length: PICTURES }, (_, i) => ({
          ...{ t: i / PICTURES, seed },
        }));
      const painted = await sculptor.frames(
        { ...shape, frames },
        { density, samples: 2 },
      );
      for (const [i, png] of painted.entries())
        pieces.push({
          name: `${name}-${i}`,
          png: ALONE.has(name) ? await oneBody(sculptor.page, png) : png,
          density,
          ...{ ax: shape.ax * density, ay: shape.ay * density },
        });
    }
    const { webp, width, height, cells } = await laySheet(
      ...([sculptor.page, pieces, WIDEST] as const),
    );
    writeFileSync(join(OUT, `${burns}.webp`), webp);
    writeFileSync(join(OUT, `${burns}.json`), `${JSON.stringify(cells)}\n`);
    console.log(
      `${burns}: ${pieces.length} pictures, ${width}x${height}, ${Math.round(webp.length / 1024)} KB`,
    );
  });
