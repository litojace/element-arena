import type { Page } from "@playwright/test";
import { BOSS_FRAMES } from "./stage";

/** Which boss gives each frame. */
export const BOSS_OF = {
  conqueror: "grumblecrag",
  reef: "tidewyrm",
  crescent: "gloomshade",
  moonglass: "somnara",
  "stained-glass": "prismatail",
  "brazier-frame": "emberwing",
  "conductor-frame": "storm-twins",
} as const;

/**
 * A signed-in player who owns every boss frame, with 50 clears of each boss,
 * and friends who wear them at 0 to 5 stars: the harness's fake server,
 * answering as the real one would.
 */
export async function ownEveryBossFrame(page: Page, worn: string) {
  const ids = BOSS_FRAMES.map(([id]) => id);
  const progress = {
    v: 1,
    clears: 350,
    totalClears: 350,
    highestPeril: 3,
    bestSeconds: null,
    titles: [],
    stats: {},
    unlocked: [],
    cosmetics: ids,
    earned: ids,
    bosses: Object.fromEntries(
      ids.map((id) => [BOSS_OF[id], { clears: 50 }] as const),
    ),
    loadout: { frame: worn },
  };
  const boss = BOSS_OF[worn as keyof typeof BOSS_OF];
  const friends = [0, 1, 2, 3, 4, 5].map((stars) => ({
    id: `friend-${stars}`,
    name: `Buddy ${stars}`,
    online: true,
    activity: "town",
    fighter: "tidefin",
    frame: worn,
    look: { frame: worn },
    raidClears: { [boss]: stars * 10 },
  }));
  await page.route(/\/fake-api\.ts(?:\?|$)/, async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body: `${await response.text()}
const framesFetch=window.fetch.bind(window);
window.fetch=async(input,init)=>{
 const path=new URL(String(input),location.href).pathname;
 if(path==='/api/raids')return Response.json(${JSON.stringify(progress)});
 if(path==='/api/friends')return Response.json(${JSON.stringify({ code: "ABCDEF12", friends, incoming: [], outgoing: [] })});
 return framesFetch(input,init);
};`,
    });
  });
  await page.route(/\/apps\/client\/src\/main\.ts(?:\?|$)/, async (route) => {
    const response = await route.fetch();
    const ready = 'window.dispatchEvent(new Event("arena:ready"));';
    await route.fulfill({
      response,
      body: (await response.text()).replace(
        ready,
        `window.__account=accountsUI;${ready}`,
      ),
    });
  });
}
