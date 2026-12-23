// A den as it opens (docs/den-keepers.md, "Between the fighters"): LEAD, 23
// Dec: whoever there is room for is there and seen, nobody on another's or a
// fighter's head, or with a fighter under its feet.
import { describe, expect, it } from "vitest";
import { overAHead } from "../../../../apps/client/src/story/den-keepers/minds/choices";
import { overlap } from "../../../../apps/client/src/story/den-keepers/rooms/fits";
import {
  behindFighters,
  feetShow,
  mayRest,
} from "../../../../apps/client/src/story/den-keepers/sight";
import {
  BODY_IDS,
  live,
  SIGHTS,
  STAGES,
  tripOf,
  worldIn,
  type Den,
} from "../den-lives";
import { mayBeAway, mostHidden } from "./seen";
import { hasAWay } from "./unseen";
import { looksWorn } from "../../../../apps/client/src/story/den-keepers/worn";

const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
/** Everyone but the sleeper has been out by then, but for one in fifty. */
const OUT_MS = 120_000;
/** And nobody ever waits longer than this, ms. */
const LONGEST_MS = 190_000;

/**
 * So few stay for good, with a fighter on each side it would be gone behind
 * for long (LEAD, 23 Dec: it does something in its own place instead).
 */
const SHUT_IN = 0.06;

export function opensWell(den: Den) {
  describe.each(STAGES)(`${den} opens on the stage %s`, (stage) => {
    const sight = SIGHTS[stage];
    it("with everyone there is room for in sight, none on another", () => {
      for (const seed of SEEDS) {
        const places = worldIn(den, stage, seed).places();
        const away = BODY_IDS.filter((id) => !places.some((p) => p.id === id));
        expect(mayBeAway(den, stage), `away, seed ${seed}`).toEqual(
          expect.arrayContaining(away),
        );
        for (const p of places) {
          const what = `${p.id} at ${p.at.id}, seed ${seed}`;
          expect(mayRest(sight, p.at.box), what).toBe(true);
          expect(feetShow(sight, p.at.feet), `feet of ${what}`).toBe(true);
          expect(looksWorn(sight, p.at.box), `${what}, a hat`).toBe(false);
          expect(behindFighters(sight, p.at.box), what).toBeLessThanOrEqual(
            mostHidden(den, stage, p.at),
          );
          for (const q of places) {
            if (p === q) continue;
            expect(overlap(p.at.takes, q.at.takes), `${what} on ${q.id}`).toBe(
              false,
            );
            expect(overAHead(p.at, q.at), `${what} over ${q.id}`).toBe(false);
          }
        }
      }
    });
  });

  it(`${den}: everyone but the sleeper sets out within two minutes, if there is a way`, () => {
    let late = 0,
      stay = 0,
      all = 0;
    for (const stage of STAGES) {
      const first = new Map<string, number>();
      const world = worldIn(den, stage, 1),
        opened = world.places();
      live(world, LONGEST_MS / 1000, (now, happened) => {
        for (const h of happened) {
          const id = tripOf(h)?.id;
          if (id && !first.has(id)) first.set(id, now);
        }
      });
      for (const p of opened) {
        if (p.id === "somnara") continue;
        all++;
        const out = first.get(p.id);
        if (out === undefined) {
          stay++;
          expect(
            hasAWay(den, SIGHTS[stage], p, opened),
            `${p.id} on ${stage} could go`,
          ).toBe(false);
        } else if (out > OUT_MS) late++;
      }
    }
    expect(late / all).toBeLessThan(0.02);
    expect(stay / all).toBeLessThan(SHUT_IN);
  });
}
