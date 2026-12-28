// Snoozaku the moon in one stance, from the sides asked for.
//   npx tsx scripts/boss-redesign/moon-look.ts <outDir> <name> [facings] [cue as JSON] [zoom]
// LINES=1 draws what it is built on over it.
// Facings: 0 the camera, 1 screen right and to us, 2 screen right … 7.
import { mkdirSync, writeFileSync } from "node:fs";
import { openBlank, withPage } from "./browser";
import type { MoonLook } from "./page/moon-look";

const [, , out, name, facings = "0,1,2,3,4", cue = "{}", zoom = "1.6"] =
  process.argv;
mkdirSync(out, { recursive: true });
const size = 380 * Number(zoom);
const views = facings.split(",").map(Number);
await Promise.all(
  views.map((facing) =>
    withPage({ width: 100, height: 100 }, async (page) => {
      await openBlank(page);
      const look: MoonLook = {
        facing,
        cue: JSON.parse(cue),
        zoom: Number(zoom),
        width: size,
        height: size,
        floor: 0.86,
        background: "#a9a2c8",
        lines: process.env.LINES === "1",
      };
      const url = await page.evaluate(
        async ({ root, look }) => {
          const { lookAtMoon } = await import(
            `/@fs${root}/scripts/boss-redesign/page/moon-look.ts`
          );
          return lookAtMoon(look);
        },
        { root: process.cwd(), look },
      );
      writeFileSync(
        `${out}/${name}-${facing}.png`,
        Buffer.from(url.split(",")[1], "base64"),
      );
    }),
  ),
);
