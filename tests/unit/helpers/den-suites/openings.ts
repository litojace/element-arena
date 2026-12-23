// A den as it opens (docs/den-keepers.md, "Between the fighters"): LEAD, 23
// Dec: everyone won is there and seen, nobody on another's head or with a
// fighter under its feet, and whoever is hidden walks out first.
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
import { mostHidden } from "./seen";

const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
/** Everyone but the sleeper has been out by then, but for one in fifty. */
const OUT_MS = 120_000;
/** And nobody ever waits longer than this, ms. */
const LONGEST_MS = 190_000;
/** The first of the hidden has set out by then, ms. */
const COMES_OUT_MS = 5000;

export function opensWell(den: Den) {
  describe.each(STAGES)(`${den} opens on the stage %s`, (stage) => {
    const sight = SIGHTS[stage];
    it("with all eight in sight, under no control, none on another", () => {
      for (const seed of SEEDS) {
        const places = worldIn(den, stage, seed).places();
        expect(places.map((p) => p.id).sort()).toEqual([...BODY_IDS].sort());
        for (const p of places) {
          const what = `${p.id} at ${p.at.id}, seed ${seed}`;
          expect(mayRest(sight, p.at.box), what).toBe(true);
          expect(feetShow(sight, p.at.feet), `feet of ${what}`).toBe(true);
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

    it("and whoever is hidden comes out first", () => {
      for (const seed of SEEDS.slice(0, 4)) {
        const world = worldIn(den, stage, seed),
          hidden = world
            .places()
            .filter((p) => behindFighters(sight, p.at.box) > 0.5)
            .map((p) => p.id);
        if (!hidden.length) continue;
        const out: string[] = [];
        live(world, COMES_OUT_MS / 1000, (_, happened) => {
          for (const h of happened) if (h.kind === "go") out.push(h.id);
        });
        expect(hidden, `seed ${seed}`).toContain(out[0]);
      }
    });
  });

  it(`${den}: everyone but the sleeper sets out within two minutes`, () => {
    let late = 0,
      all = 0;
    for (const stage of STAGES) {
      const first = new Map<string, number>();
      live(worldIn(den, stage, 1), LONGEST_MS / 1000, (now, happened) => {
        for (const h of happened) {
          const id = tripOf(h)?.id;
          if (id && !first.has(id)) first.set(id, now);
        }
      });
      for (const id of BODY_IDS) {
        if (id === "somnara") continue;
        expect(first.has(id), `${id} on ${stage}`).toBe(true);
        all++;
        if (first.get(id)! > OUT_MS) late++;
      }
    }
    expect(late / all).toBeLessThan(0.02);
  });
}
