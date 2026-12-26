/** Tidelotl's film tells its story: under water nobody fires at it, and the
 * bait strands it on the island (tidelotl-reel.ts). */
import { describe, expect, it } from "vitest";
import { CHARACTERS, unpackSnapshot } from "../../packages/shared/src/index";
import { play } from "../../scripts/instagram/reels-2-0/play";
import { SCENES } from "../../scripts/instagram/reels-2-0/scenes";

describe("tidelotl-island", () => {
  const scene = SCENES["tidelotl-island"];
  const { snaps, blows, where } = play("tidelotl-island", scene.seed!);
  const shots = snaps.map((wire) => unpackSnapshot(wire));

  it("has nobody fire at a boss under water", () => {
    let seen = -1,
      under = 0;
    const fired: string[] = [];
    for (const { events, players, raid } of shots) {
      const fresh = events.filter((e) => e.id > seen && e.kind === "cast");
      seen = Math.max(seen, ...events.map((e) => e.id));
      // A blow pressed on the tick it goes under still counts as before.
      under = raid?.submerged ? under + 1 : 0;
      if (under < 2) continue;
      for (const cast of fresh) {
        const by = players.find(({ id }) => id === cast.owner);
        if (by && cast.abilityId === CHARACTERS[by.character].basic.id)
          fired.push(by.character);
      }
    }
    expect(fired).toEqual([]);
  });

  it("strands it on the sand, where the bait led it", () => {
    const landed = shots[scene.warm + Math.round((blows[1] + 0.2) * 30)];
    expect(landed.raid!.exposedUntil).toBeGreaterThan(landed.time);
  });

  // The game thins the water where it would hide a raider: it flickers.
  it("has nobody behind the water as it comes up", () => {
    const WATER = { side: 160, up: 300, down: 10 };
    const hidden = blows.flatMap((blow) => {
      const from = scene.warm + Math.round(blow * 30);
      return where.slice(from, from + 20).flatMap((all) => {
        const boss = all.find((one) => one.boss)!;
        return all.filter(
          (one) =>
            !one.boss &&
            Math.abs(one.x - boss.x) < WATER.side &&
            one.y < boss.y + WATER.down &&
            one.y > boss.y - WATER.up,
        );
      });
    });
    expect(hidden).toEqual([]);
  });
});
