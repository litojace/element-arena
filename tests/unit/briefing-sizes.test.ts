import { describe, expect, it } from "vitest";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import type { StoryStage } from "../../packages/shared/src/story/types";
import type {
  BriefingCast,
  Foe,
  Hero,
} from "../../apps/client/src/briefing/cast";
import { CHAMPION, LEAST_BEHIND } from "../../apps/client/src/briefing/line-up";
import {
  briefingPanel,
  type Covered,
} from "../../apps/client/src/briefing/panels";
import { COURT, groundOf } from "../../apps/client/src/briefing/place";
import { HEIGHTS_GROUND } from "../../apps/client/src/story/comic/backdrops/dozy-heights-ground";
import { STAGE_PLACES } from "../../apps/client/src/briefing/stage-places";

/** The page at four sizes: its picture, and what the goals and the buttons
 *  of a stage with three waves cover of it (scene.ts measures them). */
const PAGES: Record<string, { shape: number; over: Covered }> = {
  "667x375": { shape: 1.779, over: { from: 62, goals: 45.5, buttons: 14.4 } },
  "844x390": { shape: 2.164, over: { from: 62.6, goals: 48, buttons: 13.8 } },
  "852x393": { shape: 2.168, over: { from: 58.1, goals: 48.4, buttons: 17 } },
  "1440x900": { shape: 1.6, over: { from: 63.6, goals: 65.3, buttons: 9.8 } },
};
const PLACES = [...new Set([COURT, ...Object.values(STAGE_PLACES)])];
/** One to six foes, in the waves a stage or a floor sends them. */
const WAVES = [[1], [2], [1, 2], [2, 2], [2, 3], [1, 2, 3], [2, 2, 2]];
const PARTIES = [1, 2, 3, 4];
const STAGES = STORY_CHAPTERS.flatMap((chapter) => chapter.stages).filter(
  ({ id }) => STAGE_PLACES[id],
);
/** At the smallest phone's 375 px, 75 px tall: enough to know who it is. */
const KNOWN = 20;

const hero = (_: unknown, i: number): Hero => ({
  champion: "voltkit",
  skin: null,
  you: !i,
});
const echo = (big?: Foe["big"]): Foe => ({
  who: "pangrove",
  echo: big !== "keeper",
  ...(big && { big }),
});
const cast = (heroes: number, waves: Foe[][]): BriefingCast => ({
  heroes: Array.from({ length: heroes }, hero),
  waves,
});
/** Who a stage's own briefing shows (cast.ts names them). */
function stageCast(stage: StoryStage): BriefingCast {
  const party = 1 + (stage.allies?.length ?? 0);
  if (stage.kind === "keeper") return cast(party, [[echo("keeper")]]);
  const captain = stage.foes.some((f) => f.borrows);
  const waves: Foe[][] = captain ? [[echo("captain")], []] : [];
  for (const foe of stage.foes)
    if (captain && !foe.borrows) waves[1].push(echo());
    else if (!captain) (waves[foe.wave ?? 0] ??= []).push(echo());
  return cast(party, waves);
}
const echoes = (waves: number[]) =>
  waves.map((n) => Array.from({ length: n }, () => echo()));

/** Both sides of a picture, the nearest to the other side first. */
function sides(
  who: BriefingCast,
  page: string,
  place: (typeof PLACES)[number] = COURT,
) {
  const { shape, over } = PAGES[page];
  const { actors } = briefingPanel(who, place, shape, over);
  const spots = (facing: string) =>
    actors
      .filter((a) => a.facing === facing)
      .map((a) => a.spot)
      .reverse();
  return { heroes: spots("right"), foes: spots("left"), shape, over };
}

describe.each(Object.keys(PAGES))("a briefing at %s", (page) => {
  it.each(PARTIES)("draws %i and every Echo at one size", (party) => {
    for (const place of PLACES)
      for (const waves of WAVES) {
        const { heroes, foes } = sides(cast(party, echoes(waves)), page, place);
        const which = `${party} against ${waves.join("+")} on ${place}`;
        expect(heroes, which).toHaveLength(party);
        const front = heroes[0];
        const fronts = [
          ...heroes.slice(0, Math.min(party, 2)),
          ...foes.slice(0, waves[0]),
        ];
        for (const spot of fronts) {
          expect(spot.height, which).toBeCloseTo(front.height);
          expect(spot.bottom, which).toBeCloseTo(front.bottom);
        }
        const ground = groundOf(place, PAGES[page].shape);
        for (const { height, bottom } of [...heroes, ...foes]) {
          expect(bottom, which).toBeGreaterThanOrEqual(ground.near);
          expect(bottom, which).toBeLessThanOrEqual(ground.back + 1e-6);
          expect(height, which).toBeLessThanOrEqual(front.height + 1e-6);
          expect(height / front.height, which).toBeGreaterThanOrEqual(
            LEAST_BEHIND - 1e-6,
          );
        }
      }
  });

  it("keeps everybody in the picture, and clear of the goals and buttons", () => {
    for (const place of PLACES)
      for (const [party, waves] of PARTIES.flatMap((party) =>
        WAVES.map((waves) => [party, waves] as const),
      )) {
        const { heroes, foes, shape, over } = sides(
          cast(party, echoes(waves)),
          page,
          place,
        );
        const which = `${party} against ${waves.join("+")} on ${place}`;
        for (const { x, bottom, height } of [...heroes, ...foes]) {
          const half = (CHAMPION.wide * height) / shape / 2;
          expect(x - half, which).toBeGreaterThanOrEqual(0);
          expect(x + half, which).toBeLessThanOrEqual(100);
          if (x + half <= over.from) continue;
          expect(bottom, which).toBeGreaterThanOrEqual(over.buttons);
          expect(bottom + height, which).toBeLessThan(over.goals);
        }
        // Any party may come to the court: still big enough to know there.
        if (place === COURT)
          expect(heroes[0].height, which).toBeGreaterThanOrEqual(KNOWN);
      }
  });

  it.each(STAGES.map((stage) => [stage.id, stage] as const))(
    "%s: everybody big enough to know on its own place",
    (id, stage) => {
      const { heroes } = sides(stageCast(stage), page, STAGE_PLACES[id]);
      expect(heroes[0].height).toBeGreaterThanOrEqual(KNOWN);
    },
  );

  it("stands on the Nest's deck, not on the steps before it", () => {
    const { heroes, foes } = sides(
      cast(4, [[echo("keeper")]]),
      page,
      "heights-nest",
    );
    for (const { bottom } of [...heroes, ...foes])
      expect(bottom).toBeGreaterThanOrEqual(HEIGHTS_GROUND.nestDeck);
  });

  it("only a captain and a Keeper are bigger, and clearly so", () => {
    for (const party of PARTIES) {
      const elite = sides(
        cast(party, [[echo("captain")], [echo(), echo()]]),
        page,
      );
      expect(elite.foes[0].height / elite.heroes[0].height).toBeCloseTo(1.25);
      expect(elite.foes[1].height).toBeLessThanOrEqual(elite.heroes[0].height);
      const keeper = sides(cast(party, [[echo("keeper")]]), page);
      expect(keeper.foes[0].height / keeper.heroes[0].height).toBeCloseTo(1.6);
    }
  });
});
