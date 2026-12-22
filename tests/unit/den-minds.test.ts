// The small Keepers' lives (docs/den-keepers.md, "A mind of their own"):
// replayed for ten minutes on every stage the Lobby has shown, one to four
// fighters at five sizes (fixtures/den-sights.json, measured in the page).
import { describe, expect, it } from "vitest";
import { DEN_KEEPER_IDS } from "../../packages/shared/src/den-keepers";
import type { RaidBossId } from "../../packages/shared/src/raid-roster";
import { rng } from "../../apps/client/src/lobby-dens/kit";
import {
  createWorld,
  MOVE_AT_ONCE,
  type Happening,
} from "../../apps/client/src/story/den-keepers/minds/world";
import { NATURES } from "../../apps/client/src/story/den-keepers/minds/natures";
import {
  pathTo,
  sizeAt,
  TRACKS,
} from "../../apps/client/src/story/den-keepers/moves/paths";
import { rideOf } from "../../apps/client/src/story/den-keepers/moves/ride";
import { ROOMS } from "../../apps/client/src/story/den-keepers/rooms";
import { BODIES } from "../../apps/client/src/story/den-keepers/rooms/bodies";
import {
  isBand,
  overlap,
} from "../../apps/client/src/story/den-keepers/rooms/fits";
import {
  reachRefusal,
  waysUp,
} from "../../apps/client/src/story/den-keepers/rooms/reach";
import {
  slotsOf,
  type Slot,
} from "../../apps/client/src/story/den-keepers/rooms/slots";
import type { Box } from "../../apps/client/src/story/den-keepers/rooms/types";
import {
  openAir,
  badlySeen,
  behindFighters,
  mayRest,
  type Sight,
} from "../../apps/client/src/story/den-keepers/sight";
import MEASURED from "./fixtures/den-sights.json";

const SIGHTS = MEASURED as unknown as Record<string, Sight>;
const STAGES = Object.keys(SIGHTS);
const room = ROOMS.club;
const surface = (den: keyof typeof ROOMS, id: string) => {
  const s = ROOMS[den].surfaces.find((s) => s.id === id);
  if (!s) throw new Error(`no surface ${id} in ${den}`);
  return s;
};

type Go = Extract<Happening, { kind: "go" }>;
type World = ReturnType<typeof createWorld>;

/** What someone sets out on: a trip, or a call on a friend and back. */
const tripOf = (h: Happening) =>
  h.kind === "go"
    ? { id: h.id, legs: h.legs }
    : h.kind === "meet" && h.call
      ? { id: h.call.id, legs: [h.call.there, h.call.back] }
      : undefined;

/** Live `seconds` in steps of a quarter, a trip taking as long as its legs. */
function live(
  world: World,
  seconds: number,
  each: (now: number, happened: Happening[]) => void = () => {},
  from = 0,
) {
  const ends: { id: RaidBossId; at: number }[] = [];
  for (let now = from; now < from + seconds * 1000; now += 250) {
    const happened: Happening[] = [];
    for (const e of ends.filter((e) => e.at <= now)) {
      ends.splice(ends.indexOf(e), 1);
      const does = world.arrived(e.id, now);
      if (does) happened.push(does);
    }
    for (const h of world.next(now)) {
      happened.push(h);
      const trip = tripOf(h);
      if (trip)
        ends.push({
          id: trip.id,
          at: now + trip.legs.reduce((s, l) => s + l.ms, 0),
        });
    }
    each(now, happened);
  }
}
const worldOn = (stage: string, seed = 7) =>
  createWorld({
    room,
    ids: DEN_KEEPER_IDS,
    sight: SIGHTS[stage],
    random: rng(seed),
    now: 0,
  });

describe.each(STAGES)("seven Keepers on the stage %s", (stage) => {
  // Alone everyone is clear of the fighter. Two to four with wide heads
  // leave gaps narrower than a Keeper: then about half of it at worst, more
  // on a 4:3 screen with two (docs/den-keepers.md, "Between the fighters").
  const most = (kind: string) =>
    stage.endsWith("/1")
      ? kind === "floor"
        ? 0
        : 0.6
      : stage === "1024x768/2"
        ? 0.75
        : 0.6;
  const seenWell = (id: string, at: Slot) => {
    expect(mayRest(SIGHTS[stage], at.box), `${id} at ${at.id}`).toBe(true);
    expect(
      behindFighters(SIGHTS[stage], at.box),
      `${id} at ${at.id}`,
    ).toBeLessThanOrEqual(most(at.surface.kind));
  };
  it("all find a place, under no control, none on another", () => {
    for (let seed = 1; seed <= 12; seed++) {
      const places = worldOn(stage, seed).places();
      expect(places).toHaveLength(7);
      for (const p of places) {
        seenWell(p.id, p.at);
        for (const q of places)
          if (p !== q)
            expect(overlap(p.at.box, q.at.box), `${p.id} on ${q.id}`).toBe(
              false,
            );
      }
    }
  });

  it("move two at a time, rest in sight, and are never two in one place", () => {
    const world = worldOn(stage);
    const trips = new Map<string, number>();
    live(world, 600, (_, happened) => {
      expect(world.moving()).toBeLessThanOrEqual(MOVE_AT_ONCE);
      for (const h of happened)
        if (h.kind === "go") {
          trips.set(h.id, (trips.get(h.id) ?? 0) + 1);
          seenWell(h.id, h.to);
          // Out and back: it turns on the screen, clear of the menu.
          const xs = h.legs.map((l) => l.to[0]),
            far = xs.sort(
              (a, b) => Math.abs(b - h.to.x) - Math.abs(a - h.to.x),
            )[0],
            { w, h: tall } = BODIES[h.id];
          if (
            // Two with their controls fill a 4:3 floor.
            stage !== "1024x768/2" &&
            h.to.surface.kind === "floor" &&
            h.legs[0].from[0] === h.to.x
          )
            expect(
              mayRest(SIGHTS[stage], [
                far - w / 2,
                484 - tall,
                far + w / 2,
                484,
              ]),
              `${h.id} turns at ${far}`,
            ).toBe(true);
        }
      const at = world.places().map((p) => p.at.box);
      for (const [i, a] of at.entries())
        for (const b of at.slice(i + 1)) expect(overlap(a, b)).toBe(false);
    });
    // Each has a life, and none is forever on the move.
    for (const id of DEN_KEEPER_IDS)
      expect(trips.get(id) ?? 0, id).toBeGreaterThan(1);
  });

  it("fly inside the screen and well away from every control, there and all the way", () => {
    const world = worldOn(stage, 5),
      sight = SIGHTS[stage];
    let flights = 0;
    for (const p of world.places())
      if (p.at.surface.kind === "air")
        expect(openAir(sight, p.at.box), p.at.id).toBe(true);
    live(world, 600, (_, happened) => {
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
    const world = worldOn(stage, 21);
    const from = new Map(world.places().map((p) => [p.id, p.at]));
    live(world, 600, (_, happened) => {
      for (const h of happened) if (h.kind === "go") followed(h, from);
    });
  });
});

/** A trip starts where it was, has no gap, and crosses no thing on its way. */
function followed(
  { id, legs, to }: Go,
  from: Map<RaidBossId, { x: number; y: number }>,
) {
  const was = from.get(id)!;
  expect(legs[0].from).toEqual([was.x, was.y]);
  expect(legs.at(-1)!.to).toEqual([to.x, to.y]);
  from.set(id, to);
  legs.forEach((leg, i) => {
    if (i) expect(leg.from).toEqual(legs[i - 1].to);
    expect(leg.ms).toBeGreaterThan(0);
    if (leg.way !== "climb" && leg.way !== "seep") return;
    // Its middle's line: no picture, curtain, clock or neighbour on it.
    for (let k = 0; k <= 10; k++) {
      const x = leg.from[0] + ((leg.to[0] - leg.from[0]) * k) / 10,
        y = leg.from[1] + ((leg.to[1] - leg.from[1]) * k) / 10,
        dot: Box = [x - 8, y - 8, x + 8, y + 8];
      const hit = room.objects.filter(
        (o) =>
          !isBand(o) &&
          o.layer !== "floor" &&
          !["window", "sill", "curtain-l", "curtain-r"].includes(o.id) &&
          overlap(dot, o.box),
      );
      expect(hit.map((o) => `${id} ${leg.way} over ${o.id}`)).toEqual([]);
    }
  });
}

it("replays the same lives from the same seed", () => {
  const told = (seed: number) => {
    const lines: string[] = [];
    live(worldOn(STAGES[0], seed), 300, (now, happened) => {
      for (const h of happened)
        lines.push(`${now} ${h.kind} ${"id" in h ? h.id : ""}`);
    });
    return lines;
  };
  expect(told(3)).toEqual(told(3));
  expect(told(3)).not.toEqual(told(4));
});

it("makes way when friends come in: whoever is hidden moves first", () => {
  const world = worldOn("667x375/1");
  const four = SIGHTS["667x375/4"];
  const behind = () =>
    world
      .places()
      .filter((p) => !p.going && badlySeen(four, (p.home ?? p.at).box)).length;
  const before = behind();
  expect(before).toBeGreaterThan(0);
  world.sees(four, 1000);
  live(world, 90, undefined, 1000);
  expect(behind()).toBeLessThan(before);
});

it("meets one friend at a time, those who mean something first", () => {
  for (const stage of STAGES) {
    const met: number[] = [];
    live(worldOn(stage, 9), 300, (now, happened) => {
      for (const h of happened) if (h.kind === "meet") met.push(now);
    });
    expect(met.length, stage).toBeGreaterThan(2);
    expect(met[0], stage).toBeGreaterThan(8000);
    for (const [i, at] of met.slice(1).entries())
      expect(at - met[i], stage).toBeGreaterThanOrEqual(9000);
  }
});

it("calls on a friend by air: right up to it, and home again", () => {
  let calls = 0;
  for (const stage of STAGES)
    for (const seed of [3, 9]) {
      const world = worldOn(stage, seed);
      live(world, 300, (_, happened) => {
        for (const h of happened) {
          if (h.kind !== "meet" || !h.call) continue;
          calls++;
          const { id, there, back } = h.call,
            { first, second } = h.meeting,
            places = new Map(world.places().map((p) => [p.id, p.at])),
            friend = places.get(first === id ? second : first)!.box,
            me = BODIES[id],
            [x, y] = there.to;
          expect([...there.from]).toEqual([
            places.get(id)!.x,
            places.get(id)!.y,
          ]);
          expect(back.to).toEqual(there.from);
          expect(
            overlap(
              [x - me.w / 2 - 1, y - me.h - 1, x + me.w / 2 + 1, y + 1],
              friend,
            ),
            `${stage}: ${id} by its friend`,
          ).toBe(true);
        }
      });
    }
  expect(calls).toBeGreaterThan(20);
});

it("answers a tap, and goes elsewhere after one too many", () => {
  const world = worldOn(STAGES[0]);
  const said = Array.from({ length: NATURES.grumblecrag.patience }, (_, i) =>
    world.tapped("grumblecrag", 1000 + i * 300),
  );
  expect(said).toEqual(["answers", "answers", "enough"]);
  const gone: string[] = [];
  live(
    world,
    12,
    (_, h) => h.forEach((e) => e.kind === "go" && gone.push(e.id)),
    2000,
  );
  expect(gone[0]).toBe("grumblecrag");
  // Slow taps are just taps.
  expect(world.tapped("emberwing", 20_000)).toBe("answers");
  expect(world.tapped("emberwing", 40_000)).toBe("answers");
  expect(world.tapped("emberwing", 60_000)).toBe("answers");
});

describe("there is a way there in sight, or it is no place", () => {
  it("lets the snail up between the cactus and the mug, and across the panelling", () => {
    const [glass] = waysUp("prismatail", room, surface("club", "glass"));
    expect(glass[0]).toBeGreaterThan(350);
    expect(glass[1]).toBeLessThan(416);
    const slots = slotsOf("prismatail", room);
    const at = (id: string) => slots.find((s) => s.surface.id === id)!;
    const legs = pathTo({
      id: "prismatail",
      room,
      from: at("glass"),
      to: at("wall-left"),
      track: "back",
    });
    expect(new Set(legs.map((l) => l.way))).toEqual(new Set(["climb"]));
  });
  it("lets ink up the dojo's chest to the folded suit, not onto the roof's fan", () => {
    expect(
      reachRefusal("gloomshade", ROOMS.dojo, surface("dojo", "suit")),
    ).toBeNull();
    expect(
      reachRefusal("gloomshade", ROOMS.roof, surface("roof", "ac-top")),
    ).toMatch(/no way/);
  });
  it("keeps the neighbours' places theirs", () => {
    for (const den of ["cabin", "roof", "tree", "space"] as const) {
      const lives = ROOMS[den].objects.filter((o) => o.lives);
      expect(lives.length, den).toBeGreaterThan(0);
      for (const id of DEN_KEEPER_IDS)
        for (const slot of slotsOf(id, ROOMS[den]))
          for (const o of lives)
            expect(overlap(slot.box, o.box), `${id} ${slot.id} ${o.id}`).toBe(
              false,
            );
    }
  });
  it("goes behind a curtain under its hem, never over its cloth", () => {
    const behind = slotsOf("gloomshade", room).filter(
        (s) => s.surface.kind === "inside",
      ),
      lane = slotsOf("gloomshade", room).find((s) => s.surface.id === "lane")!;
    expect(behind.length).toBeGreaterThan(1);
    for (const to of behind)
      for (const from of [lane, behind[0], behind[behind.length - 1]]) {
        if (from === to) continue;
        const curtain = room.objects.find((o) => o.id === to.surface.on)!;
        for (const leg of pathTo({
          id: "gloomshade",
          room,
          from,
          to,
          track: "back",
        }))
          if (leg.way !== "hide")
            for (const [x, y] of [leg.from, leg.to])
              expect(
                overlap([x - 40, y - 45, x + 40, y + 45], curtain.box),
                `${leg.way} from ${from.id} to ${to.id}`,
              ).toBe(false);
      }
  });
  it("looks out from behind a curtain only where the sill holds it", () => {
    for (const s of slotsOf("gloomshade", room))
      if (s.surface.kind === "inside")
        expect(Math.abs(s.surface.box[3] - s.y - 32), s.id).toBeLessThan(4);
  });
  it("lives on the one stretch of floor it can walk, not past the arcade", () => {
    for (const id of DEN_KEEPER_IDS)
      for (const slot of slotsOf(id, room))
        if (slot.surface.kind === "floor")
          expect(slot.x, `${id} ${slot.id}`).toBeLessThan(1544);
  });
  it("passes behind or in front of one at rest, a body's depth away", () => {
    expect(sizeAt(TRACKS.back)).toBeGreaterThanOrEqual(1);
    expect(sizeAt(TRACKS.front)).toBeLessThanOrEqual(1.1);
  });
});
