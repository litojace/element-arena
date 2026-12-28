import type { Page } from "@playwright/test";

const ME = "11111111-1111-4111-8111-111111111111";

/** Your party as the server sends it: you, its leader, and `friends`. */
export const partyOf = (page: Page, friends: unknown[]) =>
  page.evaluate(
    ([me, friends]) =>
      (window as any).__sock.fire("party", {
        code: "PARTYE",
        leader: me,
        members: [
          { id: me, name: "tester", character: "voltkit" },
          ...(friends as unknown[]),
        ],
      }),
    [ME, friends] as const,
  );
