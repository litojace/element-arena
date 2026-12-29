import type { Page } from "playwright";

/** A page that dies (no memory left) never answers: that is an error, not a
 *  wait. `name` says whose page it was. */
export const orItDies = <T>(
  page: Page,
  name: string,
  answer: Promise<T>,
): Promise<T> =>
  Promise.race([
    answer,
    new Promise<never>((_, fail) =>
      page.once("crash", () => fail(new Error(`${name}: its page crashed`))),
    ),
  ]);
