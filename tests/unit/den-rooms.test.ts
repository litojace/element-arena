// The dens' room maps (docs/den-keepers.md, "The room map"): the maps agree
// with themselves, and nobody rests on a line in the picture.
import { describe, expect, it } from "vitest";
import { DEN_IDS, type DenId } from "../../packages/shared/src/lobby-dens";
import type { BodyId } from "../../apps/client/src/story/den-keepers/who";
import { placed } from "../../scripts/keeper-paint/planned";
import { ROOM_PLANS } from "../../scripts/keeper-paint/room-plans";
import { ROOMS } from "../../apps/client/src/story/den-keepers/rooms";
import {
  floorDepth,
  heightOf,
  isBand,
  overlap,
  refusal,
  restRefusal,
} from "../../apps/client/src/story/den-keepers/rooms/fits";
import type {
  RoomMap,
  Surface,
} from "../../apps/client/src/story/den-keepers/rooms/types";
import { BODY_IDS } from "./helpers/den-lives";

const surface = (room: RoomMap, id: string) => {
  const s = room.surfaces.find((s) => s.id === id);
  if (!s) throw new Error(`no surface ${id}`);
  return s;
};

describe.each(DEN_IDS)("the %s map", (den) => {
  const room = ROOMS[den];

  it("names each thing once, and every surface's object is there", () => {
    const ids = room.objects.map((o) => o.id);
    expect(new Set(ids).size).toBe(ids.length);
    const surfaces = room.surfaces.map((s) => s.id);
    expect(new Set(surfaces).size).toBe(surfaces.length);
    for (const s of room.surfaces) if (s.on) expect(ids).toContain(s.on);
  });

  it("says of every object what can be on it, or why nothing can", () => {
    const silent = room.objects.filter(
      (o) => !o.not && !room.surfaces.some((s) => s.on === o.id),
    );
    expect(silent.map((o) => o.id)).toEqual([]);
  });

  it("keeps bare wall, glass and air clear of everything else", () => {
    const clashes = room.surfaces
      .filter((s) => ["wall", "glass", "air"].includes(s.kind))
      .flatMap((s) =>
        room.objects
          // What is far behind the room is no obstacle.
          .filter((o) => o.id !== s.on && o.layer !== "far")
          .filter((o) => overlap(s.box, o.box))
          .filter((o) => !isBand(o) && !s.before?.includes(o.id))
          .map((o) => `${s.id} / ${o.id}`),
      );
    expect(clashes).toEqual([]);
  });

  it("leaves the floor free only where nothing stands in the lane", () => {
    const lane = surface(room, "lane");
    const clashes = lane.free!.flatMap(([x0, x1]) =>
      room.objects
        // One whose foot is at the wall leaves the lane open before it.
        .filter((o) => o.layer === "floor" && o.box[3] > 480)
        .filter((o) => overlap([x0, 478, x1, 500], o.box))
        .map((o) => o.id),
    );
    expect(clashes).toEqual([]);
  });

  it("measures the lane's depth by the floor's own lines", () => {
    const lane = surface(room, "lane");
    const deep = floorDepth(room.eye, 500);
    expect(Math.abs(lane.depth - deep)).toBeLessThan(15);
  });

  it("has a floor for all who walk, and air for all who fly", () => {
    const homes = (id: (typeof BODY_IDS)[number]) =>
      room.surfaces.filter((s) => refusal(id, room, s) === null).length;
    for (const id of BODY_IDS) expect(homes(id), id).toBeGreaterThan(0);
  });
});

describe("nobody rests on a line in the picture", () => {
  const moulding: Surface = {
    id: "trim",
    kind: "top",
    box: [560, 338, 1030, 338],
    depth: 8,
    known: "judged",
    why: "",
  };
  it("refuses the ram on the wainscot's trim", () => {
    expect(refusal("grumblecrag", ROOMS.club, moulding)).toMatch(/too shallow/);
  });
  it("refuses a sleeper across a curtain, whatever holds it up", () => {
    const deep: Surface = {
      ...moulding,
      depth: 200,
      box: [200, 400, 560, 400],
    };
    expect(restRefusal("somnara", ROOMS.club, deep, 250, 340)).toBe(
      "lies across: Curtain",
    );
  });
  it("refuses the tub on the window sills, and anywhere but the floor", () => {
    for (const den of DEN_IDS)
      for (const s of ROOMS[den].surfaces)
        if (s.kind !== "floor")
          expect(
            refusal("tidewyrm", ROOMS[den], s),
            `${den} ${s.id}`,
          ).not.toBeNull();
  });
  it("lets the ram up on the hearth stone, not on the roof's low wall", () => {
    expect(
      refusal("grumblecrag", ROOMS.cabin, surface(ROOMS.cabin, "hearth-top")),
    ).toBeNull();
    expect(
      refusal("grumblecrag", ROOMS.roof, surface(ROOMS.roof, "cap")),
    ).toMatch(/too high/);
  });
  it("measures a height from where the thing stands, not from the wall", () => {
    // 24 units of picture, but its front stands far out from the wall.
    expect(heightOf(ROOMS.cabin, surface(ROOMS.cabin, "hearth-top"))).toBe(19);
    expect(heightOf(ROOMS.roof, surface(ROOMS.roof, "cap"))).toBe(57);
  });
  it("lets only ink up a paper wall", () => {
    const paper = surface(ROOMS.dojo, "paper");
    expect(refusal("prismatail", ROOMS.dojo, paper)).not.toBeNull();
    expect(refusal("gloomshade", ROOMS.dojo, paper)).toBeNull();
  });
  it("finds a full top full", () => {
    expect(
      refusal("gloomshade", ROOMS.club, surface(ROOMS.club, "shelf-top")),
    ).toMatch(/no free place/);
  });
  it("lets someone on a top sit before a window, not before a picture", () => {
    const top = surface(ROOMS.space, "console-top");
    expect(restRefusal("gloomshade", ROOMS.space, top, 428, 384)).toBeNull();
    const board: RoomMap = {
      ...ROOMS.space,
      objects: ROOMS.space.objects.map((o) =>
        o.id === "window-1" ? { ...o, name: "Picture", offers: [] } : o,
      ),
    };
    expect(restRefusal("gloomshade", board, top, 428, 384)).toBe(
      "lies across: Picture",
    );
  });
});

describe("the plan for the rooms to come", () => {
  it.each(Object.entries(ROOM_PLANS))(
    "%s: holds each of the eight, no two in one place",
    (den, plan) => {
      const room = ROOMS[den as DenId];
      const homes = Object.entries(plan).map(([id, { home, visits = [] }]) => {
        for (const spot of visits) placed(id as BodyId, room, spot);
        return [id, placed(id as BodyId, room, home)] as const;
      });
      expect(homes).toHaveLength(8);
      for (const [i, [a, box]] of homes.entries())
        for (const [b, other] of homes.slice(i + 1))
          expect(overlap(box, other), `${a} is in ${b}`).toBe(false);
    },
  );
});
