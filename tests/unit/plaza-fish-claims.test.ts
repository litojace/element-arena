import { describe, expect, it, vi } from "vitest";
import {
  registerPlazaHandlers,
  type PlazaContext,
} from "../../apps/server/src/handlers/plaza";
import { PlazaWorld } from "../../apps/server/src/plaza";
import {
  PLAZA_FIGHT,
  plazaFightStart,
  plazaFightStep,
  type PlazaFightRarity,
} from "../../packages/shared/src/plaza-fight";
import {
  PLAZA_FISH_KNOWN,
  PLAZA_FISHING,
  PLAZA_SPOTS,
  type PlazaRecord,
} from "../../packages/shared/src/plaza";

// One cast is one catch, whatever a browser sends (handlers/plaza.ts): the
// server names the fish, the prize and its receipt. What the database then
// pays for a receipt: tests/integration/plaza-fish-prizes.test.ts.
type Answer = Record<string, unknown>;
type Handler = (data: unknown, cb: (answer: Answer) => void) => void;

const NOON = Date.parse("2026-12-26T20:00:00.000Z");
const SPOT = PLAZA_SPOTS.find((s) => s.id === "fish")!;

/** A Plaza and what it records, with a way to connect a browser to it. */
function plaza() {
  const world = new PlazaWorld(() => 0),
    records: (Omit<PlazaRecord, "player"> & { key: string })[] = [];
  /** A browser of the player `account` that stands at the pond. */
  const connect = (id: string, account = "acc-1") => {
    const on = new Map<string, Handler>();
    const socket = {
      id,
      data: {},
      emit: vi.fn(),
      on: (event: string, handler: Handler) => on.set(event, handler),
    };
    registerPlazaHandlers(
      socket as never,
      {
        allowed: () => true,
        reply: (cb: (a: Answer) => void, value: Answer) => cb(value),
        fail: (cb: (a: Answer) => void, error: string) =>
          cb({ ok: false, error }),
        recordPlaza: (key: string, event: Omit<PlazaRecord, "player">) =>
          records.push({ key, ...event }),
        plaza: world,
      } as unknown as PlazaContext,
    );
    const profile = {
      name: "Ann",
      title: null,
      titleColor: null,
      level: null,
      character: "voltkit",
      skin: null,
    };
    world.join(id, account, profile, Date.now(), undefined, PLAZA_FISH_KNOWN);
    Object.assign(world.bodyOf(id)!, { x: SPOT.x, y: SPOT.y });
    return (data: unknown) => {
      let answer: Answer = {};
      on.get("plaza-fish")!(data, (a) => (answer = a));
      return answer;
    };
  };
  return { world, records, connect };
}
/** Presses and let-goes that land the fish of this fight. */
function winning(seed: number, rarity: PlazaFightRarity) {
  const f = plazaFightStart(seed, rarity),
    moves: number[] = [];
  let holding = false;
  while (f.result === "going") {
    const want = f.tension < (f.lo + f.hi) / 2;
    if (want !== holding) moves.push(f.tick);
    holding = want;
    plazaFightStep(f, holding);
  }
  expect(f.result).toBe("caught");
  return { moves, ms: f.tick * PLAZA_FIGHT.tickMs };
}
/** Cast, wait for the bite and hook it; returns the moves that land it. */
function hook(
  world: PlazaWorld,
  ask: (data: unknown) => Answer,
  extra: Answer = {},
) {
  expect(ask({ act: "cast", tz: 0, ...extra })).toEqual({ ok: true });
  vi.setSystemTime(Date.now() + PLAZA_FISHING.biteMinMs + 50);
  world.step(1 / 30, Date.now());
  const hooked = ask({ act: "reel", ...extra });
  expect(hooked).toMatchObject({ ok: true, hooked: true });
  const { moves, ms } = winning(
    hooked.seed as number,
    hooked.rarity as PlazaFightRarity,
  );
  vi.setSystemTime(Date.now() + ms);
  return moves;
}
const atNoon = (test: () => void) => () => {
  vi.useFakeTimers({ now: NOON });
  try {
    test();
  } finally {
    vi.useRealTimers();
  }
};

describe("claiming a catch", () => {
  it(
    "is one record for one cast, however often it is sent",
    atNoon(() => {
      const { world, records, connect } = plaza(),
        ask = connect("phone");
      const moves = hook(world, ask);
      const first = ask({ act: "land", moves });
      expect(first).toMatchObject({ ok: true });
      for (let i = 0; i < 3; i++)
        expect(ask({ act: "land", moves })).toMatchObject({ ok: false });
      expect(records).toHaveLength(1);
      expect(records[0].receipt).toBe(first.receipt);
    }),
  );

  it(
    "takes nothing from the browser but its presses: not the fish, the prize, the champion or the receipt",
    atNoon(() => {
      const { world, records, connect } = plaza(),
        ask = connect("phone");
      const wish = {
        fish: "solar-marlin",
        ref: "solar-marlin",
        rarity: "legendary",
        prize: { kind: "coins", amount: 25 },
        character: "astrabun",
        receipt: "00000000-0000-4000-8000-000000000001",
        coins: 50,
        gift: true,
        perfect: true,
      };
      const moves = hook(world, ask, wish);
      const picked = world.lineOf("phone")!.fish;
      expect(picked).not.toBe(wish.fish);
      const random = vi.spyOn(Math, "random").mockReturnValue(0);
      const landed = ask({ act: "land", moves, ...wish });
      random.mockRestore();
      expect(landed).toMatchObject({ ok: true, fish: picked });
      expect(landed.receipt).not.toBe(wish.receipt);
      // The answer doesn't name the prize: only the database says it is paid.
      expect(landed).not.toHaveProperty("prize");
      expect(records).toHaveLength(1);
      expect(records[0]).toMatchObject({
        ref: picked,
        receipt: landed.receipt,
        prize: { kind: "shard", amount: 1 },
        character: "voltkit",
        gift: false,
      });
    }),
  );

  it(
    "belongs to the connection that cast: a second device or a reconnect can't land it",
    atNoon(() => {
      for (const next of ["tablet", "phone again"]) {
        const { world, records, connect } = plaza(),
          phone = connect("phone");
        const moves = hook(world, phone);
        // A player is in the Plaza once: the newer connection takes over.
        if (next === "phone again") world.leave("phone");
        const newer = connect(next);
        expect(newer({ act: "land", moves }), next).toMatchObject({
          ok: false,
        });
        expect(phone({ act: "land", moves }), next).toMatchObject({
          ok: false,
        });
        expect(records, next).toEqual([]);
      }
    }),
  );
});
