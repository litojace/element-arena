import type { Page } from "@playwright/test";

// A party as the server says it, for the specs of the Plaza.
/** The test account's id (harness/accounts). */
const ME = "11111111-1111-4111-8111-111111111111";
const member = (
  n: number,
  name: string,
  character: string,
  avatar: string,
  here = true,
) => ({
  id: n ? `22222222-2222-4222-8222-22222222222${n}` : ME,
  name,
  character,
  skin: null,
  look: {},
  avatar: `ea-avatar-${avatar}`,
  ...(here ? { plaza: true } : {}),
});
/** Your party of three: Miko beside you, Bo still in the Lobby. */
export const PARTY_OF_THREE = {
  code: "ABC234",
  leader: ME,
  members: [
    member(0, "tester", "voltkit", "053"),
    member(1, "Miko", "auralynx", "056"),
    member(2, "Bo", "tidefin", "055", false),
  ],
  room: null,
  invites: [],
};
export const sayParty = (page: Page, state: unknown) =>
  page.evaluate((s) => (window as any).__sock.fire("party", s), state);
