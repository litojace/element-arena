/** The real screens behind the proposed shots (proposals.ts). */
import { expect } from "@playwright/test";
import {
  openHub,
  openLobby,
  openRaidHall,
  settle,
} from "../../tests/visual/helpers";
import { phone, type Scene } from "./scenes";

/** The Spire's weekly challenge, a week of Zoomies to come and three floors done. */
export const weekly: Scene = {
  name: "weekly",
  caption: "",
  async capture(page) {
    await page.clock.install({ time: new Date("2027-01-06T18:00:00Z") });
    await page.addInitScript(() => {
      (window as any).__spire = {
        season: 0,
        highestFloor: 34,
        checkpoint: 1,
        attempts: 2,
        claimed: [],
        clears: { grumblecrag: 2 },
        weekly: {
          week: "2027-01-04",
          places: [1, 2, 3],
          hard: false,
          weeks: 3,
          hardWeeks: 1,
        },
      };
    });
    await openHub(page);
    await phone(page);
    await openRaidHall(page);
    await page.locator(".rh-room [data-raid-spire]").click();
    await page.locator('[data-ui-spire-tab="weekly"]').click();
    await expect(page.locator(".wk-rule")).toBeVisible();
    await settle(page);
  },
};
