/** A boss film ends on the win: its health, its last blow, its fall. */
import { describe, expect, it } from "vitest";
import { unpackSnapshot } from "../../packages/shared/src/index";
import {
  BOSS_BAR,
  UNDER_BAR,
  barShown,
} from "../../scripts/instagram/reels-2-0/boss-bar";
import { FPS, PAGE, PART } from "../../scripts/instagram/reels-2-0/plan";
import { play } from "../../scripts/instagram/reels-2-0/play";
import { SCENES } from "../../scripts/instagram/reels-2-0/scenes";
import { EDITS } from "../../scripts/instagram/reels-2-0/trials";
import { KEEP } from "../../scripts/instagram/reel-page";

/** Each boss film, its Reel, the ultimate that takes its last health, and the
 * seconds till it lies there or has sunk (raid-boss-motion.ts, the film). */
const WON = [
  { film: "cragmuff-pillars", reel: "cragmuff", last: "full-moon", down: 2.25 },
  {
    film: "tidelotl-island",
    reel: "tidelotl",
    last: "thunderstorm",
    down: 1.9,
  },
];

describe.each(WON)("$film", ({ film, reel, last, down }) => {
  const scene = SCENES[film];
  const snaps = play(film, scene.seed!).snaps.map(unpackSnapshot);
  const won = snaps.findIndex(({ raid }) => raid?.result);

  it("is won by an ultimate, in time to see the boss go down", () => {
    expect(snaps[won].raid!.result).toBe("victory");
    const boss = snaps[won].players.find((p) => p.raidBoss)!;
    const blow = snaps[won].events.findLast((e) => e.target === boss.id);
    expect(blow).toMatchObject({ kind: "hit", abilityId: last });
    expect((snaps.length - won) / FPS).toBeGreaterThanOrEqual(down - 1 / FPS);
  });

  it("starts in the chapter the game gives that much health", () => {
    const { raid, players } = snaps[0];
    const left = players.find((p) => p.raidBoss)!.hp / raid!.maxHp;
    expect(raid!.phase).toBe(left <= 0.33 ? 3 : left <= 0.67 ? 2 : 1);
  });

  it("shows its bar once the opening is over, the words under it", () => {
    expect(barShown(scene.bossBar!, 73 / FPS)).toBe(0);
    expect(EDITS[reel].wordsTop).toBe(UNDER_BAR);
  });
});

it("keeps the bar in the safe zone, in the middle of the picture", () => {
  const left = (BOSS_BAR.left - PART.x) * PAGE.scale,
    right = left + BOSS_BAR.width * PAGE.scale;
  expect(left).toBeGreaterThanOrEqual(KEEP.left);
  expect(right).toBeLessThanOrEqual(KEEP.right);
  expect(left + right).toBe(PART.width * PAGE.scale);
});

it("comes and goes softly, and stays if nobody says when it goes", () => {
  expect([0, 0.15, 0.3, 9].map((at) => barShown(0, at))).toEqual([
    0, 0.5, 1, 1,
  ]);
  expect([12, 12.85, 13, 14].map((at) => barShown(0, at, 13))).toEqual([
    1,
    expect.closeTo(0.5),
    0,
    0,
  ]);
});
