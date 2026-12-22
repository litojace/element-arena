import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ARENA_HOOK_LIFETIME,
  ARENA_LIFETIME,
  ARENA_PRIVATE_LIFETIME,
  FIGHTER_LIFETIME,
  SIDE_TABLE_LIFETIME,
} from "../../apps/server/src/room-lifetimes";
import { Arena } from "../../apps/server/src/simulation";

/*
 * Every piece of a room's state says when it is reset
 * (apps/server/src/room-lifetimes.ts, code-health plan step S1). The
 * compiler checks Fighter's and Arena's public fields; this checks what it
 * can't see: Arena's private fields, and that server.ts keeps no per-room
 * table outside the room record (room-record.ts).
 */
const read = (file: string) =>
  readFileSync(new URL(`../../${file}`, import.meta.url), "utf8");

/** The body of `export class Arena { … }`, up to its closing brace. */
function arenaClass() {
  const src = read("apps/server/src/simulation.ts");
  const start = src.indexOf("export class Arena ");
  const end = src.indexOf("\n}\n", start);
  expect(start).toBeGreaterThan(-1);
  return src.slice(start, end);
}

describe("room lifetimes", () => {
  it("names every private field of Arena", () => {
    const fields = [
      ...arenaClass().matchAll(
        /^ {2}(?:private|protected) (?:readonly )?(\w+)[?!]?\s*[:=]/gm,
      ),
    ].map((m) => m[1]);
    expect(fields.length).toBeGreaterThan(20);
    expect(Object.keys(ARENA_PRIVATE_LIFETIME).sort()).toEqual(
      [...new Set(fields)].sort(),
    );
  });

  it("keeps every per-room table in the room record", () => {
    // A new table keyed by the room goes in RoomRecord (room-record.ts),
    // so it gets a lifetime, rather than beside it in server.ts.
    const server = read("apps/server/src/server.ts");
    expect(
      [
        ...server.matchAll(
          /\bnew Weak(?:Map|Set)<\s*(?:Arena|RaidArena|SpireRoom)\b/g,
        ),
      ].length,
    ).toBe(0);
    // Each view is named after its field, as the table was.
    const views = [
      ...server.matchAll(
        /\bconst (\w+) = records\.(?:map|set)(?:<[^>]*>)?\(\s*"(\w+)"\s*\)/g,
      ),
    ];
    expect(views.filter((m) => m[1] !== m[2]).map((m) => m[1])).toEqual([]);
    expect(views.map((m) => m[2]).sort()).toEqual(
      Object.keys(SIDE_TABLE_LIFETIME).sort(),
    );
  });

  it("names every field a new room and a new seat have", () => {
    // Belt and braces for the compiler: what a room really holds.
    const arena = new Arena("LIFE");
    const fighter = arena.add("p1", "Pat");
    const known = new Set([
      ...Object.keys(ARENA_LIFETIME),
      ...Object.keys(ARENA_HOOK_LIFETIME),
      ...Object.keys(ARENA_PRIVATE_LIFETIME),
    ]);
    expect(Object.keys(arena).filter((k) => !known.has(k))).toEqual([]);
    expect(
      Object.keys(fighter).filter((k) => !(k in FIGHTER_LIFETIME)),
    ).toEqual([]);
  });

  it("keeps public and private names apart", () => {
    const both = Object.keys(ARENA_PRIVATE_LIFETIME).filter(
      (k) => k in ARENA_LIFETIME,
    );
    expect(both).toEqual([]);
  });
});
