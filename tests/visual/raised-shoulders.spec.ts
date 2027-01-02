import { expect, test, type Page } from "@playwright/test";
import { FIGHTER_IDS, type CharacterId } from "../../packages/shared/src/index";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import type { ArmScene } from "./harness/raised-arms";

/**
 * A raised arm grows out of the body (owner, 1 Jan: the shoulder joint of a
 * raised arm was wrong), measured on the game's own rig at the moment an arm
 * is highest (harness/raised-arms.ts).
 */
const MOVES = ["wave", "victory"] as const;
const VIEWS = ["down", "up"] as const;
const ALL_ROUND = ["down", "left", "up"] as const;
/** A line this much darker than the fur beside it is ink (0 to 255). */
const INK = 45;
/** What is drawn across their raised arm's root, and is no outline. */
const CROSSED_BY: Partial<Record<CharacterId, string>> = {
  auralynx: "the crystal on its shoulder",
  duskveil: "its scarf and its hood",
  halcyra: "its wing's feathers",
  sunbara: "its towel's hem",
};
/** How much of what lies on the torso a raised arm may hide (rig units²): the
 *  fur's own shading. A cape's edge or a strap is ten and more. */
const HIDES = 8;
/** The costumes' sleeves have folds and seams of their own on the torso. */
const HIDES_DRESSED = 6;
/**
 * Whose arm hides what it would on a body, each looked at: Sunbara's sleeves
 * over a short torso, a bare one's belly patch or sheen, and a whole wing of
 * feathers or cloth that lies over its garment at rest too.
 */
const LIES_OVER =
  /^(sunbara|(glacelle-deep-sea|wombolder-(birthstone|ochre)|halcyra-(alma-mexicana|goldmend|hua-yun|starfletch))$)/;
/** How much of a shoulder the background may show through (rig units²). */
const THROUGH = 0.5;
/** What is see-through beside a raised shoulder, and is no hole in it. */
const GLOWS =
  /^(auralynx-|glacelle-|coilemur-tesla-coil$|tidefin-nova-vanguard$)/;
/** How much of the outline round a shoulder may have no ink (rig units). */
const BARE = 0.5;
/** What has no ink there, and is no open line of its arm. */
const BARE_BY: Partial<Record<CharacterId, string>> = {
  auralynx: "its see-through orbit",
  pangrove: "its neck, when the chin lifts off it",
};
/** A glow or a glass in the gap beside a shoulder, and no hole in it:
 *  Duskveil's own wisp floats between its hood and its staff. */
const SHINES_IN_A_GAP =
  /^(duskveil-|(auralynx-neon-campus|mossloth-treehugger|shadopus-nova-vanguard)$)/;
/** What ends blunt beside their raised shoulder, and is no line of the arm. */
const ENDS_BY: Partial<Record<CharacterId, string>> = {
  auralynx: "the cord of its bracelet",
};
/** The same on costumes, each looked at: Auralynx's orbit and crystals, a
 *  zither's string and a shield that lie on the line, and a cuff's corner. */
const TRIM_ENDS =
  /^(auralynx-|(coilemur-hon-viet|halcyra-paper-crane|pangrove-wa-no-kokoro|pyranda-(astral-court|street-vendor|wa-no-kokoro)|tidefin-(hero-squad|neon-campus))$)/;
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
      return {
        ink: arms.inkAcross(),
        hidden: arms.hidden(),
        through: arms.seeThrough(),
        bare: arms.bareEdge(),
        loose: arms.looseEnds(),
        holes: arms.holes(),
      };
    },
    { scenes, sheet: SHEET },
  );
}
const scenesOf = (
  id: CharacterId,
  skin: ArmScene["skin"],
  moves: readonly ArmScene["move"][] = MOVES,
  views: readonly ArmScene["dir"][] = VIEWS,
) =>
  views.flatMap((dir) =>
    moves.map((move): ArmScene => ({ id, move, dir, skin, at: "highest" })),
  );

for (const id of FIGHTER_IDS)
  test(`${id}: no line across a raised shoulder, nothing of its own cut, no edge without ink`, async ({
    page,
  }) => {
    const scenes = scenesOf(id, null),
      { ink, hidden, bare } = await measure(page, scenes);
    const wrong = scenes.flatMap(({ dir, move }, i) => [
      ...(id in CROSSED_BY
        ? []
        : Object.entries(ink[i])
            .filter(([, dark]) => dark > INK)
            .map(([arm, dark]) => `${move} ${dir}: ink ${dark} across ${arm}`)),
      ...(hidden[i] > HIDES && !LIES_OVER.test(id)
        ? [`${move} ${dir}: hides ${hidden[i]}`]
        : []),
      ...(bare[i] > BARE && !(id in BARE_BY)
        ? [`${move} ${dir}: no ink along ${bare[i]}`]
        : []),
    ]);
    expect(wrong).toEqual([]);
  });

// Duskveil's raised sleeve ended in the air beside its robe, each of its lines
// cut short (owner, 1 Jan: an arm "missing its lines and its color").
for (const id of FIGHTER_IDS)
  test(`${id}: every line of a raised shoulder meets another or runs out`, async ({
    page,
  }) => {
    const scenes = scenesOf(id, null, MOVES, ALL_ROUND),
      { loose } = await measure(page, scenes);
    const wrong = scenes.flatMap(({ dir, move }, i) =>
      id in ENDS_BY
        ? []
        : loose[i].map(
            (at) => `${move} ${dir}: a line stops short at ${at[0]}`,
          ),
    );
    expect(wrong).toEqual([]);
  });

// A wave raises the other arm than a victory ends on: each has its own test.
for (const id of FIGHTER_IDS)
  for (const move of MOVES)
    test(`${id}, ${move}: no costume is cut by a raised arm, or open at its shoulder`, async ({
      page,
    }) => {
      test.setTimeout(300_000);
      const scenes = Object.keys(SKIN_ART)
          .filter((skin) => skin.startsWith(`${id}-`))
          .flatMap((skin) => scenesOf(id, { skin, stage: 3 }, [move])),
        { hidden, through, loose } = await measure(page, scenes);
      // One that is cut belongs in skins/tailored/over-shoulders.ts.
      const wrong = scenes.flatMap(({ dir, skin }, i) => [
        ...(hidden[i] > HIDES_DRESSED && !LIES_OVER.test(skin!.skin!)
          ? [`${skin!.skin} ${dir}: hides ${hidden[i]}`]
          : []),
        ...(through[i] > THROUGH && !GLOWS.test(skin!.skin!)
          ? [`${skin!.skin} ${dir}: see-through ${through[i]}`]
          : []),
        ...(TRIM_ENDS.test(skin!.skin!)
          ? []
          : loose[i].map(
              (at) => `${skin!.skin} ${dir}: a line stops short at ${at[0]}`,
            )),
      ]);
      expect(wrong).toEqual([]);
    });

// Baker Pyranda's shoulder let the background through between its sleeve and
// its collar (skins/tailored/holding.ts). Glacelle's own body is see-through.
for (const id of FIGHTER_IDS.filter((id) => id !== "glacelle"))
  test(`${id}: no costume has a hole at its shoulder at rest`, async ({
    page,
  }) => {
    test.setTimeout(300_000);
    const scenes = Object.keys(SKIN_ART)
        .filter((skin) => skin.startsWith(`${id}-`))
        .map((skin): ArmScene => {
          const look = { skin, stage: 3 as const };
          return { id, move: "idle", dir: "down", skin: look, at: 0 };
        }),
      { holes } = await measure(page, scenes);
    const wrong = scenes.flatMap(({ skin }, i) =>
      holes[i] > THROUGH && !SHINES_IN_A_GAP.test(skin!.skin!)
        ? [`${skin!.skin}: ${holes[i]}`]
        : [],
    );
    expect(wrong).toEqual([]);
  });
