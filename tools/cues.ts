import { readFileSync } from "node:fs";
const [root, ...dumps] = process.argv.slice(2);
const { RaidTracker } = await import(`${root}/apps/client/src/game-audio/raid-tracker.ts`);
for (const d of dumps) {
  const { snaps } = JSON.parse(readFileSync(d, "utf8"));
  for (const reach of [0.9, 1.6, 3.5]) {
  const t = new RaidTracker(() => reach);
  for (const s of snaps) for (const c of t.observe(s)) if (c.what !== "begins") console.log(d.split("/").at(-1), reach, s.time.toFixed(2), JSON.stringify(c));
}
}
