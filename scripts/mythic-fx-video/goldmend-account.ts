import type { Page } from "@playwright/test";

/**
 * Gives the visual harness's canned account (tests/visual/harness/fake-api.ts)
 * a champion's Goldmend, worn at Stage III and chosen as its fighter, and an
 * adopted, active pet; `drop` lowers the halo that many rig units (goldmend-fx.ts
 * HaloStyle). For the review scripts that photograph the Lobby and Plaza.
 */
export async function wearGoldmend(page: Page, champ: string, drop: number) {
  await page.addInitScript(
    ({ champ, drop }) => {
      const w = window as any;
      const skin = `${champ}-goldmend`;
      w.__haloFloorGap = drop;
      w.__savedFighter = champ;
      const wrap =
        (f: typeof fetch): typeof fetch =>
        async (input, init) => {
          const res = await f(input, init);
          const url = new URL(
            typeof input === "string"
              ? input
              : input instanceof URL
                ? input.href
                : input.url,
            location.href,
          );
          if (url.pathname !== "/api/economy" && url.pathname !== "/api/pets")
            return res;
          const j = await res.clone().json();
          if (url.pathname === "/api/economy") {
            j.owned = [...(j.owned ?? []), skin];
            j.looks = { ...(j.looks ?? {}), [champ]: { skin, stage: 3 } };
            j.awakening = {
              ...(j.awakening ?? {}),
              [skin]: { wins: 999, peril3: true, stage: 3 },
            };
          } else {
            const pets = Object.values(j).find(
              (v) =>
                v && typeof v === "object" && "sproutling" in (v as object),
            ) as Record<string, { adopted: boolean }> | undefined;
            if (pets) pets.sproutling.adopted = true;
            j.active = "sproutling";
          }
          return Response.json(j);
        };
      let cur: typeof fetch = window.fetch;
      Object.defineProperty(window, "fetch", {
        configurable: true,
        get: () => cur,
        set: (f) => (cur = wrap(f)),
      });
    },
    { champ, drop },
  );
}
