import { createHash } from "node:crypto";
import { webcrypto } from "node:crypto";
import { createRaidArena } from "../apps/server/src/raid-bosses.ts";
import { FIGHTER_IDS } from "../packages/shared/src/index.ts";

/** A small repeatable PRNG (mulberry32). */
function prng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}
/** The raid seeds itself through Web Crypto: make that repeatable here. */
function seedCrypto(seed: number) {
  const rand = prng(seed);
  const c = globalThis.crypto as Crypto;
  Object.defineProperty(c, "getRandomValues", {
    configurable: true,
    value: <T extends ArrayBufferView | null>(array: T): T => {
      if (array instanceof Uint32Array)
        for (let i = 0; i < array.length; i++)
          array[i] = Math.floor(rand() * 2 ** 32);
      else if (array instanceof Uint8Array)
        for (let i = 0; i < array.length; i++)
          array[i] = Math.floor(rand() * 256);
      return array;
    },
  });
  Math.random = prng(seed ^ 0x5bd1e995);
}
const only = process.argv[2] === "asc";
for (const boss of ["grumblecrag","tidewyrm","gloomshade","somnara","prismatail","emberwing","storm-twins"]) for (const n of [1, 2, 4]) for (const seed of (boss === "tidewyrm" ? [11, 222, 3333, 44444, 5, 66] : [11, 222])) {
  seedCrypto(seed * 31 + n);
  const a: any = createRaidArena("SAME", boss as any, { variant: only ? "ascendant" : undefined } as any);
  for (let i = 0; i < n; i++) a.add("p" + i, "P" + i, FIGHTER_IDS[(seed + i * 5) % FIGHTER_IDS.length]);
  a.start();
  for (let i = 0; i < n; i++) a.standIn("p" + i, "hard");
  a.phase = "playing";
  const h = createHash("sha256"); let sealed = 0;
  for (let t = 0; t < 30 * 260; t++) {
    a.tick(1 / 30);
    const now = a.raid.prisons?.length ?? 0; if (now > sealed) sealed++;
    if (t % 3 === 0) h.update(JSON.stringify([a.time, { ...a.raid, day: 0, resultId: 0, endedAt: 0, startedAt: 0 }, a.players.map((p: any) => [p.x, p.y, p.hp]), a.events.length]));
    if (t === 2400) for (const b of a.players) if (b.raidBoss) b.hp = Math.min(b.hp, a.raid.maxHp * 0.6);
    if (t === 4200) for (const b of a.players) if (b.raidBoss) b.hp = Math.min(b.hp, a.raid.maxHp * 0.3);
    if (a.raid.result) break;
  }
  console.log(n, seed, only, a.phase, a.raid.phase, a.raid.result, Math.round(a.time), sealed, h.digest("hex").slice(0, 16));
}
