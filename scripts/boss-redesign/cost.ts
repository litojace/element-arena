// What each boss costs, today's against its redesigns, turn about so a busy
// machine slows all alike.
//   npx tsx scripts/boss-redesign/cost.ts <boss,boss,…> [rounds]
import { openBlank, withPage } from "./browser";
import type { Cost } from "./page/cost";

const [, , bosses, rounds = "3"] = process.argv;
const LOOKS = ["", "a", "b"];
const middle = (values: number[]) =>
  [...values].sort((a, b) => a - b)[values.length >> 1];

for (const boss of bosses.split(",")) {
  const seen: Record<string, Cost[]> = {};
  for (let round = 0; round < Number(rounds); round++)
    for (const look of LOOKS)
      // A page of its own, so nothing painted before is reused.
      await withPage({ width: 1688, height: 780 }, async (page) => {
        await openBlank(page);
        const cost = await page.evaluate(
          async ({ root, boss, look }) => {
            const { measure } = await import(
              `/@fs${root}/scripts/boss-redesign/page/cost.ts`
            );
            return (await measure(boss, look)) as Cost;
          },
          { root: process.cwd(), boss, look },
        );
        (seen[look] ??= []).push(cost);
      });
  for (const look of LOOKS) {
    const of = (key: Exclude<keyof Cost, "parts" | "facings">) =>
      middle(seen[look].map((c) => c[key]));
    console.log(
      `${boss} ${look || "today"}: page ${of("pageMb").toFixed(2)} MB, painted in ${of("paintMs").toFixed(0)} ms, ` +
        `${of("images")} images, ${(of("coveredPx") / 1000).toFixed(0)}k px, frame ${of("frameMs").toFixed(2)} ms ` +
        `(${seen[look].map((c) => c.frameMs.toFixed(2)).join(" ")})`,
    );
    const [{ facings, parts }] = seen[look];
    console.log(
      `  each facing: ${facings.map((px) => `${(px / 1000).toFixed(1)}k`).join(" ")}`,
    );
    console.log(
      `  ${Object.entries(parts)
        .map(([name, px]) => `${name} ${(px / 1000).toFixed(1)}k`)
        .join(", ")}`,
    );
  }
}
