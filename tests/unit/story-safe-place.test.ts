/**
 * The story's own safe places hold a player as the raids' do
 * (raid-safe-place.ts): by the middle or the feet, out to the line the
 * player sees. Chapter 6's landing rings and chapter 3's hung lantern.
 */
import { describe, expect, it } from "vitest";
import type { Fighter, Snapshot } from "../../packages/shared/src/index";
import { RULES } from "../../packages/shared/src/index";
import { WORLD_ART } from "../../packages/shared/src/world-art";
import { SAFE_RING } from "../../packages/shared/src/raid-safe-place";
import {
  A_PLACE_TO_LAND as P,
  landingRingAt,
} from "../../packages/shared/src/story/a-place-to-land";
import { CHAPTER_3 } from "../../packages/shared/src/story/chapters/c3";
import { LIGHTS_ON } from "../../apps/server/src/story/keepers/inkpurr/numbers";
import type { Fx } from "../../apps/client/src/fx-engine";
import { t } from "../../apps/client/src/i18n";
import { INKPURR_VIEW } from "../../apps/client/src/story/keepers/inkpurr";
import { LUMIWICK_VIEW } from "../../apps/client/src/story/keepers/lumiwick";
import { drawPlaceToLand } from "../../apps/client/src/story/keepers/lumiwick-fx";
import { openLumiwick } from "../helpers/lumiwick-room";
import { openStage } from "../helpers/story-room";

const FEET = WORLD_ART.fighterFeet;
const DT = 1 / RULES.tick;

describe("chapter 6's landing rings", () => {
  const LEFT = 1;
  const ring = P.rings[LEFT]!;
  const above = (px: number) => ({ x: ring.x, y: ring.y - px });
  const below = (px: number) => ({ x: ring.x, y: ring.y + px });

  it("one is taken by the feet, at the ring's own edge", () => {
    expect(landingRingAt(above(P.radius + FEET - 1))).toBe(LEFT);
    expect(landingRingAt(above(P.radius + FEET + 1))).toBe(-1);
    expect(landingRingAt(below(P.radius - 1))).toBe(LEFT);
    expect(landingRingAt(below(P.radius + 1))).toBe(-1);
  });

  it("yours holds you as far as its cream line; the arrow comes on past it", () => {
    const room = openLumiwick();
    const { raid, me } = room;
    room.hold();
    room.put(me, ring);
    room.tick();
    expect(room.story().landing!.yours).toBe(LEFT);
    const held = (at: { x: number; y: number }) => {
      // Away from it for a while first: a go is lost after three seconds.
      for (let i = 0; i < 2.8 * RULES.tick; i++) {
        raid.warnings = [];
        room.put(me, { x: 300, y: 700 });
        room.tick();
      }
      const { tries } = room.story();
      const arrow = !!LUMIWICK_VIEW.answer!(raid, at);
      for (let i = 0; i < 0.5 * RULES.tick; i++) {
        raid.warnings = [];
        room.put(me, at);
        room.tick();
      }
      const stays = room.story().tries === tries;
      expect(arrow, "the arrow back to the ring").toBe(!stays);
      return stays;
    };
    const edge = P.radius + SAFE_RING.yourLanding;
    expect(held(above(edge + FEET - 1))).toBe(true);
    expect(held(below(edge - 1))).toBe(true);
    expect(held(below(edge + 1))).toBe(false);
  });

  it.each([false, true])(
    "the cream line ends where your ring stops holding, at every moment (Reduce motion: %s)",
    (reduced) => {
      const edges = new Set<number>();
      let pen = { width: 0, color: 0 };
      const floorSolid = {
        lineStyle(width: number, color: number) {
          pen = { width, color };
          return this;
        },
        strokeCircle(_x: number, _y: number, r: number) {
          // The dark line under it is its outline.
          if (pen.color === 0xfff2d6)
            edges.add(Math.round((r + pen.width / 2) * 1000) / 1000);
          return this;
        },
      };
      // One for all its frames: the line fades in by it.
      const fx = { floorSolid } as unknown as Fx;
      const state = {
        time: 1,
        players: [],
        raid: {
          boss: "emberwing",
          braziers: [],
          story: { landing: { yours: LEFT, holders: [] } },
        },
      } as unknown as Snapshot;
      for (let clock = 0; clock < 4; clock += 0.05)
        drawPlaceToLand(fx, state, clock, false, reduced);
      expect([...edges]).toEqual([P.radius + SAFE_RING.yourLanding]);
    },
  );
});

describe("chapter 3's hung lantern", () => {
  const stage = CHAPTER_3.stages.find((s) => s.id === "c3-t8")!;

  it("counts a player whose feet are in its light, and the callout agrees", () => {
    const { arena, me } = openStage(stage);
    const raid = (arena as any).raid;
    const stand = (at: { x: number; y: number }, seconds = DT) => {
      for (let i = 0; i < Math.round(seconds / DT); i++) {
        // No swipe and no curse: only where the player stands matters here.
        raid.warnings = [];
        Object.assign(me as Fighter, { ...at, vx: 0, vy: 0, hp: 1000 });
        arena.tick();
      }
    };
    raid.phase = 3;
    (arena as any).damage((arena as any).boss(), 1e6, "me");
    const lantern = () => raid.story?.lantern;
    stand({ x: 800, y: 500 }, 1);
    for (let i = 0; i < 60 / DT && !lantern()?.hung; i++) {
      const real = (arena as any).boss();
      const held = lantern()?.held === "me";
      const loose = lantern() && lantern().held === undefined;
      stand(
        held
          ? { x: real.x - 76, y: real.y + 80 }
          : loose
            ? { x: lantern().x, y: lantern().y }
            : { x: 760, y: 520 },
      );
    }
    expect(lantern().hung).toBe(true);
    const { x, y } = lantern();
    /** Beside the light and a little above it, `px` in from where it ends. */
    const counted = (at: { x: number; y: number }) => {
      const before = raid.story.done;
      stand(at, 0.3);
      const counts = raid.story.done > before;
      const cue = INKPURR_VIEW.cue!(
        arena.snapshot() as unknown as Snapshot,
        "me",
      );
      expect(cue).toBe(
        t(counts ? "story.keeper.light.stay" : "story.keeper.light.back"),
      );
      return counts;
    };
    const up = 60,
      side = Math.sqrt(LIGHTS_ON.light ** 2 - (up - FEET) ** 2);
    const high = (px: number) => ({ x: x + side - px, y: y - up });
    expect(Math.hypot(side - 2, up)).toBeGreaterThan(LIGHTS_ON.light);
    expect(counted(high(2))).toBe(true);
    expect(counted(high(-2))).toBe(false);
    expect(counted({ x, y: y + LIGHTS_ON.light - 2 })).toBe(true);
    expect(counted({ x, y: y + LIGHTS_ON.light + 2 })).toBe(false);
  });
});
