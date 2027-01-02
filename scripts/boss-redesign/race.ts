// What a boss's redesign costs a frame against today's, both in one page and
// frame about: finer than cost.ts, which gives the memory and the pixels.
//   npx tsx scripts/boss-redesign/race.ts <boss,boss,…> [moment,moment,…] [rounds] [look,look]
// Looks: ",a" is today against the redesign; "a,a" should come out even.
// A moment is written as for cost.ts: "3", "3:ascendant", "2:low".
// CPU_SLOWDOWN=4 slows the page's processor that many times, like a weak phone's.
import { openBlank, withPage } from "./browser";
import { momentOf } from "./moment";
import type { Race } from "./page/race";

const [, , bosses, moments = "1,2,3", rounds = "3", looks = ",2.0"] =
  process.argv;
const slowdown = Number(process.env.CPU_SLOWDOWN ?? 1);
const middle = (values: number[]) =>
  [...values].sort((a, b) => a - b)[values.length >> 1];

for (const boss of bosses.split(","))
  for (const when of moments.split(",")) {
    const runs: Race[] = [];
    for (let round = 0; round < Number(rounds); round++)
      await withPage({ width: 1688, height: 780 }, async (page) => {
        await openBlank(page);
        if (slowdown > 1)
          await (
            await page.context().newCDPSession(page)
          ).send("Emulation.setCPUThrottlingRate", { rate: slowdown });
        runs.push(
          await page.evaluate(
            async ({ root, boss, moment, looks }) => {
              const { race } = await import(
                `/@fs${root}/scripts/boss-redesign/page/race.ts`
              );
              return (await race(boss, moment, looks)) as Race;
            },
            {
              root: process.cwd(),
              boss,
              moment: momentOf(when),
              looks: looks.split(","),
            },
          ),
        );
      });
    const of = (key: keyof Race) => middle(runs.map((r) => r[key])).toFixed(2);
    console.log(
      `${boss} ${when}: today ${of("today")} ms, redesign ${of("design")} ms, ` +
        `${of("more")} ms more frame by frame (${runs.map((r) => r.more.toFixed(2)).join(" ")})`,
    );
  }
