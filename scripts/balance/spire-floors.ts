/**
 * How often a lone Normal stand-in clears Spire floors, as the zones'
 * play-tests play them (tests/unit/spire-zone5.test.ts): with the blessings
 * it would hold on a climb from its zone's first floor. For a change to the
 * bots or to a champion that fights there as an Echo.
 *
 *   npx tsx scripts/balance/spire-floors.ts <floors> <seeds> [raider=halcyra] [first seed=1]
 *
 * <floors>: a comma list, or champion:<id> for every wave and elite floor
 * with that Echo.
 */
import type { CharacterId } from "../../packages/shared/src/index.ts";
import { RULES, type Fighter } from "../../packages/shared/src/index.ts";
import {
  SPIRE_FLOORS,
  spireBlessingOffer,
} from "../../packages/shared/src/spire.ts";
import { createSpireArena } from "../../apps/server/src/spire.ts";

const [list, seeds, raider = "halcyra", first = "1"] = process.argv.slice(2);
if (!list || !+seeds)
  throw new Error(
    "usage: spire-floors.ts <floors|champion:id> <seeds> [raider] [first seed]",
  );
const echo = list.startsWith("champion:") ? list.slice(9) : undefined;
const floors = echo
  ? Object.entries(SPIRE_FLOORS)
      .filter(([, f]) =>
        [
          ...f.waves.flat(),
          ...(f.elite ? [f.elite.captain, ...f.elite.escorts] : []),
        ].some((e) => e.character === echo),
      )
      .map(([n]) => +n)
  : list.split(",").map(Number);

/** The rooms seed themselves through Web Crypto: make that repeatable. */
function seedCrypto(seed: number) {
  let s = seed >>> 0;
  Object.defineProperty(globalThis.crypto, "getRandomValues", {
    configurable: true,
    value: (buffer: Uint32Array) => {
      for (let i = 0; i < buffer.length; i++) {
        s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
        buffer[i] = s;
      }
      return buffer;
    },
  });
}

function clears(floor: number, seed: number) {
  seedCrypto(seed * 7919);
  const { zone } = SPIRE_FLOORS[floor];
  const a = createSpireArena(`SIM${seed}`, zone);
  a.add("p0", "P0", raider as CharacterId);
  a.configureSpire({ startFloor: floor, ceiling: floor });
  a.start();
  const mine = (a.raid.spire!.blessings.p0 = {} as Record<string, number>);
  for (let f = (zone - 1) * 10 + 2; f <= floor; f++) {
    const offer = spireBlessingOffer(a.spire.seed, f, 0, mine)[0];
    mine[offer] = (mine[offer] ?? 0) + 1;
  }
  (a as unknown as { applyBlessings(p: Fighter): void }).applyBlessings(
    a.heroes()[0],
  );
  a.standIn("p0");
  a.acknowledgeInstructions("p0");
  const dt = 1 / RULES.tick;
  for (let t = 0; t < 400 && !a.raid.result; t += dt) a.tick(dt);
  return a.raid.spire!.best >= floor;
}

let total = 0;
for (const floor of floors) {
  let won = 0;
  for (let s = 0; s < +seeds; s++) if (clears(floor, +first + s)) won++;
  total += won;
  console.log(`floor ${floor}: ${won}/${seeds}`);
}
console.log(`all: ${total}/${floors.length * +seeds}`);
