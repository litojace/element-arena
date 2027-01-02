import { expect, test } from "@playwright/test";
import { openLobby, skipTour } from "./helpers";
import { TITLE_TIER_ROWS } from "../../packages/shared/src/title-tier";

// Titles are worded to stand on one line with four in the Lobby on the
// smallest phone (owner, 2 Jan 2027: "có rút gọn title ... ko?"). The ones
// that take two are listed: in English the names players already own. A new
// title is worded to fit, never added here.
const TWO_LINES: Record<string, string[]> = {
  en: [
    "Living Cragstone",
    "Mountain Conqueror",
    "Gilded Cragbreaker",
    "Mountain Guardian",
    "Pearlscale Diver",
    "Moonlit Wanderer",
    "Starlit Dreamer",
    "Earthshaker of the Spire",
    "Tidecaller of the Spire",
    "Lanternbane of the Spire",
    "Dreambreaker of the Spire",
    "Sunbreaker of the Spire",
    "Flamebreaker of the Spire",
    "Stormbreaker of the Spire",
    "Mythic Champion",
    "Legend of the Pond",
    "International Master",
    "International Grandmaster",
    "Legendary Grandmaster",
    "Elemental Farmer",
    "Elemental Botanist",
  ],
  vi: ["International Grandmaster"],
  es: [
    "Gilded Cragbreaker",
    "Lone Lantern",
    "Lone Dreamer",
    "Dreambreaker of the Spire",
    "Sunbreaker of the Spire",
    "Flamebreaker of the Spire",
    "Stormbreaker of the Spire",
    "Wombolder Master",
  ],
  "zh-Hans": [],
  ja: [],
  ko: [],
};
const FOUR = ["Founder", "Legend", "Master", "Newbie"];

for (const lang of Object.keys(TWO_LINES))
  test(`titles stand on one line with four in the Lobby, ${lang}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 667, height: 375 });
    await skipTour(page);
    await page.addInitScript((l) => localStorage.setItem("ea-locale", l), lang);
    await openLobby(page);
    await page.evaluate((titles) => {
      const members = titles.map((title, i) => ({
        id: `${i + 1}${"1111111-1111-4111-8111-111111111111"}`,
        name: `Player${i}`,
        character: "voltkit",
        title,
      }));
      (window as any).__sock.fire("party", {
        code: "PARTY9",
        leader: members[0].id,
        members,
      });
    }, FOUR);
    await expect(page.locator(".lobby-party .title-tag")).toHaveCount(4);
    const two = await page.evaluate(
      async ([root, names]) => {
        const at = (file: string) => `/@fs${root}/apps/client/src/${file}`,
          { titleTag } = await import(/* @vite-ignore */ at("title-tag.ts")),
          { fitRowTitles } = await import(
            /* @vite-ignore */ at("lobby/title-fit.ts")
          );
        const layer = document.querySelector<HTMLElement>(".lobby-layer")!,
          place = layer.querySelector(".lobby-party .title-tag")!,
          // Every title in turn, in the one place.
          others = [...layer.querySelectorAll(".lobby-party .title-tag")],
          home = place.parentElement!;
        others.forEach((other) => other.remove());
        const out: string[] = [];
        for (const name of names) {
          home.insertAdjacentHTML(
            "beforeend",
            titleTag(name, null, { wrap: true }),
          );
          const tag = home.querySelector(".title-tag")!;
          await document.fonts.ready;
          fitRowTitles(layer);
          if (
            tag.textContent!.includes("\n") &&
            !tag.classList.contains("is-one-line")
          )
            out.push(name);
          tag.remove();
        }
        return out;
      },
      [process.cwd(), TITLE_TIER_ROWS.map((row) => row.name)] as const,
    );
    expect(two).toEqual(TWO_LINES[lang]);
  });
