import { describe, expect, it } from "vitest";
import { CHARACTERS, type CharacterId } from "../../packages/shared/src/index";
import { SEATS } from "../../scripts/app-store/preview/battle-sim";
import { play } from "../../scripts/instagram/reels-2-0/play";
import { FPS } from "../../scripts/instagram/reels-2-0/plan";
import { PRISMELL_REEL } from "../../scripts/instagram/reels-2-0/prismell-reel";
import { SCENES } from "../../scripts/instagram/reels-2-0/scenes";
import { SNOOZAKU_REEL } from "../../scripts/instagram/reels-2-0/snoozaku-reel";
import { STORM_TWINS_REEL } from "../../scripts/instagram/reels-2-0/storm-twins-reel";

/** A cast answers its press within so many ticks: an ultimate winds up first. */
const ANSWERS = 1.2 * FPS;

describe.each(
  Object.keys({ ...PRISMELL_REEL, ...SNOOZAKU_REEL, ...STORM_TWINS_REEL }),
)("%s", (name) => {
  it("casts every move its script asks for, when it asks", () => {
    const { warm, seed = 1, battle, script } = SCENES[name];
    const { snaps } = play(name, seed);
    const casts = snaps.flatMap((snap: any, tick: number) =>
      snap.events
        .filter((e: any) => e.kind === "cast")
        .map((e: any) => ({ tick, owner: e.owner, move: e.abilityId })),
    );
    const missed = script!.flatMap((acts, seat) =>
      acts.flatMap((act) => {
        if (!("cast" in act)) return [];
        const champion = battle.fighters[seat][1] as CharacterId;
        const move = CHARACTERS[champion].skills[act.cast].id;
        const pressed = warm + Math.round(act.at * FPS);
        const answered = casts.some(
          (c) =>
            c.owner === SEATS[seat] &&
            c.move === move &&
            c.tick >= pressed &&
            c.tick <= pressed + ANSWERS,
        );
        return answered ? [] : [`${SEATS[seat]} ${move} at ${act.at} s`];
      }),
    );
    expect(missed).toEqual([]);
  });
});
