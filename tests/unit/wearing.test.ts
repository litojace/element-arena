import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiProblem, unreachable } from "../../apps/client/src/net/api-problem";
import {
  choicePatience,
  patiently,
  readPatience,
} from "../../apps/client/src/net/patience";
import {
  AccountNews,
  AFTER_OWN_MS,
  OWN_NEWS_MS,
} from "../../apps/client/src/wearing/account-news";
import {
  Outbox,
  SAVED_HOLDS_MS,
  TAP_LONGEST_MS,
  TAP_QUIET_MS,
} from "../../apps/client/src/wearing/outbox";
import { pieceSender } from "../../apps/client/src/wearing/send-pieces";
import { Wardrobe } from "../../apps/client/src/wearing/wardrobe";
import { economyWith, petsWith } from "../../apps/client/src/wearing/worn";
import type { Economy } from "../../packages/shared/src/shop";
import type { WearPiece } from "../../packages/shared/src/wearing";

/*
 * Tapping fast through skins and avatars (30 Dec 2026: "too many requests"):
 * wearing/ sends only the last choice, and never lets an older one win.
 */
beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});
const avatar = (id: string): WearPiece => ({ kind: "avatar", avatar: id });
const skin = (n: string): WearPiece => ({
  kind: "skin",
  champion: "voltkit",
  skin: n,
  stage: 1,
});
const problem = (status: number, retryAfterMs?: number) =>
  new ApiProblem("No.", true, status, undefined, retryAfterMs);

/** An outbox whose server answers when told to. */
function slowOutbox(most = 32) {
  const sent: WearPiece[][] = [];
  const answers: ((problems?: unknown[]) => void)[] = [];
  const leaving: boolean[] = [];
  let flying = 0,
    mostFlying = 0;
  const outbox = new Outbox({
    most,
    changed: () => {},
    now: () => Date.now(),
    send: (pieces, how) => {
      sent.push([...pieces]);
      leaving.push(how.leaving);
      mostFlying = Math.max(mostFlying, ++flying);
      return new Promise((done) =>
        answers.push((problems) => {
          flying--;
          done(problems ?? pieces.map(() => undefined));
        }),
      );
    },
  });
  return { outbox, sent, answers, leaving, mostFlying: () => mostFlying };
}

describe("many taps in a row", () => {
  it("send only the last choice, once the tapping stops", async () => {
    const { outbox, sent, answers } = slowOutbox();
    const all = [];
    for (let i = 0; i < 40; i++) {
      all.push(outbox.choose([avatar(`a${i}`)]));
      expect(outbox.choices()).toEqual([avatar(`a${i}`)]);
      await vi.advanceTimersByTimeAsync(20);
    }
    await vi.advanceTimersByTimeAsync(TAP_QUIET_MS);
    expect(sent).toEqual([[avatar("a39")]]);
    answers[0]();
    // Every tap is answered for, none with an error.
    expect(await Promise.all(all)).toEqual(all.map(() => []));
    expect(outbox.busy).toBe(false);
  });
  it("are saved now and then when they never stop", async () => {
    const { outbox, sent, answers } = slowOutbox();
    for (let i = 0; i < 40; i++) {
      void outbox.choose([avatar(`a${i}`)]);
      await vi.advanceTimersByTimeAsync(200);
      answers.at(-1)?.();
    }
    expect(sent.length).toBeGreaterThan(1);
    expect(sent.length).toBeLessThanOrEqual(
      Math.ceil((40 * 200) / TAP_LONGEST_MS) + 1,
    );
  });
  it("never have two requests under way", async () => {
    const { outbox, sent, answers, mostFlying } = slowOutbox();
    void outbox.choose([skin("one")]);
    await vi.advanceTimersByTimeAsync(TAP_QUIET_MS);
    void outbox.choose([skin("two")]);
    void outbox.flush();
    void outbox.choose([skin("three"), avatar("a")]);
    await vi.advanceTimersByTimeAsync(5000);
    expect(sent).toHaveLength(1);
    expect(outbox.choices()).toEqual([skin("one"), skin("three"), avatar("a")]);
    answers[0]();
    await vi.advanceTimersByTimeAsync(5000);
    expect(sent[1]).toEqual([skin("three"), avatar("a")]);
    expect(mostFlying()).toBe(1);
  });
  it("go in parts when one request can't hold them all", async () => {
    const { outbox, sent, answers } = slowOutbox(2);
    const slots = ["aura", "entrance", "frame"] as const;
    const done = outbox.choose(
      slots.map((slot) => ({ kind: "look", slot, item: null }) as const),
      { now: true },
    );
    await vi.advanceTimersByTimeAsync(0);
    answers[0]();
    await vi.advanceTimersByTimeAsync(0);
    answers[1]();
    expect(await done).toEqual([]);
    expect(sent.map((s) => s.length)).toEqual([2, 1]);
  });
});

describe("a refusal", () => {
  it("drops the choice, and is told", async () => {
    const { outbox, answers } = slowOutbox();
    const done = outbox.choose([avatar("a")], { now: true });
    await vi.advanceTimersByTimeAsync(0);
    const no = problem(400);
    answers[0]([no]);
    expect(await done).toEqual([{ piece: avatar("a"), error: no }]);
    expect(outbox.choices()).toEqual([]);
    expect(outbox.saved()).toEqual([]);
  });
  it("of an older choice is nobody's business", async () => {
    const { outbox, answers } = slowOutbox();
    const first = outbox.choose([avatar("a")], { now: true });
    await vi.advanceTimersByTimeAsync(0);
    void outbox.choose([avatar("b")]);
    answers[0]([problem(400)]);
    expect(await first).toEqual([]);
    expect(outbox.choices()).toEqual([avatar("b")]);
  });
});

describe("leaving", () => {
  it("sends what waits at once, in a request that outlives the page", async () => {
    const { outbox, sent, answers, leaving } = slowOutbox();
    void outbox.choose([avatar("a")]);
    const gone = outbox.flush({ leaving: true });
    await vi.advanceTimersByTimeAsync(0);
    expect(sent).toEqual([[avatar("a")]]);
    expect(leaving).toEqual([true]);
    answers[0]();
    await gone;
    expect(outbox.busy).toBe(false);
  });
  it("as another player sends and shows nothing of the last one's", async () => {
    const { outbox, sent, answers } = slowOutbox();
    void outbox.choose([avatar("a")], { now: true });
    await vi.advanceTimersByTimeAsync(0);
    void outbox.choose([avatar("b")]);
    outbox.clear();
    void outbox.choose([avatar("mine")]);
    answers[0]();
    await vi.advanceTimersByTimeAsync(TAP_QUIET_MS);
    expect(sent).toEqual([[avatar("a")], [avatar("mine")]]);
    expect(outbox.saved()).toEqual([]);
  });
});

/** A wardrobe whose requests the test answers. */
function wardrobe() {
  const asked: {
    path: string;
    body: any;
    answer(value: unknown): void;
    refuse(error: unknown): void;
  }[] = [];
  const said: string[] = [];
  let told = 0;
  const w = new Wardrobe({
    ask: (path, body) =>
      new Promise((answer, refuse) =>
        asked.push({ path, body, answer, refuse }),
      ),
    changed: () => told++,
    progress: () => {},
    saved: () => {},
    say: (line) => said.push(line),
  });
  return { w, asked, said, told: () => told };
}
const economy = (worn: string, balance = 100) =>
  ({
    balance,
    owned: [],
    looks: { voltkit: { skin: worn, stage: 1 } },
  }) as unknown as Economy;
const wornSkin = (e: Economy | undefined) => e?.looks.voltkit?.skin;

describe("what shows", () => {
  it("is told within the tap itself, once for a whole set", async () => {
    const { w, told } = wardrobe();
    void w.tap([skin("new"), avatar("a")]);
    expect(told()).toBe(1);
    await Promise.resolve();
    expect(told()).toBe(1);
  });

  it("is the choice at once, and what is truly worn after a refusal", async () => {
    const { w, asked, said } = wardrobe();
    w.economy.saved = economy("old");
    const tap = w.tap([skin("new")]);
    expect(wornSkin(w.economy.shown)).toBe("new");
    expect(wornSkin(w.economy.saved)).toBe("old");
    await vi.advanceTimersByTimeAsync(TAP_QUIET_MS);
    asked[0].answer({
      ok: true,
      refused: [{ at: 0, status: 400, error: "Unlock this skin first." }],
    });
    await tap;
    expect(wornSkin(w.economy.shown)).toBe("old");
    expect(said).toHaveLength(1);
  });
  it("says one line for a whole set that was refused", async () => {
    const { w, asked, said } = wardrobe();
    const tap = w.tap([skin("a"), avatar("b")]);
    await vi.advanceTimersByTimeAsync(TAP_QUIET_MS);
    asked[0].refuse(problem(400));
    await vi.advanceTimersByTimeAsync(0);
    asked[1].refuse(problem(400));
    await vi.advanceTimersByTimeAsync(0);
    asked[2].refuse(problem(400));
    await tap;
    expect(said).toHaveLength(1);
  });
  it("is never an older choice from a late answer", async () => {
    const { w, asked } = wardrobe();
    w.economy.saved = economy("old");
    void w.tap([skin("one")]);
    await vi.advanceTimersByTimeAsync(TAP_QUIET_MS);
    void w.tap([skin("two")]);
    asked[0].answer({ ok: true, refused: [], economy: economy("one", 5) });
    await vi.advanceTimersByTimeAsync(0);
    expect(wornSkin(w.economy.shown)).toBe("two");
    // Coins may have been spent since: the answer doesn't bring them back.
    expect(w.economy.saved?.balance).toBe(100);
    await vi.advanceTimersByTimeAsync(TAP_QUIET_MS);
    asked[1].answer({ ok: true, refused: [], economy: economy("two") });
    await vi.advanceTimersByTimeAsync(0);
    expect(wornSkin(w.economy.shown)).toBe("two");
    // A load that was asked for before the choice was saved lands now.
    w.economy.saved = economy("old", 70);
    expect(wornSkin(w.economy.shown)).toBe("two");
    expect(w.economy.shown?.balance).toBe(70);
    // Much later, the server is right again (another device).
    await vi.advanceTimersByTimeAsync(SAVED_HOLDS_MS + 1);
    w.economy.saved = economy("phone");
    expect(wornSkin(w.economy.shown)).toBe("phone");
  });
  it("is nothing before the account has loaded", () => {
    const { w } = wardrobe();
    expect(w.economy.shown).toBeUndefined();
    void w.tap([skin("new"), avatar("a")]);
    expect(w.economy.shown).toBeUndefined();
    expect(w.avatar.shown).toBe("a");
  });
  it("is the same object until something changed", () => {
    const { w } = wardrobe();
    w.economy.saved = economy("old");
    void w.tap([skin("new")]);
    expect(w.economy.shown).toBe(w.economy.shown);
  });
  it("wears a pet's classic look as no skin, as the server does", () => {
    const pets = { active: null, wearing: { sproutling: "x" } } as never;
    const next = petsWith(pets, {
      kind: "pet",
      species: "sproutling",
      skin: "pet-sproutling-classic",
    });
    expect(next).toMatchObject({ active: "sproutling", wearing: {} });
  });
  it("takes a skin off", () => {
    expect(
      economyWith(economy("old"), {
        kind: "skin",
        champion: "voltkit",
        skin: null,
        stage: 1,
      })?.looks,
    ).toEqual({});
  });
});

describe("before a match", () => {
  it("waits for the choice to be saved, but not for ever", async () => {
    const { w, asked } = wardrobe();
    expect(w.settle()).toBeUndefined();
    void w.tap([skin("new")]);
    let ready = false;
    void w.settle()!.then(() => (ready = true));
    await vi.advanceTimersByTimeAsync(0);
    expect(asked).toHaveLength(1);
    expect(ready).toBe(false);
    await vi.advanceTimersByTimeAsync(2500);
    expect(ready).toBe(true);
  });
});

describe("a server from before 2.0", () => {
  it("is asked piece by piece, and only once for /api/wear", async () => {
    const paths: string[] = [];
    const send = pieceSender({
      ask: async (path) => {
        paths.push(path);
        if (path === "/api/wear") throw problem(404);
        if (path === "/api/account/avatar") throw problem(400);
        return { ok: true };
      },
      saved: () => {},
    });
    const how = { leaving: false };
    const problems = await send([skin("a"), avatar("b")], how);
    expect(problems[0]).toBeUndefined();
    expect(problems[1]).toBeInstanceOf(ApiProblem);
    await send([skin("c")], how);
    expect(paths).toEqual([
      "/api/wear",
      "/api/shop/equip",
      "/api/account/avatar",
      "/api/shop/equip",
    ]);
  });
});

describe("asking again quietly", () => {
  const run = async (errors: unknown[], patience: typeof choicePatience) => {
    const waits: number[] = [];
    let asks = 0;
    const answer = await patiently(
      async () => {
        const error = errors[asks++];
        if (error) throw error;
        return "yes";
      },
      patience,
      async (ms) => void waits.push(ms),
    ).catch((error) => error);
    return { answer, waits, asks };
  };
  it("waits as long as the server says after a 429", async () => {
    expect(await run([problem(429, 3000)], choicePatience)).toEqual({
      answer: "yes",
      waits: [3000],
      asks: 2,
    });
    expect(await run([problem(429), problem(429)], choicePatience)).toEqual({
      answer: "yes",
      waits: [2000, 4000],
      asks: 3,
    });
  });
  it("tries a choice again without an answer, never after a refusal", async () => {
    const lost = unreachable("/api/wear", new Error("offline"));
    expect((await run([lost], choicePatience)).answer).toBe("yes");
    expect((await run([lost, lost, lost], choicePatience)).answer).toBe(lost);
    expect((await run([problem(400)], choicePatience)).asks).toBe(1);
  });
  it("a read waits only a few seconds", async () => {
    expect((await run([problem(429, 1000)], readPatience)).answer).toBe("yes");
    expect((await run([problem(429, 30_000)], readPatience)).asks).toBe(1);
    expect((await run([problem(500)], readPatience)).asks).toBe(1);
  });
});

describe("account-changed", () => {
  const news = (busy = () => false) => {
    const loads: (string | undefined)[] = [];
    const n = new AccountNews({
      refresh: async (what) => void loads.push(what),
      busy,
      now: () => Date.now(),
    });
    return { n, loads };
  };
  it("loads nothing for what this device put on itself", async () => {
    const { n, loads } = news();
    n.own("worn");
    n.heard({ what: "worn" });
    await vi.advanceTimersByTimeAsync(60_000);
    expect(loads).toEqual([]);
  });
  it("loads once after our own changes, however many, from an old server", async () => {
    const { n, loads } = news();
    for (let i = 0; i < 10; i++) {
      n.own("worn");
      n.heard(undefined);
      await vi.advanceTimersByTimeAsync(200);
    }
    await vi.advanceTimersByTimeAsync(AFTER_OWN_MS);
    expect(loads).toEqual([undefined]);
  });
  it("loads only the account after our own purchase", async () => {
    const { n, loads } = news();
    n.own("bought");
    n.heard({ what: "bought" });
    await vi.advanceTimersByTimeAsync(AFTER_OWN_MS);
    expect(loads).toEqual(["account"]);
  });
  it("loads it all when something else changed among them", async () => {
    const { n, loads } = news();
    n.own("bought");
    n.heard({ what: "bought" });
    n.heard({});
    await vi.advanceTimersByTimeAsync(AFTER_OWN_MS);
    expect(loads).toEqual([undefined]);
  });
  it("loads at once for a change made elsewhere", async () => {
    const { n, loads } = news();
    n.own("worn");
    await vi.advanceTimersByTimeAsync(OWN_NEWS_MS + 1);
    n.heard({ what: "worn" });
    await vi.advanceTimersByTimeAsync(0);
    expect(loads).toEqual([undefined]);
  });
});
