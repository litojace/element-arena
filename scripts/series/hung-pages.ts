/** Pages that hang or die: one that takes too much memory is killed, and what
 *  waits for it is never told. It is asked again on a new page. */
import type { Page } from "playwright";

/** Longer than any one answer takes, in ms. */
const HUNG = 240_000,
  TRIES = 3;
export class Hung extends Error {}

/** What a page tells, or an error that `againIfHung` knows. */
export function inTime<T>(told: Promise<T>, what: string): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Hung(what)), HUNG);
  });
  return Promise.race([told, late]).finally(() => clearTimeout(timer));
}
/** The canvases of the pictures so far, thrown away: by itself a page lets
 *  gigabytes of them pile up. */
export const tidied = async <T>(page: Page, told: Promise<T>): Promise<T> => {
  const it = await told;
  await page.requestGC();
  return it;
};
/** `run` opens a page of its own each time. */
export async function againIfHung<T>(name: string, run: () => Promise<T>) {
  for (let tries = 1; ; tries++)
    try {
      return await run();
    } catch (e) {
      if (!(e instanceof Hung) || tries === TRIES) throw e;
      console.log(`${name} hung at ${e.message}: again`);
    }
}
