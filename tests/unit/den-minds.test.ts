// The small Keepers' lives (docs/den-keepers.md, "A mind of their own"):
// replayed for ten minutes on every stage the Lobby has shown.
import { describe, expect, it } from "vitest";
import {
  createWorld,
  type Happening,
} from "../../apps/client/src/story/den-keepers/minds/world";
import { PACES } from "../../apps/client/src/story/den-keepers/minds/paces";
import { NATURES } from "../../apps/client/src/story/den-keepers/minds/natures";
import { SEEN_SITTING } from "../../apps/client/src/story/den-keepers/minds/stops";
import {
  onTrack,
  stoodBefore,
  TURNS_CLEAR,
} from "../../apps/client/src/story/den-keepers/minds/ways";
import {
  pathTo,
  type Point,
} from "../../apps/client/src/story/den-keepers/moves/paths";
import { rideOf } from "../../apps/client/src/story/den-keepers/moves/ride";
import { ROOMS } from "../../apps/client/src/story/den-keepers/rooms";
import { BODIES } from "../../apps/client/src/story/den-keepers/rooms/bodies";
import {
  bodyBox,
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
import type {
  Box,
  RoomObject,
} from "../../apps/client/src/story/den-keepers/rooms/types";
import type { BodyId } from "../../apps/client/src/story/den-keepers/who";
import {
  openAir,
  badlySeen,
  behindFighters,
  mayRest,
  outOfSight,
} from "../../apps/client/src/story/den-keepers/sight";
import {
  BODY_IDS,
  live,
  mostHidden,
  room,
  SIGHTS,
  STAGES,
  tripOf,
  worldOn,
} from "./helpers/den-lives";

const surface = (den: keyof typeof ROOMS, id: string) => {
  const s = ROOMS[den].surfaces.find((s) => s.id === id);
  if (!s) throw new Error(`no surface ${id} in ${den}`);
  return s;
};

const CLUB = ROOMS.club;

type Go = Extract<Happening, { kind: "go" }>;

describe.each(STAGES)("eight bodies on the stage %s", (stage) => {
  // Alone everyone is clear of the fighter, but for a hair. Two to four with
  // wide heads leave gaps narrower than a Keeper: then about half of it at
  // worst, or more on the stages the helper names (docs/den-keepers.md,
  // "Between the fighters").
  const most = (at: Slot) =>
    stage.endsWith("/1")
      ? onTrack(at)
        ? SEEN_SITTING
        : at.surface.kind === "floor"
          ? 0.1
          : 0.6
      : mostHidden(stage);
  const seenWell = (id: string, at: Slot) => {
    expect(mayRest(SIGHTS[stage], at.box), `${id} at ${at.id}`).toBe(true);
    expect(
      behindFighters(SIGHTS[stage], at.box),
      `${id} at ${at.id}`,
    ).toBeLessThanOrEqual(most(at));
  };
  it("all find a place, under no control, none on another", () => {
    for (let seed = 1; seed <= 12; seed++) {
      const places = worldOn(stage, seed).places();
      expect(places).toHaveLength(8);
      for (const p of places) {
        seenWell(p.id, p.at);
        for (const q of places)
          if (p !== q)
            expect(overlap(p.at.takes, q.at.takes), `${p.id} on ${q.id}`).toBe(
              false,
            );
      }
    }
  });

  it("move two at a time, rest in sight, and are never two in one place", () => {
    const world = worldOn(stage);
    const trips = new Map<string, number>();
    live(world, 600, (_, happened) => {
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
    // They get about: one at most is wedged in where it is, and does things
    // there (den-doings.test.ts).
    const stays = BODY_IDS.filter((id) => (trips.get(id) ?? 0) < 2);
    expect(stays.length, `${stays} never set out`).toBeLessThanOrEqual(1);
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
function followed({ id, legs, to }: Go, from: Map<BodyId, Slot>) {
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
  // How often is partly luck in a full room, so nobody lives alone on any
  // stage, and it is judged over them all.
  const SEEDS = [8, 9];
  let all = 0;
  for (const stage of STAGES) {
    let meetings = 0;
    for (const seed of SEEDS) {
      const met: number[] = [];
      live(worldOn(stage, seed), 300, (now, happened) => {
        for (const h of happened) if (h.kind === "meet") met.push(now);
      });
      meetings += met.length;
      for (const [i, at] of met.entries())
        if (i) expect(at - met[i - 1], stage).toBeGreaterThanOrEqual(9000);
        else expect(at, stage).toBeGreaterThan(8000);
    }
    expect(meetings, stage).toBeGreaterThan(1);
    all += meetings;
  }
  expect(all / STAGES.length / SEEDS.length).toBeGreaterThan(6);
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
            { first, second } = h,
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
  it("lets ink up between the cactus and the mug, and keeps the snail off every wall", () => {
    const [glass] = waysUp("gloomshade", CLUB, surface("club", "glass"));
    expect(glass[0]).toBeGreaterThan(350);
    expect(glass[1]).toBeLessThan(416);
    // The owner, 22 Dec: "cho đi dưới đất thôi".
    for (const den of Object.values(ROOMS))
      for (const slot of slotsOf("prismatail", den))
        expect(slot.surface.kind).toBe("floor");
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
      for (const id of BODY_IDS)
        for (const slot of slotsOf(id, ROOMS[den]))
          for (const o of lives)
            expect(overlap(slot.box, o.box), `${id} ${slot.id} ${o.id}`).toBe(
              false,
            );
    }
  });
  it("goes behind a curtain under its hem, never over its cloth", () => {
    const behind = slotsOf("gloomshade", CLUB).filter(
        (s) => s.surface.kind === "inside",
      ),
      lane = slotsOf("gloomshade", CLUB).find((s) => s.surface.id === "lane")!;
    expect(behind.length).toBeGreaterThan(1);
    for (const to of behind)
      for (const from of [lane, behind[0], behind[behind.length - 1]]) {
        if (from === to) continue;
        const curtain = CLUB.objects.find((o) => o.id === to.surface.on)!;
        for (const leg of pathTo({
          id: "gloomshade",
          room: CLUB,
          from,
          to,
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
    for (const s of slotsOf("gloomshade", CLUB))
      if (s.surface.kind === "inside")
        expect(Math.abs(s.surface.box[3] - s.y - 32), s.id).toBeLessThan(4);
  });
  it("lives on the one stretch of floor it can walk, not past the arcade", () => {
    for (const id of BODY_IDS)
      for (const slot of slotsOf(id, CLUB))
        if (slot.surface.kind === "floor")
          expect(slot.x, `${id} ${slot.id}`).toBeLessThan(1544);
  });
});

// LEAD, 22 Dec: "the cloud STAYS where it is, empty, ... until it comes back".
it("Snoozaku walks in its sleep and comes back to its cloud", () => {
  let walks = 0;
  for (const stage of STAGES) {
    const world = worldOn(stage, 6);
    live(world, 300, (_, happened) => {
      for (const h of happened)
        if (h.kind === "go" && h.id === "somnara" && !h.scoots) {
          const cloud = world.places().find((p) => p.id === h.id)!.home!;
          expect(h.to.id).toBe(cloud.id);
          expect(h.legs.at(-1)!.to).toEqual([cloud.x, cloud.y]);
          walks++;
        }
    });
  }
  expect(walks / STAGES.length).toBeGreaterThan(2);
});
