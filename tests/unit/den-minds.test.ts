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
import { slotsOf } from "../../apps/client/src/story/den-keepers/rooms/slots";
import type { Box } from "../../apps/client/src/story/den-keepers/rooms/types";
import {
  AT_A_PINCH,
  awayFromControls,
  hidden,
  inSight,
  inTheOpen,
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
      if (h.kind === "go")
        ends.push({ id: h.id, at: now + h.legs.reduce((s, l) => s + l.ms, 0) });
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
  // A 4:3 screen with two has clear floor for two bodies, and three need it.
  const most = stage === "1024x768/2" ? AT_A_PINCH : 1;
  it("all find a place in sight, none on another", () => {
    const places = worldOn(stage).places();
    expect(places).toHaveLength(7);
    expect(
      places.filter((p) => !inSight(SIGHTS[stage], p.at.box)).length,
    ).toBeLessThan(2);
    for (const p of places) {
      expect(
        hidden(SIGHTS[stage], p.at.box),
        `${p.id} at ${p.at.id}`,
      ).toBeLessThan(most);
      for (const q of places)
        if (p !== q)
          expect(overlap(p.at.box, q.at.box), `${p.id} on ${q.id}`).toBe(false);
    }
  });

  it("move two at a time, rest in sight, and are never two in one place", () => {
    const world = worldOn(stage);
    const trips = new Map<string, number>();
    live(world, 600, (now, happened) => {
      expect(world.moving()).toBeLessThanOrEqual(MOVE_AT_ONCE);
      for (const h of happened)
        if (h.kind === "go") {
          trips.set(h.id, (trips.get(h.id) ?? 0) + 1);
          expect(
            hidden(SIGHTS[stage], h.to.box),
            `${h.id} to ${h.to.id} at ${now}`,
          ).toBeLessThan(most);
        }
      const at = world.places().map((p) => p.at.box);
      for (const [i, a] of at.entries())
        for (const b of at.slice(i + 1)) expect(overlap(a, b)).toBe(false);
    });
    // Each has a life, and none is forever on the move.
    for (const id of DEN_KEEPER_IDS)
      expect(trips.get(id) ?? 0, id).toBeGreaterThan(1);
  });

  it("fly well away from every control, there and all the way", () => {
    const world = worldOn(stage, 5),
      sight = SIGHTS[stage];
    let flights = 0;
    for (const p of world.places())
      if (p.at.surface.kind === "air")
        expect(awayFromControls(sight, p.at.box), p.at.id).toBe(true);
    live(world, 600, (_, happened) => {
      for (const h of happened) {
        if (h.kind !== "go" || h.legs[0].way !== "fly") continue;
        flights++;
        const { w, h: tall } = BODIES[h.id];
        for (const { x, y } of rideOf(h.id, h.legs).flatMap((s) => s.samples))
          expect(
            awayFromControls(sight, [x - w / 2, y - tall, x + w / 2, y]),
            `${h.id} to ${h.to.id} at ${x},${y}`,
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

it.each(STAGES.filter((s) => s.endsWith("/1")))(
  "whoever stands on the floor stands clear of a lone fighter: %s",
  (stage) => {
    const world = worldOn(stage, 12);
    live(world, 600, () => {
      for (const p of world.places())
        if (!p.going && p.at.surface.kind === "floor")
          expect(inTheOpen(SIGHTS[stage], p.at.box), `${p.id} ${p.at.id}`).toBe(
            true,
          );
    });
  },
);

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
      .filter((p) => !p.going && !inSight(four, (p.home ?? p.at).box)).length;
  const before = behind();
  expect(before).toBeGreaterThan(0);
  world.sees(four, 1000);
  live(world, 90, undefined, 1000);
  expect(behind()).toBe(0);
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
