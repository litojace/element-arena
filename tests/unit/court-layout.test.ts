import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ARENAS,
  ARENA_ROTATION,
  LEGACY_ARENAS,
  arenaInfo,
  layoutOf,
  wallsAt,
  type CourtLayout,
} from "@arena/shared";

describe("court layouts", () => {
  it("falls back to Classic for a court this build doesn't know", () => {
    expect(layoutOf({ arena: "neon-rooftop" as never })).toBe(ARENAS.classic);
    expect(layoutOf({})).toBe(ARENAS.classic);
  });
  it("names an arena this build doesn't know as Classic, never throwing", () => {
    expect(arenaInfo("neon-rooftop")).toBe(ARENAS.classic);
    expect(arenaInfo(undefined)).toBe(ARENAS.classic);
    expect(arenaInfo("toString")).toBe(ARENAS.classic);
    expect(arenaInfo("tide-pools")).toBe(ARENAS["tide-pools"]);
  });
  it("prefers the layout the server sent", () => {
    const sent: CourtLayout = {
      obstacles: [{ x: 1, y: 2, w: 3, h: 4 }],
      hazards: [],
    };
    expect(layoutOf({ arena: "classic", court: sent })).toBe(sent);
  });
  it("raises and sinks the shifting wall from a layout", () => {
    const ruins = ARENAS["shifting-ruins"];
    expect(wallsAt(ruins, 0)).toHaveLength(5);
    expect(wallsAt(ruins, 8)).toHaveLength(4);
    expect(wallsAt(ruins, 0)).toBe(wallsAt(ruins, 0.5));
  });
  it("keeps today's four courts as the legacy set, frozen and unshared", () => {
    for (const id of ARENA_ROTATION) {
      const legacy = LEGACY_ARENAS[id as keyof typeof LEGACY_ARENAS];
      const { obstacles, shifting, hazards } = ARENAS[id];
      expect(legacy).toEqual({ obstacles, shifting, hazards });
      expect(legacy.obstacles).not.toBe(ARENAS[id].obstacles);
    }
    expect(Object.isFrozen(LEGACY_ARENAS.classic.obstacles)).toBe(true);
    expect(Object.isFrozen(LEGACY_ARENAS.classic.obstacles[0])).toBe(true);
  });
  it("writes the legacy courts out as data, never copied from today's courts", () => {
    // Copied from ARENAS, they would follow a redesign of the courts, and old
    // builds would meet walls they can't see (review, 4 Dec).
    const src = readFileSync(
      new URL("../../packages/shared/src/legacy-courts.ts", import.meta.url),
      "utf8",
    );
    const code = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
    expect(code).not.toMatch(
      /(?<![\w"])(ARENAS|OBSTACLES|PILLARS|CENTRE|vent)(?![\w"])/,
    );
    expect(src).not.toMatch(/^import (?!type )/m);
  });
});
