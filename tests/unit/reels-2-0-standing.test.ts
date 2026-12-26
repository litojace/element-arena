import { describe, expect, it } from "vitest";
import type { Scene } from "../../scripts/instagram/reels-2-0/scene";
import {
  behindBoss,
  behindSomebody,
  bodyOf,
  mayStepTo,
  underTheLine,
} from "../../scripts/instagram/reels-2-0/standing";

const FOE = { id: "raid-boss", team: 1, hp: 100, x: 0, y: 0, raidBoss: true };
const FRIEND = { id: "me", team: 0, hp: 100, x: 0, y: 300 };
const WALKER = { id: "p2", team: 0, hp: 100, x: 300, y: 300 };
/** The boss at the middle, one friend below it, and the one who steps. */
const arena = (raid = {}) => ({ players: [FOE, FRIEND, WALKER], raid });
const scene = (boss = {}) =>
  ({
    battle: {
      starts: [
        [0, 300],
        [300, 300],
      ],
    },
    boss,
    camera: {},
  }) as unknown as Scene;
const may = (x: number, y: number, on = arena(), of = scene()) =>
  mayStepTo(on, of, "p2", { x, y }, []);

describe("where a filmed fighter may stand", () => {
  it("lets it step to open floor", () => {
    expect(may(200, 150)).toBe(true);
  });

  it("keeps it off a friend's way to the foe, whose blows would cover it", () => {
    expect(may(10, 150)).toBe(false);
  });

  it("keeps it from hiding a friend behind its own blows", () => {
    expect(may(10, 450)).toBe(false);
  });

  it("keeps it out of a burning pool", () => {
    const emberPatches = [{ x: 200, y: 150, radius: 60 }];
    expect(may(200, 150, arena({ emberPatches }))).toBe(false);
  });

  it("keeps a champion's friends and foes from under the words", () => {
    const camera = { widest: 600, closest: 600, over: [300, 300] as const };
    const of = { ...scene(), camera } as unknown as Scene;
    // Its feet are in good sight, its ears are not.
    expect(may(400, 160, arena(), of)).toBe(true);
    expect(may(400, 160, arena(), { ...of, hero: true })).toBe(false);
    expect(may(400, 200, arena(), { ...of, hero: true })).toBe(true);
  });

  it("knows a head under the words by its ears, not its feet", () => {
    const shot = { x: 300, y: 300, z: 1 },
      camera = { widest: 600, closest: 600 };
    expect(underTheLine({ x: 300, y: 180 }, shot, camera)).toBe(true);
    expect(underTheLine({ x: 300, y: 190 }, shot, camera)).toBe(false);
  });

  it("knows a face with another drawn over it", () => {
    const at = { x: 300, y: 300 };
    expect(behindSomebody(at, [{ x: 310, y: 325 }])).toBe(true);
    // Drawn behind it, beside it, or low enough to show the face.
    expect(behindSomebody(at, [{ x: 310, y: 280 }])).toBe(false);
    expect(behindSomebody(at, [{ x: 350, y: 325 }])).toBe(false);
    expect(behindSomebody(at, [{ x: 300, y: 350 }])).toBe(false);
  });

  it("knows who is out of sight behind the boss", () => {
    const boss = [{ x: 300, y: 300 }];
    expect(behindBoss({ x: 340, y: 230 }, boss)).toBe(true);
    // In front of it, beside it, or far enough up the court.
    expect(behindBoss({ x: 340, y: 330 }, boss)).toBe(false);
    expect(behindBoss({ x: 400, y: 230 }, boss)).toBe(false);
    expect(behindBoss({ x: 340, y: 180 }, boss)).toBe(false);
  });

  it("knows that Tidelotl's gills hide who stands beside it", () => {
    const tidelotl = [{ x: 300, y: 300, body: bodyOf("tidewyrm") }];
    expect(behindBoss({ x: 190, y: 303 }, tidelotl)).toBe(true);
    expect(behindBoss({ x: 190, y: 340 }, tidelotl)).toBe(false);
    expect(behindBoss({ x: 130, y: 303 }, tidelotl)).toBe(false);
    // No other boss has them.
    const cragmuff = [{ x: 300, y: 300, body: bodyOf("grumblecrag") }];
    expect(behindBoss({ x: 190, y: 303 }, cragmuff)).toBe(false);
  });

  it("keeps it from where a boss that dives comes up", () => {
    expect(may(130, 260)).toBe(true);
    expect(may(130, 260, arena(), scene({ travels: true }))).toBe(false);
  });
});
