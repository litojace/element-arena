/** Pages that hang: a browser that does too much at once sometimes never
 *  answers again. What waited for it is asked again on a new page. */

/** Longer than any one answer takes, in ms. */
const HUNG = 240_000,
  TRIES = 3;
class Hung extends Error {}

/** What a page tells, or an error that `againIfHung` knows. */
export function inTime<T>(told: Promise<T>, what: string): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Hung(what)), HUNG);
  });
  return Promise.race([told, late]).finally(() => clearTimeout(timer));
}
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
