/** A filmed boss fight looks like people playing (busy.ts, skirmish.ts). */
import { describe, expect, it } from "vitest";
import {
  BUSY,
  atIt,
  busy,
  onOneSpot,
} from "../../scripts/instagram/reels-2-0/busy";
import { play } from "../../scripts/instagram/reels-2-0/play";
import { SCENES } from "../../scripts/instagram/reels-2-0/scenes";
import { calm } from "../../scripts/instagram/reels-2-0/turns";
import { packSnapshot } from "../../packages/shared/src/index";
import { buildBattle } from "../../scripts/app-store/preview/battle-sim";

const live = Object.entries(SCENES).filter(([, scene]) => scene.live);

describe.each(live)("%s, a real fight", (name, scene) => {
  const { busy: at, turns, behind } = play(name, scene.seed!);

  it("has its take chosen", () => expect(scene.seed).toBeDefined());

  it("leaves nobody standing about", () => {
    expect(at.idle.size).toBe(scene.battle.fighters.length);
    for (const [who, { share }] of at.idle)
      expect(share, `${who} neither moves, strikes nor casts`).toBeLessThan(
        BUSY.idle,
      );
  });

  it("leaves nobody on one spot for long", () => {
    for (const [who, longest] of at.spot)
      expect(longest, who).toBeLessThanOrEqual(BUSY.spot);
  });

  it("hides nobody behind its boss", () =>
    expect(behind).toBeLessThanOrEqual(0.5));

  it("has a basic attack in every second of it", () =>
    expect(at.basics).toBeLessThanOrEqual(BUSY.basics));

  it("keeps everybody's turns calm all the same", () => {
    for (const [who, turned] of turns)
      expect(calm(turned), `${who}: ${JSON.stringify(turned)}`).toBe(true);
  });
});

describe("the gate on a real fight", () => {
  /** Two seconds of a raid whose one fighter does what `press` says. */
  function idles(press: object, change?: (arena: any) => void) {
    const { arena, tick } = buildBattle(
      {
        kind: "raid",
        boss: "grumblecrag",
        fighters: [["halo", "halcyra"]],
        starts: [[985, 700]],
      },
      1,
    );
    arena.botInput = (_: unknown, input: object) => ({
      ...input,
      dx: 0,
      dy: 0,
      basic: false,
      skill: -1,
      dash: false,
      jump: false,
      ...press,
    });
    const snaps = Array.from({ length: 60 }, () => {
      arena.nextAttack = Infinity;
      tick();
      change?.(arena);
      return JSON.parse(JSON.stringify(packSnapshot(arena.snapshot())));
    });
    return busy(snaps, 0, (id) => id === "me");
  }

  it("asks nothing of one who is down, nor of anybody once it is won", () => {
    expect(idles({}).idle.get("me")!.share).toBeGreaterThan(BUSY.idle);
    const down = (arena: any) => (arena.players[0].hp = 0);
    expect(idles({}, down).idle.size).toBe(0);
    const won = (arena: any) => (arena.raid.result = "victory");
    expect(idles({}, won).idle.size).toBe(0);
  });

  it("counts how long one stays on a spot, small steps and all", () => {
    const at = (xs: number[]) => xs.map((x) => ({ x, y: 0 }));
    expect(onOneSpot(at([0, 5, 10, 5, 0]))).toBeCloseTo(4 / 30, 2);
    expect(onOneSpot(at([0, 0, 40, 80, 80, 80]))).toBeCloseTo(2 / 30, 2);
  });

  it("sees a statue", () => {
    const seen = idles({});
    expect(seen.idle.get("me")!.share).toBeGreaterThan(0.9);
    expect(seen.basics).toBeGreaterThan(BUSY.basics);
    expect(atIt(seen)).toBe(false);
  });

  it("counts one who fires at the game's own rate as fighting", () =>
    expect(atIt(idles({ basic: true }))).toBe(true));

  it("counts one who only runs as moving, but wants a basic too", () => {
    const seen = idles({ dx: -1 });
    expect(seen.idle.get("me")!.share).toBeLessThan(BUSY.idle);
    expect(atIt(seen)).toBe(false);
  });
});
