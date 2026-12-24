import { createHash } from "node:crypto";
const root = process.argv[2];
const { createRaidArena } = await import(`${root}/apps/server/src/raid-bosses.ts`);
const { BotBrain } = await import(`${root}/apps/server/src/bot.ts`);
const C = Object.getPrototypeOf(globalThis.crypto);
C.getRandomValues = (b: any) => { for (let i = 0; i < b.length; i++) b[i] = Math.floor(Math.random() * 2 ** (8 * b.BYTES_PER_ELEMENT)); return b; };
C.randomUUID = () => `uuid-${Math.random()}`;
const FOUR = ["voltkit", "lumoth", "pyranda", "duskveil"];
const bosses = (process.argv[3] ?? "gloomshade").split(",");
for (const boss of bosses) for (const variant of [undefined, "ascendant"]) for (const n of [1, 2, 4]) for (const seed of [11, 12, 13]) {
  let s = seed * 9973;
  Math.random = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  Date.now = () => 1.7e12;
  const a: any = createRaidArena("HASH", boss, { variant });
  for (let i = 0; i < n; i++) { a.add(`p${i}`, `P${i}`, FOUR[(i + seed) % 4]); }
  for (let i = 0; i < n; i++) a.bots.set(`p${i}`, new BotBrain(`p${i}`, "hard", seed * 7 + i));
  a.start(); for (let i = 0; i < n; i++) a.acknowledgeInstructions(`p${i}`);
  a.raid.seed = seed * 7919;
  const h = createHash("sha256"); let t = 0;
  for (; t < 30 * 300 && a.phase !== "finished"; t++) { a.tick(); h.update(JSON.stringify(a.snapshot())); }
  const pops = a.events?.length;
  console.log(boss, variant ?? "normal", n, seed, "ticks", t, "phase", a.raid.phase, a.phase, h.digest("hex").slice(0, 20));
}
