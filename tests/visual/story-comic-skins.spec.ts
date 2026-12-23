import { expect, test } from "@playwright/test";
import { FIGHTER_IDS } from "../../packages/shared/src/index";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { ROOM } from "../../apps/client/src/story/comic/still-sheet";
import type { FigureAsk } from "./harness/comic-figures";

/**
 * "You" in a comic, in every skin in the game, standing and sitting: the
 * body is as big, and stands where, the champion's own look does (22 Dec: a
 * Goldmend's motes held it up in the air, a tall hat made it smaller and a
 * flame left at home bigger). What it wears may reach over it, or hang a
 * little under its feet, and is never cut by the picture it is painted in.
 * No ring lies under it: tests/unit/skin-ground-off.test.ts.
 */
const POSES = ["idle", "sit"] as const;
/**
 * Rig units a costume may reach under the champion's own feet (a champion
 * is about 80 tall). Standing: Sunbara's áo dài, 5.5. Sitting: long cloth is
 * tucked away (animation/seat-cloth.ts), which leaves a cape's fringe.
 */
const HEM = { idle: 6, sit: 2.5 } as const;
/** Sitting, what isn't cloth: held in a paw that rests by the ground, the
 *  champion's own toes (too thin to count in its plain look), or one of the
 *  crystals that circle Auralynx, going by its foot. */
const NOT_CLOTH: Record<string, string> = {
  "sunbara-hero-squad": "flames round its paws",
  "pangrove-sky-pirates": "a cutlass",
  "halcyra-sky-pirates": "its toes",
  "auralynx-nova-vanguard": "a crystal going round it",
  "auralynx-goldmend": "a crystal going round it",
};
/** The edges of the cell a pose is painted in, rig units from its anchor. */
const TOP = -ROOM.top,
  SIDE = ROOM.left;
/** Looks painted at once: a comic's worth. */
const BATCH = 6;

for (const who of FIGHTER_IDS)
  test(`${who} stands and sits in every skin as in its own look`, async ({
    page,
  }) => {
    await page.route("**/comic-figures-page", (r) =>
      r.fulfill({ contentType: "text/html", body: "<body></body>" }),
    );
    await page.goto("/comic-figures-page");
    const asks = [
      null,
      ...CHAMPION_SKINS.filter((s) => s.champion === who).map((s) => ({
        skin: s.id,
        // (A Mythical at its last stage wears the most.)
        stage: s.rarity === "mythical" ? 3 : 1,
      })),
    ].flatMap((skin) => POSES.map((pose): FigureAsk => ({ who, skin, pose })));
    const seen = [];
    for (let i = 0; i < asks.length; i += BATCH * POSES.length)
      seen.push(
        ...(await page.evaluate(
          async (asks) => {
            const path = "/comic-figures.ts";
            const { comicFigures } = (await import(
              /* @vite-ignore */ path
            )) as typeof import("./harness/comic-figures");
            return comicFigures(asks);
          },
          asks.slice(i, i + BATCH * POSES.length),
        )),
      );
    const wrong: string[] = [];
    asks.forEach(({ skin, pose }, i) => {
      const { figure, solid } = seen[i];
      const own = seen[POSES.indexOf(pose)];
      const say = (what: string) =>
        wrong.push(`${skin?.skin ?? who}, ${pose}: ${what}`);
      const size = (b: typeof figure) => (b.bottom - b.top).toFixed(1);
      if (Math.abs(+size(figure) - +size(own.figure)) > 0.5)
        say(`body ${size(figure)} tall, its own look ${size(own.figure)}`);
      if (Math.abs(figure.bottom - own.figure.bottom) > 0.5)
        say(`feet ${(figure.bottom - own.figure.bottom).toFixed(1)} off`);
      const hem = solid.bottom - figure.bottom;
      const most = NOT_CLOTH[skin?.skin ?? ""] ? HEM.idle : HEM[pose];
      if (hem > most) say(`hangs ${hem.toFixed(1)} under its feet`);
      if (hem < -most) say(`feet ${(-hem).toFixed(1)} off the ground`);
      if (solid.top < TOP + 1 || Math.max(-solid.left, solid.right) > SIDE - 1)
        say(`cut by its picture (${JSON.stringify(solid)})`);
    });
    expect(wrong).toEqual([]);
  });
