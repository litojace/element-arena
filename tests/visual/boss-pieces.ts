import { expect, type Page } from "@playwright/test";

/**
 * How many pieces a boss is drawn in. 2.0 cuts a large piece into cells, one
 * image each ("head_0", "head_0~1", …), so that a phone fills fewer empty
 * pixels: the images grow in number, what they cover shrinks
 * (docs/bosses-2-0-notes.md, "Cost").
 */
export const piecesOf = (frames: string[]) =>
  frames.filter((name) => !/~\d+$/.test(name)).length;

/**
 * Wait until a boss is drawn from its own atlas. One that a test puts into a
 * running fight shows its shape until its picture lands
 * (apps/client/src/boss-redesign/stand-in/). `game` is the name given to
 * `exposeBattleGame`.
 */
export const bossDrawn = (page: Page, game: string, atlas: string) =>
  expect
    .poll(
      () =>
        page.evaluate(
          ([game, atlas]) =>
            (window as any)[game].scene
              .getScenes(true)
              .some(
                (scene: any) =>
                  scene.textures.exists(atlas) &&
                  !scene.children.list.some((root: any) =>
                    root.list?.some((o: any) => o.name === "boss-stand-in"),
                  ),
              ),
          [game, atlas],
        ),
      { message: `the boss is drawn from ${atlas}` },
    )
    .toBe(true);
