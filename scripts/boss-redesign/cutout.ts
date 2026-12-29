// A redesigned boss cut out of the game, large and on nothing, for the
// paintings made of it. The visual harness is up on VISUAL_PORT (4291):
//   npx tsx scripts/boss-redesign/cutout.ts <out.png> <boss> <look> [cue as JSON] [pieces]
// The cue is what its rig is told, e.g. '{"angle":1.57}' to face us;
// the pieces a pattern for their names, e.g. '^(ball|heart)', all if left out.
import { writeFileSync } from "node:fs";
import { openBlank, withPage } from "./browser";
import type { BossDesigns } from "../../apps/client/src/boss-redesign/registry";

const [, , out, boss, look, cue = "{}", only] = process.argv;
if (!look)
  throw Error("Usage: cutout.ts <out.png> <boss> <look> [cue] [pieces]");
await withPage({ width: 200, height: 200 }, async (page) => {
  await openBlank(page);
  const png = await page.evaluate(
    async ({ boss, look, cue, only, from }) => {
      const { paintCutout } = (await import(
        /* @vite-ignore */ from
      )) as typeof import("./page/cutout");
      return paintCutout(boss, look, cue, only);
    },
    {
      boss: boss as keyof BossDesigns,
      look,
      cue: JSON.parse(cue) as object,
      only,
      from: `/@fs${new URL("./page/cutout.ts", import.meta.url).pathname}`,
    },
  );
  writeFileSync(out, Buffer.from(png, "base64"));
});
