// How the small Keepers travel (docs/den-keepers.md, "How they get about"):
// every trip of ten minutes' lives, looked at step by step.
import { describe, expect, it } from "vitest";
import { DEN_KEEPER_IDS } from "../../packages/shared/src/den-keepers";
import { SPEED } from "../../apps/client/src/story/den-keepers/moves/gaits";
import {
  pathTo,
  type Leg,
} from "../../apps/client/src/story/den-keepers/moves/paths";
import {
  rideOf,
  type Stretch,
} from "../../apps/client/src/story/den-keepers/moves/ride";
import { ROOMS } from "../../apps/client/src/story/den-keepers/rooms";
import { slotsOf } from "../../apps/client/src/story/den-keepers/rooms/slots";

const room = ROOMS.club;
/** From each fifth place to a few others, and one stroll out and back. */
const trips = DEN_KEEPER_IDS.flatMap((id) => {
  const slots = slotsOf(id, room).filter((_, i) => i % 5 === 0);
  return slots.flatMap((from, i) =>
    [slots[(i * 7 + 3) % slots.length], slots[(i * 11 + 5) % slots.length]]
      .filter((to) => to !== from)
      .map((to) => {
        const out = pathTo({ id, room, from, to, track: "back" }),
          back = [...out]
            .reverse()
            .map((l): Leg => ({ ...l, from: l.to, to: l.from }));
        return {
          id,
          name: `${id} ${from.id} to ${to.id}`,
          ride: rideOf(id, out),
          thereAndBack: rideOf(id, [...out, ...back]),
        };
      }),
  );
});
const ends = (s: Stretch) => [s.samples[0], s.samples.at(-1)!] as const;

describe("every trip in the Clubhouse", () => {
  it("has trips of all seven to look at", () => {
    expect(new Set(trips.map((t) => t.id)).size).toBe(7);
  });
  it("goes on from where it was, never faster than its pace", () => {
    for (const { id, name, thereAndBack } of trips)
      thereAndBack.forEach((s, i) => {
        if (i) {
          const [now] = ends(s),
            [, was] = ends(thereAndBack[i - 1]);
          expect(Math.hypot(now.x - was.x, now.y - was.y), name).toBeLessThan(
            0.01,
          );
        }
        if (s.way === "mount") return;
        const pace = SPEED[id][s.way]!;
        s.samples.slice(1).forEach((b, k) => {
          const a = s.samples[k],
            ms = (b.t - a.t) * s.ms;
          if (b.gone - a.gone < 0.5) return;
          expect(((b.gone - a.gone) / ms) * 1000, name).toBeLessThan(
            pace * 1.05,
          );
        });
      });
  });
  it("starts and stops gently", () => {
    for (const { id, name, ride } of trips)
      for (const s of ride) {
        if (s.way === "mount" || s.length < 80) continue;
        const [a, b] = s.samples,
          first = ((b.gone - a.gone) / ((b.t - a.t) * s.ms)) * 1000;
        expect(first, name).toBeLessThan(SPEED[id][s.way]! * 0.75);
      }
  });
  it("looks where it goes: it stops to turn, and never walks backwards", () => {
    for (const { name, thereAndBack } of trips)
      for (const s of thereAndBack) {
        if (s.way === "climb" || s.way === "seep" || s.way === "mount")
          continue;
        const steps = s.samples
          .slice(1)
          .map((b, k) => b.x - s.samples[k].x)
          .filter((dx) => Math.abs(dx) > 0.01)
          .map(Math.sign);
        expect(new Set(steps).size, `${name}, ${s.way}`).toBeLessThan(2);
      }
  });
  it("bends a snail round, never turns it like a compass", () => {
    for (const { name, ride } of trips.filter((t) => t.id === "prismatail"))
      for (const s of ride.filter((s) => s.way === "climb"))
        s.samples.slice(1).forEach((b, k) => {
          const turned = Math.abs(b.heading - s.samples[k].heading);
          expect(turned, `${name} at ${b.x},${b.y}`).toBeLessThan(35);
        });
  });
});
