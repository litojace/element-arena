/** A party in its leader's den: the README's picture and a proposed App Store shot. */
import { expect } from "@playwright/test";
import { openLobby } from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";
import { phone, type Scene } from "./scenes";

/**
 * A party of four in the leader's den (the Space Deck), the leader in the
 * middle; three take a pet along, each beside them (docs/pets.md).
 */
export const party: Scene = {
  name: "party",
  caption: "",
  async capture(page) {
    await page.addInitScript(() => {
      (window as any).__dens = { den: "space", owned: ["space"] };
    });
    await shopServer(page, {
      pets: {
        pets: {
          sproutling: { adopted: true, trialUsed: true, powerUntil: null },
        },
        skins: ["pet-sproutling-grove"],
        active: "sproutling",
        wearing: { sproutling: "pet-sproutling-grove" },
      },
    });
    await openLobby(page);
    await phone(page);
    const me = "11111111-1111-4111-8111-111111111111";
    await page.evaluate((me) => {
      (window as any).__sock.fire("party", {
        code: "PARTY4",
        leader: me,
        members: [
          { id: me, name: "Blaze", character: "pyranda" },
          {
            id: "22222222-2222-4222-8222-222222222222",
            name: "Mika",
            avatar: "ea-avatar-055",
            character: "tidefin",
            pet: { species: "shellkin", skin: "pet-shellkin-classic" },
          },
          {
            id: "33333333-3333-4333-8333-333333333333",
            name: "Juno",
            avatar: "ea-avatar-066",
            character: "astrabun",
            pet: { species: "quillpup", skin: "pet-quillpup-cometking" },
          },
          {
            id: "66666666-6666-4666-8666-666666666666",
            name: "Bo",
            avatar: "ea-avatar-063",
            character: "glacelle",
          },
        ],
        room: null,
        invites: [],
      });
    }, me);
    await expect(page.locator("#lobby-party-bar")).toContainText("4/4");
    await page.waitForTimeout(2500);
  },
};
