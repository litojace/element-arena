// What the small Keepers do where they are (docs/den-keepers.md, "Never
// still for long"): the owner, 22 Dec, on a lantern that hung still: "sao ko
// cử động gì hết"; and the Twins, two minds of their own.
import { describe, expect, it } from "vitest";
import {
  lasts,
  momentsOf,
} from "../../../../apps/client/src/story/den-keepers/habits";
import { rideMs } from "../../../../apps/client/src/story/den-keepers/moves/ride";
import { restingView } from "../../../../apps/client/src/story/den-keepers/rooms/slots";
import type { BodyId } from "../../../../apps/client/src/story/den-keepers/who";
import {
  actsIn,
  BODY_IDS,
  live,
  STAGES,
  tripOf,
  worldIn,
  type Den,
} from "../den-lives";

/**
 * The longest one goes with nothing new, seconds: the lantern 8 (LEAD, 22
 * Dec); the others hardly ever more than 8 (99 in 100 are under 6.5), while
 * they blink and breathe; asleep, it only breathes.
 */
const STILL = (id: BodyId) =>
  id === "somnara" ? 17 : id === "emberwing" ? 8 : 9;
export function neverStill(den: Den) {
  describe.each(STAGES)("on the stage %s", (stage) => {
    it("nobody goes long without doing something new, nor the same twice running", () => {
      const world = worldIn(den, stage, 5);
      const until = new Map<BodyId, number>(BODY_IDS.map((id) => [id, 0])),
        before = new Map<BodyId, string>(),
        did = new Map<BodyId, Set<string>>(
          BODY_IDS.map((id) => [id, new Set()]),
        );
      const again = new Map<BodyId, number>();
      let all = 0;
      live(world, 300, (now, happened) => {
        const views = new Map(
          world.places().map((p) => [p.id, restingView(p.at, p.home?.id)]),
        );
        const lately = (id: BodyId, ms: number, what: string) => {
          const still = (now - until.get(id)!) / 1000;
          expect(still, `${id} until ${what} at ${now}`).toBeLessThanOrEqual(
            STILL(id),
          );
          until.set(id, Math.max(until.get(id)!, now + ms));
        };
        for (const h of happened) {
          const trip = tripOf(h);
          if (trip) lately(trip.id, rideMs(trip.id, trip.legs), "a trip");
          for (const { id, does } of actsIn(h)) {
            const act = momentsOf(id, views.get(id)!).acts[does];
            expect(act, `${id} ${does} as ${views.get(id)}`).toBeDefined();
            // A caller's is part of its visit.
            if (h.kind === "act" || !h.call) lately(id, lasts(act), does);
            all++;
            if (before.get(id) === does)
              again.set(id, (again.get(id) ?? 0) + 1);
            before.set(id, does);
            did.get(id)!.add(does);
          }
        }
      });
      for (const { id } of world.places())
        expect(
          did.get(id)!.size,
          `${id} does ${[...did.get(id)!]}`,
        ).toBeGreaterThan(id === "somnara" ? 1 : 2);
      const repeats = [...again.values()].reduce((a, b) => a + b, 0);
      expect(repeats / all).toBeLessThan(0.12);
    });

    it("the Twins never set out as one", () => {
      const set = { fizz: [] as number[], crackle: [] as number[] };
      live(worldIn(den, stage, 8), 600, (now, happened) => {
        for (const h of happened) {
          const id = tripOf(h)?.id;
          if (id === "fizz" || id === "crackle") set[id].push(now);
        }
      });
      expect(set.crackle.length).toBeGreaterThan(2);
      for (const t of set.fizz) expect(set.crackle).not.toContain(t);
    });
  });
}
