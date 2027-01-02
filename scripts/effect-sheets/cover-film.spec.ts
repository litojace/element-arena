/**
 * Moves cast round a block, filmed frame by frame on a phone's whole screen
 * (README.md, "Cover"): MOVES=<court:champion:move:way:seconds,…>, and
 * "clash" among them: four fighters round the kitchen's bowl, Chestnut Storm
 * and Electromagnet at once, then Chestnut Mortar. Writes
 * OUT/<court>-<champion>-<move>-<way>/0000.png on (OUT/clash/…).
 */
import { test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { ULT_SLOT, type ArenaId, type CharacterId } from "@arena/shared";
import { castRound } from "./cover-cast";
import { blockOf, type Way } from "./cover-spots";
import { aimAtSpot, cast, FPS, openMatch, seat, step } from "./stage";

const OUT = resolve(process.env.OUT ?? "cover-film");
/** How long a move is filmed when its entry doesn't say (s). */
const SECONDS = 2;

/** Films `seconds` into a folder; `at` acts before the frames it names. */
async function film(
  page: Page,
  name: string,
  seconds: number,
  at: Record<number, () => Promise<unknown>> = {},
) {
  const folder = join(OUT, name);
  mkdirSync(folder, { recursive: true });
  for (let f = 0; f < seconds * FPS; f++) {
    await at[f]?.();
    await step(page);
    await page.screenshot({
      path: join(folder, `${String(f).padStart(4, "0")}.png`),
    });
  }
}

const entries = (process.env.MOVES ?? "").split(",").filter(Boolean);
for (const entry of entries.filter((e) => e !== "clash")) {
  const [court, who, move, way, seconds] = entry.split(":");
  test(`film: ${entry}`, async ({ browser }) => {
    const page = await openMatch(browser);
    await castRound(page, {
      court: court as ArenaId,
      who: who as CharacterId,
      slot: move === "basic" ? move : Number(move),
      way: way as Way,
    });
    await film(
      page,
      [court, who, move, way].join("-"),
      Number(seconds) || SECONDS,
    );
    await page.context().close();
  });
}

if (entries.includes("clash"))
  test("film: clash", async ({ browser }) => {
    const page = await openMatch(browser),
      court = "ember-forge",
      bowl = blockOf(court),
      middle = { x: bowl.x + bowl.w / 2, y: bowl.y + bowl.h / 2 };
    await seat(
      page,
      [
        { id: "me", champion: "pyranda", dx: 0, dy: 0 },
        {
          ...{ id: "Coilemur", champion: "coilemur", team: 1 },
          ...{ dx: 210, dy: -10, casts: true },
        },
        { id: "Lumoth", champion: "lumoth", dx: 110, dy: -150, team: 1 },
        { id: "Tidefin", champion: "tidefin", dx: 130, dy: 135, team: 1 },
      ],
      { court, at: [bowl.x - 50, middle.y] },
    );
    await aimAtSpot(page, middle);
    await cast(page, ULT_SLOT);
    await film(page, "clash", 5, { [3.2 * FPS]: () => cast(page, 0) });
    await page.context().close();
  });
