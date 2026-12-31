// The balloon Lumiwick in a pose, plain and with its construction lines on top:
// blue its hoop, bowl and the ground, cyan its chains, green its ribbons from
// the shoulder, magenta its skewer from the hand. The harness is up on
// VISUAL_PORT (4291):
//   npx tsx scripts/boss-redesign/construction.ts <outDir> <name=cue as JSON> …
// writes <name>.png and <name>-lines.png for each.
import { mkdirSync, writeFileSync } from "node:fs";
import { openBlank, withPage } from "./browser";

const [, , out, ...asked] = process.argv;
if (!asked.length) throw Error("Usage: construction.ts <outDir> <name=cue> …");
mkdirSync(out, { recursive: true });
for (const one of asked) {
  const cut = one.indexOf("="),
    name = one.slice(0, cut),
    cue = JSON.parse(one.slice(cut + 1)) as object;
  await withPage({ width: 200, height: 200 }, async (page) => {
    await openBlank(page);
    const [plain, lines] = await page.evaluate(
      async ({ cue, from }) => {
        const { paintConstruction } = (await import(
          /* @vite-ignore */ from
        )) as typeof import("./page/construction");
        return paintConstruction(cue);
      },
      {
        cue,
        from: `/@fs${new URL("./page/construction.ts", import.meta.url).pathname}`,
      },
    );
    writeFileSync(`${out}/${name}.png`, Buffer.from(plain, "base64"));
    writeFileSync(`${out}/${name}-lines.png`, Buffer.from(lines, "base64"));
  });
}
