// What each boss costs, today's against its redesigns, turn about so a busy
// machine slows all alike.
//   npx tsx scripts/boss-redesign/cost.ts <boss,boss,…> [rounds] [phase[:ascendant][:low][:4copies][:wind-up]]
// e.g. "3" for the last chapter, "2:slam" winding up a slam in the second.
import { openBlank, withPage } from "./browser";
import type { Cost, Moment } from "./page/cost";

const [, , bosses, rounds = "3", when = "1"] = process.argv;
const [phase, ...rest] = when.split(":");
const moment: Moment = {
  phase: Number(phase) as Moment["phase"],
  variant: rest.includes("ascendant") ? "ascendant" : undefined,
  low: rest.includes("low"),
  copies: Number(rest.find((word) => word.endsWith("copies"))?.[0] ?? 0),
  windUp: rest.find(
    (word) => !/^(ascendant|low|\dcopies)$/.test(word),
  ) as Moment["windUp"],
};
/** Each way of drawing it: today's, a design painted on the spot, or loaded. */
const WAYS = [
  { name: "today", look: "" },
  { name: "a, painted", look: "a" },
  { name: "a, as a picture", look: "a", shipped: true },
];
const middle = (values: number[]) =>
  [...values].sort((a, b) => a - b)[values.length >> 1];

for (const boss of bosses.split(",")) {
  const seen: Record<string, Cost[]> = {};
  for (let round = 0; round < Number(rounds); round++)
    for (const { name, look, shipped } of WAYS)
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
        `${of("images")} images in ${of("drawCalls")} draw calls, ${(of("coveredPx") / 1000).toFixed(0)}k px, frame ${of("frameMs").toFixed(2)} ms ` +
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
