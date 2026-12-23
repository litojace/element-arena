/** Who the pictures show: a player wearing one of everything, and a friend
 * who does too; and each graphics level a player can be at. */
import type { Browser, Page } from "@playwright/test";
import { taking, shopServer as served } from "./shop-server";
/** On a built client the look is read from the page (zz-built.config.ts). */
async function shopServer(page: Page, o: any) {
  await page.addInitScript((ask) => ((window as any).__shopAsk = ask), o);
  await served(page, o);
}

export const ME = "11111111-1111-4111-8111-111111111111";
const env = (name: string, fallback: string) => process.env[name] ?? fallback;

export const CHAMPION = env("CHAMPION", "voltkit");
export const SKIN = env("SKIN", `${CHAMPION}-goldmend`);
export const LOOK = {
  aura: env("AURA", "borealis-aura"),
  entrance: env("ENTRANCE", "borealis-entrance"),
  victory: env("VICTORY", "meteor-victory"),
};
export const PET = env("PET", "pet-quillpup-cometking");
export const FRIEND = {
  id: "33333333-3333-4333-8333-333333333333",
  name: "Pal",
  character: "tidefin",
  look: { aura: "solar-aura", entrance: "rainbow-entrance" },
  skin: { skin: "tidefin-moontide", stage: 3 },
};

/** Auto at its remembered Medium is how a player gets Medium: Settings
 * offers no such button, and the menus draw it as High. */
export type Level = "high" | "medium" | "low" | "reduced";
export const LEVELS: Level[] = ["high", "medium", "low", "reduced"];
export const SIZES = [
  { width: 667, height: 375 },
  { width: 844, height: 390 },
];

export const wanted = <T extends string>(name: string, all: T[]) => {
  const only = (process.env[name] ?? "").split(",").filter(Boolean);
  return all.filter((x) => !only.length || only.includes(x));
};

export async function openPlayer(
  browser: Browser,
  level: Level,
  size: { width: number; height: number },
  dressed = true,
): Promise<Page> {
  const context = await browser.newContext({
    viewport: size,
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    reducedMotion: level === "reduced" ? "reduce" : "no-preference",
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
  await page.addInitScript(
    ([level, champion]) => {
      const w = window as any;
      w.__savedFighter = champion;
      if (level === "medium") {
        // Auto, as a phone that settled on Medium keeps it.
        w.__graphicsAuto = true;
        localStorage.setItem("ea-battle-learned", "2");
        localStorage.setItem("ea-battle-quality", "medium");
        localStorage.setItem(
          "ea-battle-ceiling",
          JSON.stringify({ level: "medium", at: Date.now() }),
        );
      } else
        localStorage.setItem("ea-graphics", level === "low" ? "low" : "high");
    },
    [level, CHAMPION] as const,
  );
  if (!dressed) {
    await shopServer(page, { cleared: [CHAMPION] } as any);
    return page;
  }
  await shopServer(page, {
    ...taking(PET),
    looks: { [CHAMPION]: { skin: SKIN, stage: 3 } },
    owned: [SKIN, ...Object.values(LOOK)],
    loadout: LOOK,
  });
  return page;
}
