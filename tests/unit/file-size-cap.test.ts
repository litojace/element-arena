import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/*
 * A cap on file growth (docs/code-health-plan.md, step G2 and section 6,
 * "A cap on file growth"). The hub files may not grow past their ceiling:
 * each is its size on main at #1173 (ef58afe9, 11 Dec), plus 200 lines so
 * a bug fix is never blocked. A feature that needs room in one of them
 * puts its code in a module and calls it. Each refactor step that moves
 * code out lowers the ceiling by what it took out, in the same PR.
 */
const CAPS: Record<string, number> = {
  "apps/client/src/main.ts": 1_784, // 12,886 less C0 (44), C2a (135), C2b (247), C3b (255), C3c (4,038), C4b (391), C5a (4), C5b (859), C6 (216), C7 (393), C8-0 and C8a (936), C8b (686), C9 (595), C10 (238), D1 (119), D2 (794), D4 (321), D5 (155), D6 (186), D7 (147), D8 (208), D9 (135)
  // ArenaScene, moved out of main.ts whole (C3c): capped like the hubs, at
  // its size then plus 200, until later steps split it along its jobs.
  // Less A1 (726: the event effects to scene-events.ts, main.ts's bound
  // helpers to scene-deps.ts) and A2 (90: the court's blocks to
  // court-blocks.ts). A3 (65: where everyone is drawn, to drawn-places.ts)
  // went to room for the knockout finishes and the story's last chapters.
  "apps/client/src/battle/arena-scene.ts": 3_670,
  "apps/server/src/server.ts": 3_522, // 5,907 less S4 (34), S7a (243), S7b (279), S7c (399), S7d-1 (164), S7d-2 (121), S7d-3 (230), S7d-4a (219), S7d-4b (401), S7d-5 (175), S7d-6 (120); the web client's files (42: client-files.ts) went to room for 2.0
  "packages/shared/src/index.ts": 4_208, // 5,757 less T1 (1,549)
  // The champions' table, moved out of index.ts whole (T1): one data table,
  // capped like the hubs, at its size then plus 200.
  "packages/shared/src/characters.ts": 1_762,
  "apps/server/src/simulation.ts": 5_005,
  "apps/client/src/plaza/plaza-scene.ts": 6_705, // 8,032 less M1 (72) + T3 types P4 (+108), P5 (+65): no code; less H1 (924: the ground painter and the layout names) and H2 (209: the spotlights, the falling leaves, the dragonflies and the small butterflies); H3 (41: the Photo Spot's camera) went to room for #1714; less the ducks, koi, birds and butterflies (295: wildlife/)
};

/**
 * Flat `.ts` files directly in `apps/client/src`: new code goes in a folder
 * (section 6, "Where new code goes"). This count may only fall: lower it
 * when a file moves into a folder or goes.
 */
const FLAT_CLIENT_FILES = 313;

/** A new file stays under this, unless it is art (below). */
const NEW_FILE_LINES = 1_500;

/**
 * Pictures drawn in code (courts, skins, bosses' paint, effects): long by
 * nature, one drawing per file, so the line limit doesn't apply.
 */
const isArt = (file: string) =>
  /\/(courts|world-art|hub-art|skins|pets|art|animation|lobby-dens|frames)\//.test(
    file,
  ) ||
  /(-art|-paint|-parts|-fx|-rig)\.ts$/.test(file) ||
  /\/(boss-|skill-fx-)[^/]*$/.test(file);

/**
 * Code files already over the limit on 11 Dec (besides the capped hubs).
 * This list may only shrink: a file that falls under the limit leaves it.
 */
const ALREADY_LONG = new Set([
  "apps/client/src/accounts.ts",
  "apps/client/src/creature-profile.ts",
  "apps/client/src/lobby-screen.ts",
  "apps/client/src/raid-grumble-pillars.ts",
  "apps/client/src/raid-prismatail-atrium.ts",
  "apps/client/src/screens/fitting-room-view.ts",
  "apps/server/src/accounts.ts",
  "apps/server/src/bot.ts",
  "apps/server/src/plaza.ts",
  "apps/server/src/raid.ts",
  "apps/server/src/spire.ts",
  "packages/shared/src/plaza.ts",
  "packages/shared/src/raid.ts",
  "packages/shared/src/shop.ts",
  "packages/shared/src/spire.ts",
]);

const lines = (file: string) =>
  readFileSync(file, "utf8").replace(/\n$/, "").split("\n").length;

const sources = execSync("git ls-files 'apps/*.ts' 'packages/*.ts'", {
  encoding: "utf8",
})
  .split("\n")
  .filter((f) => f && !f.endsWith(".d.ts"));

describe("file growth", () => {
  it.each(Object.entries(CAPS))("%s stays under %i lines", (file, cap) => {
    expect(lines(file)).toBeLessThanOrEqual(cap);
  });

  it("adds no flat files to apps/client/src", () => {
    const flat = sources.filter((f) =>
      /^apps\/client\/src\/[^/]+\.ts$/.test(f),
    );
    expect(flat.length).toBeLessThanOrEqual(FLAT_CLIENT_FILES);
  });

  it(`keeps new code files under ${NEW_FILE_LINES} lines`, () => {
    const long = sources.filter(
      (f) =>
        !(f in CAPS) &&
        !ALREADY_LONG.has(f) &&
        !isArt(f) &&
        lines(f) > NEW_FILE_LINES,
    );
    expect(long).toEqual([]);
  });

  it("lists only files that are still long", () => {
    const short = [...ALREADY_LONG].filter(
      (f) => !sources.includes(f) || lines(f) <= NEW_FILE_LINES,
    );
    expect(short).toEqual([]);
  });
});
