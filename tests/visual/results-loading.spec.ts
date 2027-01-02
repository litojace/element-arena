// What loads in the background outside a match, by its one line
// (art/ahead-line.ts): here, the skill tiles (skill-tiles.ts). At a match's end it waits
// until the results have come in, whatever was played
// (results/screen/entrance.ts): a download in the middle makes the stars, the
// bars and the winner stutter. Then it goes on, ahead of the next match.
import { expect, test, type Page } from "@playwright/test";
import { ENDS, PHONE, SIZE, playOut } from "../../scripts/results-2-0/ends";

test.use({ viewport: SIZE, isMobile: true, hasTouch: true });

/**
 * The bosses' attacks, which no fight draws. They stay on their way until the
 * match ends and take every place in the line (art/ahead-line.ts), so the rest
 * are still to come then, however fast this machine is. (Held in the page: a
 * request that never ends would hold the page's own load.)
 */
const HELD = "tile-attack-";

/** What was on the screen each time one of them was asked for. */
interface Asked {
  picture: string;
  finished: boolean;
  /** What of the results was still coming in. */
  comingIn: string[];
}
const watchLoading = (page: Page) =>
  page.addInitScript((held) => {
    const w = window as any,
      src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src")!;
    w.__asked = [];
    w.__heldTiles = [];
    /** Asked of the page itself as the tile is, so no clock is compared. */
    const comingIn = () => {
      const words = document.querySelector("#arena-overlay .rx-words");
      if (!words) return ["the results"];
      const runs = words
        .getAnimations({ subtree: true })
        .filter((a) => a.playState !== "finished")
        .map((a) => (a.effect as KeyframeEffect).target?.className ?? "");
      return [
        ...runs,
        ...(document.querySelector(".rx-scene.is-solo") ? ["the winner"] : []),
        ...(words.querySelector(".rx-status.is-busy") ? ["the saving"] : []),
      ];
    };
    Object.defineProperty(HTMLImageElement.prototype, "src", {
      ...src,
      set(url: string) {
        const picture = /\/(tile-[^/?]+)\.webp/.exec(url)?.[1],
          finished = w.__snap?.phase === "finished";
        if (picture)
          w.__asked.push({
            picture,
            finished,
            comingIn: finished ? comingIn() : [],
          });
        const ask = () => src.set!.call(this, url);
        if (picture?.startsWith(held) && !w.__ending) w.__heldTiles.push(ask);
        else ask();
      },
    });
  }, HELD);
/** The tiles held back come (a match that starts at once: they weren't asked
 *  for yet, and won't be held), and the next few may be asked for. */
const letGo = (page: Page) =>
  page.evaluate(() => {
    const w = window as any;
    w.__ending = true;
    w.__heldTiles.forEach((ask: () => void) => ask());
  });

for (const [name, victory] of [
  ["duel-win", undefined],
  ["raid-four", "twin-spark"],
  ["spire-zone", undefined],
  ["story-chest", undefined],
  ["watch-duel", undefined],
] as const)
  test(`${name}: the background loading waits for the results to come in`, async ({
    page,
  }) => {
    await watchLoading(page);
    await playOut(
      page,
      ENDS.find((e) => e.name === name)!,
      {
        ...PHONE,
        victory,
        beforeEnd: letGo,
      },
    );
    const asked = () =>
      page.evaluate(() =>
        ((window as any).__asked as Asked[]).filter((a) => a.finished),
      );
    await expect
      .poll(async () => (await asked()).length, { timeout: 30_000 })
      .toBeGreaterThan(0);
    expect((await asked()).filter((a) => a.comingIn.length)).toEqual([]);
  });
