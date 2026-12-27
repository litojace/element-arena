// What each boss costs, today's against its redesigns, turn about so a busy
// machine slows all alike.
//   npx tsx scripts/boss-redesign/cost.ts <boss,boss,…> [rounds] [phase[:ascendant][:low][:4copies][:wind-up]] [look,look]
// Looks: ",a" is version 1's against the redesign; "a,crowned" two redesigns.
// e.g. "3" for the last chapter, "2:slam" winding up a slam in the second.
import { openBlank, withPage } from "./browser";
import { momentOf } from "./moment";
import type { Cost } from "./page/cost";

const [, , bosses, rounds = "3", when = "1", looks = ",a"] = process.argv;
const moment = momentOf(when);
/** Each way of drawing it: today's, or the design from the picture it ships as. */
const WAYS = looks
  .split(",")
  .map((look) =>
    look
      ? { name: `${look}, as a picture`, look, shipped: true }
      : { name: "today", look },
  );
const middle = (values: number[]) =>
  [...values].sort((a, b) => a - b)[values.length >> 1];

for (const boss of bosses.split(",")) {
  const seen: Record<string, Cost[]> = {};
  for (let round = 0; round < Number(rounds); round++)
    // Turn about who goes first: what runs second can find the machine warm.
    for (const { name, look, shipped } of round % 2
      ? [...WAYS].reverse()
      : WAYS)
      // A page of its own, so nothing painted before is reused.
      await withPage({ width: 1688, height: 780 }, async (page) => {
        await openBlank(page);
        const cost = await page.evaluate(
          async ({ root, boss, look, shipped, moment }) => {
            const { measure } = await import(
              `/@fs${root}/scripts/boss-redesign/page/cost.ts`
            );
            return (await measure(boss, look, shipped, moment)) as Cost;
          },
          { root: process.cwd(), boss, look, shipped, moment },
        );
        (seen[name] ??= []).push(cost);
      });
  for (const { name } of WAYS) {
    const of = (key: Exclude<keyof Cost, "parts" | "facings">) =>
      middle(seen[name].map((c) => c[key]));
    console.log(
      `${boss} ${name}: page ${of("pageMb").toFixed(2)} MB, first frame ${of("paintMs").toFixed(0)} ms, ` +
        `${of("images")} images in ${of("drawCalls")} draw calls, ${(of("coveredPx") / 1000).toFixed(0)}k px, frame ${of("frameMs").toFixed(2)} ms, at best ${Math.min(...seen[name].map((c) => c.frameMs)).toFixed(2)} ` +
        `(${seen[name].map((c) => c.frameMs.toFixed(2)).join(" ")}), ` +
        `placing it ${of("placeMs").toFixed(3)} ms`,
    );
    const [{ facings, parts }] = seen[name];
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
