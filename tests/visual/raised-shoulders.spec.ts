import { expect, test, type Page } from "@playwright/test";
import { FIGHTER_IDS, type CharacterId } from "../../packages/shared/src/index";
import type { ArmScene } from "./harness/raised-arms";

/**
 * A raised arm grows out of the body (owner, 1 Jan: the shoulder joint of a
 * raised arm was wrong), measured on the game's own rig at the moment an arm
 * is highest (harness/raised-arms.ts).
 */
const MOVES = ["wave", "victory"] as const;
const VIEWS = ["down", "up"] as const;
/** A line this much darker than the fur beside it is ink (0 to 255). */
const INK = 45;
/** What is drawn across their raised arm's root, and is no outline. */
const CROSSED_BY: Partial<Record<CharacterId, string>> = {
  auralynx: "the crystal on its shoulder",
  halcyra: "its wing's feathers",
  sunbara: "its towel's hem",
};
/** How much of what lies on the torso a raised arm may hide (rig units²): the
 *  fur's own shading. A cape's edge or a strap is ten and more. */
const HIDES = 8;
const SHEET = {
  cell: { width: 340, height: 330 },
  columns: 1,
  scale: 4,
  background: "#a9bacb",
  middle: -2,
  seconds: 2.4,
};

async function measure(page: Page, scenes: ArmScene[]) {
  await page.route("**/raised-shoulders-page", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/raised-shoulders-page");
  return page.evaluate(
    async ({ scenes, sheet }) => {
      Object.assign(window, { __redesign: "polished" });
      await import("/redesign.ts" as string);
      const { raisedArms } = (await import(
        "/raised-arms.ts" as string
      )) as typeof import("./harness/raised-arms");
      const arms = raisedArms(scenes, sheet);
      await arms.loaded;
      arms.draw();
      return { ink: arms.inkAcross(), hidden: arms.hidden() };
    },
    { scenes, sheet: SHEET },
  );
}
const scenesOf = (id: CharacterId, skin: ArmScene["skin"]) =>
  VIEWS.flatMap((dir) =>
    MOVES.map((move): ArmScene => ({ id, move, dir, skin, at: "highest" })),
  );

for (const id of FIGHTER_IDS)
  test(`${id}: no line across a raised shoulder, nothing of its own cut`, async ({
    page,
  }) => {
    const scenes = scenesOf(id, null),
      { ink, hidden } = await measure(page, scenes);
    const wrong = scenes.flatMap(({ dir, move }, i) => [
      ...(id in CROSSED_BY
        ? []
        : Object.entries(ink[i])
            .filter(([, dark]) => dark > INK)
            .map(([arm, dark]) => `${move} ${dir}: ink ${dark} across ${arm}`)),
      ...(hidden[i] > HIDES ? [`${move} ${dir}: hides ${hidden[i]}`] : []),
    ]);
    expect(wrong).toEqual([]);
  });
