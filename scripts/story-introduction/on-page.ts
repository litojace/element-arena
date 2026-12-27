/** Shared by the demo's specs: the page side, sizes, a party. */
import type { Page } from "@playwright/test";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const HERE = `/@fs${ROOT}/scripts/story-introduction`;

/** Run one of a page-side file's functions in the page. */
export const runIn = (
  page: Page,
  file: string,
  name: string,
  ...args: unknown[]
) =>
  page.evaluate(
    async ({ from, name, args }) =>
      (await import(/* @vite-ignore */ from))[name](...args),
    { from: `${HERE}/${file}`, name, args },
  );

/** Run one of page-side.ts's functions in the page. */
export const run = (page: Page, name: string, ...args: unknown[]) =>
  runIn(page, "page-side.ts", name, ...args);

export const SIZES = [
  [667, 375],
  [852, 393],
  [1024, 768],
  [1440, 900],
] as const;
const ME = "11111111-1111-4111-8111-111111111111";
const FRIENDS = [
  ["33333333-3333-4333-8333-333333333333", "Pal", "tidefin"],
  ["66666666-6666-4666-8666-666666666666", "Bo", "lumoth"],
  ["77777777-7777-4777-8777-777777777777", "Rae", "cindrake"],
].map(([id, name, character]) => ({ id, name, character }));

/** You and `n - 1` friends in the Lobby. */
export async function party(page: Page, n: number) {
  await page.evaluate(
    ([members, leader]) =>
      (window as any).__sock.fire("party", { code: "PARTY9", leader, members }),
    [
      [
        { id: ME, name: "tester", character: "voltkit" },
        ...FRIENDS.slice(0, n - 1),
      ],
      ME,
    ] as const,
  );
  // The "joined" notice goes.
  await page.waitForTimeout(4500);
}
