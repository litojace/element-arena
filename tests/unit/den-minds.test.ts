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
import { givesLivesTime } from "./helpers/den-suites/time";

givesLivesTime();

const surface = (den: keyof typeof ROOMS, id: string) => {
  const s = ROOMS[den].surfaces.find((s) => s.id === id);
  if (!s) throw new Error(`no surface ${id} in ${den}`);
  return s;
};

const CLUB = ROOMS.club;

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
