// How the small Keepers get about in a den (docs/den-keepers.md, "A mind of
// their own"): replayed for minutes on each stage.
import { describe, expect, it } from "vitest";
import type { Happening } from "../../../../apps/client/src/story/den-keepers/minds/world";
import { PACES } from "../../../../apps/client/src/story/den-keepers/minds/paces";
import {
  onTrack,
  stoodBefore,
  TURNS_CLEAR,
} from "../../../../apps/client/src/story/den-keepers/minds/ways";
import type { Point } from "../../../../apps/client/src/story/den-keepers/moves/paths";
import { rideOf } from "../../../../apps/client/src/story/den-keepers/moves/ride";
import { ROOMS } from "../../../../apps/client/src/story/den-keepers/rooms";
import { BODIES } from "../../../../apps/client/src/story/den-keepers/rooms/bodies";
import {
  bodyBox,
  isBand,
  overlap,
} from "../../../../apps/client/src/story/den-keepers/rooms/fits";
import type { Slot } from "../../../../apps/client/src/story/den-keepers/rooms/slots";
import type {
  Box,
  RoomMap,
  RoomObject,
} from "../../../../apps/client/src/story/den-keepers/rooms/types";
import type { BodyId } from "../../../../apps/client/src/story/den-keepers/who";
import {
  badlySeen,
  behindFighters,
  mayRest,
  openAir,
  outOfSight,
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

const SECONDS = 300;
type Go = Extract<Happening, { kind: "go" }>;

/** A trip starts where it was, has no gap, and crosses no thing on its way. */
function followed(
  room: RoomMap,
  { id, legs, to }: Go,
  from: Map<BodyId, Slot>,
) {
  const was = from.get(id)!,
    ends = [was, to].flatMap(({ surface: { on } }) =>
      room.objects.filter((o) => o.id === on),
    );
  /** The thing it comes from or goes to, and what that is part of; and a clear stretch of a shelf. */
  const lets = (o: RoomObject, x: number) =>
    ends.some(
      ({ box: [x0, y0, x1, y1] }) =>
        o.box[0] <= x0 && o.box[1] <= y0 && o.box[2] >= x1 && o.box[3] >= y1,
    ) ||
    room.surfaces.some(
      (s) =>
        s.kind === "top" &&
        s.on === o.id &&
        s.free?.some(([a, b]) => x > a && x < b),
    );
  expect(legs[0].from).toEqual([was.x, was.y]);
  expect(legs.at(-1)!.to).toEqual([to.x, to.y]);
  from.set(id, to);
  legs.forEach((leg, i) => {
    if (i) expect(leg.from).toEqual(legs[i - 1].to);
    expect(leg.ms).toBeGreaterThan(0);
    if (leg.way !== "seep") return;
    // Its middle's line: no picture, curtain, clock or neighbour on it.
    for (let k = 0; k <= 10; k++) {
      const x = leg.from[0] + ((leg.to[0] - leg.from[0]) * k) / 10,
        y = leg.from[1] + ((leg.to[1] - leg.from[1]) * k) / 10,
        dot: Box = [x - 8, y - 8, x + 8, y + 8];
      const hit = room.objects.filter(
        (o) =>
          !isBand(o) &&
          o.layer !== "floor" &&
          o.layer !== "far" &&
          // Ink may run over a pane.
          !o.offers?.includes("glass") &&
          !lets(o, x) &&
          overlap(dot, o.box),
      );
      expect(hit.map((o) => `${id} ${leg.way} over ${o.id}`)).toEqual([]);
    }
  });
}

export function getAbout(den: Den) {
  describe.each(STAGES)(`${den}: eight on the stage %s`, (stage) => {
    const seenWell = (id: string, at: Slot) => {
      expect(mayRest(SIGHTS[stage], at.box), `${id} at ${at.id}`).toBe(true);
      expect(
        behindFighters(SIGHTS[stage], at.box),
        `${id} at ${at.id}`,
      ).toBeLessThanOrEqual(mostHidden(den, stage, at));
    };
    it("move two at a time, rest in sight, and are never two in one place", () => {
      const world = worldIn(den, stage);
      const trips = new Map<string, number>();
      live(world, SECONDS, (_, happened) => {
        expect(world.moving()).toBeLessThanOrEqual(PACES.lively.moves);
        for (const h of happened)
          if (h.kind === "go") {
            trips.set(h.id, (trips.get(h.id) ?? 0) + 1);
            seenWell(h.id, h.to);
            // Out and back: it turns where half of it shows at least.
            if (h.to.surface.kind === "floor" && h.legs[0].from[0] === h.to.x) {
              const away = (p: Point) => Math.abs(p[0] - h.to.x),
                [far, y] = h.legs
                  .map((l) => l.to)
                  .reduce((a, b) => (away(b) > away(a) ? b : a)),
                turning = bodyBox(h.id, h.to.surface, far, y);
              expect(
                outOfSight(SIGHTS[stage], turning),
                `${h.id} turns at ${far}`,
              ).toBeLessThanOrEqual(0.51);
            }
          }
        const at = world.places();
        for (const [i, a] of at.entries())
          for (const b of at.slice(i + 1)) {
            const both = `${a.id} at ${a.at.id}, ${b.id} at ${b.at.id}`,
              behind = [a, b].find((p) => onTrack(p.at));
            if (!behind)
              expect(overlap(a.at.takes, b.at.takes), both).toBe(false);
            // Whoever sits on the track is behind the row, and seen.
            else
              expect(
                stoodBefore(behind.at.box, [(behind === a ? b : a).at.box]) *
                  Number(overlap(a.at.takes, b.at.takes)),
                both,
              ).toBeLessThanOrEqual(TURNS_CLEAR);
          }
      });
      // They get about; the sleeper as it likes.
      const stays = BODY_IDS.filter(
        (id) => id !== "somnara" && (trips.get(id) ?? 0) < 2,
      );
      expect(stays, "never set out twice").toEqual([]);
    });

    it("fly inside the screen and well away from every control, there and all the way", () => {
      const world = worldIn(den, stage, 5),
        sight = SIGHTS[stage];
      let flights = 0;
      for (const p of world.places())
        if (p.at.surface.kind === "air")
          expect(openAir(sight, p.at.box), p.at.id).toBe(true);
      live(world, SECONDS, (_, happened) => {
        for (const h of happened) {
          const trip = tripOf(h);
          if (trip?.legs[0].way !== "fly") continue;
          flights++;
          const { w, h: tall } = BODIES[trip.id];
          for (const { x, y } of rideOf(trip.id, trip.legs).flatMap(
            (s) => s.samples,
          ))
            expect(
              openAir(sight, [x - w / 2, y - tall, x + w / 2, y]),
              `${trip.id} (${h.kind}) at ${x},${y}`,
            ).toBe(true);
        }
      });
      expect(flights).toBeGreaterThan(3);
    });

    it("go every step of the way, through nothing", () => {
      const world = worldIn(den, stage, 21);
      const from = new Map(world.places().map((p) => [p.id, p.at]));
      live(world, SECONDS, (_, happened) => {
        for (const h of happened)
          if (h.kind === "go") followed(ROOMS[den], h, from);
      });
    });
  });

  it(`${den}: makes way when friends come in: whoever is hidden moves first`, () => {
    const world = worldIn(den, "667x375/1");
    const four = SIGHTS["667x375/4"];
    const behind = () =>
      world
        .places()
        .filter((p) => !p.going && badlySeen(four, (p.home ?? p.at).box))
        .length;
    const before = behind();
    expect(before).toBeGreaterThan(0);
    world.sees(four, 1000);
    live(world, 90, undefined, 1000);
    expect(behind()).toBeLessThan(before);
  });
}
