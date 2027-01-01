// A story comic is got ready behind the trail that leads to it
// (story/comic/comic-ahead.ts, pace.ts), and a villager's drawings nobody
// sees are never painted (cast/pet-views.ts).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PET_SKINS } from "../../packages/shared/src/pets";
import {
  ordersOf,
  ComicStage,
} from "../../apps/client/src/story/comic/comic-stage";
import {
  dropPrepared,
  prepareStage,
  takeStage,
} from "../../apps/client/src/story/comic/comic-ahead";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { ComicDropped, Pace } from "../../apps/client/src/story/comic/pace";
import {
  VIEW,
  viewsSeen,
  viewsToPaint,
} from "../../apps/client/src/story/comic/cast/pet-views";
import { isGuest } from "../../apps/client/src/story/comic/cast";
import type { PoseOrder } from "../../apps/client/src/story/comic/comic-actors";
import type { Facing } from "../../apps/client/src/story/comic/comic-types";
import { PetAnimator } from "../../apps/client/src/pets/pet-rig";
import { PET_VIEWS } from "../../apps/client/src/pets/pet-art";

const [FIRST, SECOND] = COMICS;
const YOU = { champion: "lumoth", skin: null } as const;

/** Stages opened so far: how each goes, and what became of it. */
const made: { comic: string; pace: Pace; closed: number; done(): void }[] = [];
let idle: (() => void)[] = [];

beforeEach(() => {
  vi.stubGlobal("window", { innerWidth: 667, innerHeight: 375 });
  vi.stubGlobal("requestIdleCallback", (go: IdleRequestCallback) =>
    idle.push(() => go({ didTimeout: false, timeRemaining: () => 0 })),
  );
  vi.spyOn(ComicStage, "open").mockImplementation(async (comic, _you, pace) => {
    let done!: () => void;
    const finished = new Promise<void>((go) => (done = go));
    const mine = { comic: comic.id, pace: pace!, closed: 0, done };
    made.push(mine);
    await finished;
    await pace!.pause();
    return { close: () => void mine.closed++ } as unknown as ComicStage;
  });
});
afterEach(() => {
  dropPrepared();
  made.length = 0;
  idle = [];
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
const turns = () => new Promise((go) => setTimeout(go, 5));

describe("the comic that comes next", () => {
  it("is painted once, however often it is asked for, and opened from that", async () => {
    prepareStage(FIRST, YOU);
    prepareStage(FIRST, YOU);
    expect(made).toHaveLength(1);
    const hurry = vi.spyOn(made[0].pace, "hurry");
    const taken = takeStage(FIRST, YOU);
    expect(made).toHaveLength(1);
    expect(hurry).toHaveBeenCalled();
    made[0].done();
    const stage = await taken;
    // (Its other pages are made behind the one being read.)
    expect(made[0].pace.waitedFor).toBe(false);
    // It is the reader's now: the map going elsewhere leaves it alone.
    dropPrepared();
    await turns();
    expect(made[0].closed).toBe(0);
    stage.close();
    // Read again, it is painted again.
    void takeStage(FIRST, YOU).catch(() => undefined);
    expect(made).toHaveLength(2);
    made[1].done();
  });

  it("is let go when another comes next, or none, done or not", async () => {
    prepareStage(FIRST, YOU);
    made[0].done();
    made[0].pace.hurry();
    await turns();
    prepareStage(SECOND, YOU);
    await turns();
    expect(made.map((m) => m.comic)).toEqual([FIRST.id, SECOND.id]);
    expect(made[0].closed).toBe(1);
    const second = vi.mocked(ComicStage.open).mock.results[1].value;
    dropPrepared();
    made[1].pace.hurry();
    made[1].done();
    await expect(second).rejects.toBeInstanceOf(ComicDropped);
    expect(made[1].closed).toBe(0);
  });

  it("isn't used for another champion, and another comic opened lets it go", async () => {
    prepareStage(FIRST, YOU);
    const other = takeStage(FIRST, { champion: "rootusk", skin: null });
    expect(made).toHaveLength(2);
    made[1].done();
    await other;
    made[0].pace.hurry();
    made[0].done();
    await expect(
      vi.mocked(ComicStage.open).mock.results[0].value,
    ).rejects.toBeInstanceOf(ComicDropped);
  });

  it("never opens once the player has left", async () => {
    const left = new AbortController();
    const taken = takeStage(FIRST, YOU, left.signal);
    left.abort();
    made[0].done();
    await expect(taken).rejects.toBeInstanceOf(ComicDropped);
  });
});

describe("its pace", () => {
  it("waits for an idle moment before each slice, one at a time, until hurried", async () => {
    const pace = Pace.quiet();
    const went: number[] = [];
    for (const n of [1, 2, 3]) void pace.pause().then(() => went.push(n));
    await turns();
    expect(went).toEqual([]);
    expect(idle).toHaveLength(1);
    idle[0]();
    // (The slice lasts a few ms: the others go on in it.)
    await turns();
    expect(went[0]).toBe(1);
    pace.hurry();
    await turns();
    await turns();
    expect(went).toEqual([1, 2, 3]);
  });

  it("goes back to idle moments once the player has what they waited for", async () => {
    const pace = Pace.quiet();
    pace.hurry();
    await pace.pause();
    expect(pace.waitedFor).toBe(true);
    pace.relax();
    expect(pace.waitedFor).toBe(false);
    let went = 0;
    void pace.pause().then(() => went++);
    await turns();
    expect(went).toBe(0);
    // And hurries again for the next page they wait for.
    pace.hurry();
    await turns();
    expect(went).toBe(1);
  });

  it("dropped, its work stops, but for what others may share", async () => {
    const pace = Pace.hurried();
    pace.drop();
    await expect(pace.pause()).rejects.toBeInstanceOf(ComicDropped);
    await expect(pace.rest()).resolves.toBeUndefined();
  });
});

describe("a villager's drawings", () => {
  const order = (facing: Facing, turnsFrom?: Facing[]) =>
    ({ facing, turnsFrom }) as PoseOrder;

  it("are only those a pose shows: one, if it never turns", () => {
    expect([...viewsSeen([order("down")])]).toEqual(["front"]);
    expect([...viewsSeen([order("left"), order("right")])]).toEqual(["side"]);
  });

  it("are the front too of one in sunglasses, which its eyes there measure", () => {
    const aside = order("right");
    const cool = { ...aside, glasses: { pair: "gold" } } as PoseOrder;
    expect([...viewsToPaint([aside])]).toEqual(["side"]);
    expect([...viewsToPaint([aside, cool])]).toEqual(["side", "front"]);
  });

  it("are all the animator shows as it turns, whenever it is told to", () => {
    const ways = Object.keys(VIEW) as Facing[];
    for (const start of ways)
      for (const next of ways)
        for (const last of ways)
          for (const frames of [1, 3, 30]) {
            const seen = viewsSeen([order(last, [start, next])]);
            const anim = new PetAnimator(PET_SKINS[0]);
            anim.reset(VIEW[start].flip, VIEW[start].view);
            expect(seen).toContain(anim.view);
            for (const [facing, n] of [
              [next, frames],
              [last, 30],
            ] as const)
              for (let i = 0; i < n; i++) {
                anim.step({
                  dt: 1 / 60,
                  t: i / 60,
                  speed: 0,
                  flip: VIEW[facing].flip,
                  airborne: false,
                  trick: null,
                  trickP: 0,
                  view: VIEW[facing].view,
                  look: 0,
                });
                expect(seen, `${start} ${next} ${last}`).toContain(anim.view);
              }
          }
  });

  it("are fewer than all of them for most of the comics' villagers", () => {
    const painted = COMICS.flatMap((comic) => {
      const by = Map.groupBy(ordersOf(comic, YOU), (o) => o.who);
      return [...by]
        .filter(([who]) => isGuest(who))
        .map(([, orders]) => viewsToPaint(orders).size);
    });
    const mean = painted.reduce((a, b) => a + b, 0) / painted.length;
    expect(mean).toBeLessThan(PET_VIEWS.length / 2);
  });
});
