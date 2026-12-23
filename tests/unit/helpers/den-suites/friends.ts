// Friends come in, and go again, while the eight live in a den
// (docs/den-keepers.md, "Friends come in"): in the very frame the stage
// changes, whoever would be hidden or look worn is at another place, or not
// there at all; and nobody is ever left behind a fighter (LEAD, 23 Dec).
import { expect, it } from "vitest";
import { isSeen } from "../../../../apps/client/src/story/den-keepers/minds/choices";
import type { World } from "../../../../apps/client/src/story/den-keepers/minds/world";
import {
  BODY_IDS,
  live,
  SIGHTS,
  STAGES,
  worldIn,
  type Den,
  type StageChange,
} from "../den-lives";
import { mayBeAway } from "./seen";

/** Between two changes, ms: long enough that some are on their way. */
const APART_MS = 9000;
/** Nobody sets out so soon after one, ms. */
const TAKES_IT_IN = 1000;
const sizeOf = (stage: string) => stage.split("/")[0];

/** Alone, then every other party on this screen, and back between them. */
const changesOn = (size: string): (StageChange & { stage: string })[] =>
  ["2", "1", "3", "1", "4", "1", "2", "4", "3", "2", "1"].map((count, i) => {
    const stage = `${size}/${count}`;
    return { stage, sight: SIGHTS[stage], at: (i + 1) * APART_MS };
  });

/** Each in sight, and none of them where another is. */
function allSeen(world: World, stage: string, what: string) {
  const places = world.places();
  for (const { id, at, home, going } of places) {
    expect(going, `${id} walks, ${what}`).toBe(false);
    for (const slot of new Set([at, home ?? at]))
      expect(
        isSeen(SIGHTS[stage], { id }, slot),
        `${id} at ${slot.id}, ${what}`,
      ).toBe(true);
  }
  return places;
}

export function friendsComeIn(den: Den) {
  it(`${den}: as friends come in or go, nobody is behind one or on a head`, () => {
    let changed = 0,
      stayed = 0;
    for (const size of new Set(STAGES.map(sizeOf)))
      for (const seed of [7919, 15838]) {
        const world = worldIn(den, `${size}/1`, seed),
          changes = changesOn(size);
        let before = new Map(world.places().map((p) => [p.id, p.at.id]));
        live(
          world,
          ((changes.length + 1) * APART_MS) / 1000,
          (now) => {
            const last = changes.filter((c) => c.at <= now).at(-1);
            if (last && now - last.at <= TAKES_IT_IN) {
              const what = `${last.stage} at ${now}, seed ${seed}`,
                places = allSeen(world, last.stage, what);
              if (now === last.at) {
                changed++;
                stayed += places.filter(
                  (p) => before.get(p.id) === p.at.id,
                ).length;
                // Alone there is room for them all.
                const away = BODY_IDS.filter(
                  (id) => !places.some((p) => p.id === id),
                );
                expect(mayBeAway(den, last.stage), `away, ${what}`).toEqual(
                  expect.arrayContaining(away),
                );
              }
            }
            before = new Map(
              world.places().map((p) => [p.id, p.going ? "" : p.at.id]),
            );
          },
          0,
          undefined,
          changes,
        );
      }
    // Whoever stands well already mostly stays there.
    expect(stayed / changed).toBeGreaterThan(2);
  });
}
