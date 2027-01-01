/**
 * A blank page on the visual harness's server, where a film runs the game's
 * own client code. Unlike champion-redesign's withRigPage it asks for no other
 * cast, so the champions are the ones the game draws today (2.0).
 */
import { spawn } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Page } from "playwright";
import { Hung } from "./hung-pages";
import { withPage } from "../champion-redesign/browser";

export const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const PORT = process.env.SERIES_PORT ?? "4191";
const ORIGIN = `http://localhost:${PORT}`;
const START_TIMEOUT_MS = 60_000;

const answers = () =>
  fetch(`${ORIGIN}/entry.ts`).then(
    (r) => r.ok,
    () => false,
  );

/** Runs `work` with the server up: the one already running, or its own. */
export async function withServer<T>(work: () => Promise<T>): Promise<T> {
  if (await answers()) return work();
  const server = spawn(
    "npx",
    ["vite", "--config", "scripts/series/vite.config.ts"],
    { cwd: ROOT, env: { ...process.env, VISUAL_PORT: PORT }, detached: true },
  );
  try {
    const gaveUp = Date.now() + START_TIMEOUT_MS;
    while (!(await answers())) {
      if (Date.now() > gaveUp)
        throw new Error(`No harness on ${ORIGIN} after ${START_TIMEOUT_MS} ms`);
      await new Promise((r) => setTimeout(r, 300));
    }
    return await work();
  } finally {
    // The whole group: npx starts Vite as a child of its own. (It is gone
    // already when another script took the port first, and served us both.)
    if (server.exitCode === null) process.kill(-server.pid!);
  }
}

/**
 * The dens' painter works at 1 px a unit, what a phone's Lobby needs
 * (paint-kit.ts paintScale). A film goes four times closer, so its page is
 * served the same module with a finer brush. The game's file is untouched.
 */
const FILM_PAINT_SCALE = 3;
const denserPaint = (page: Page) =>
  page.route(/lobby-dens\/paint-kit\.ts/, async (route) => {
    const response = await route.fetch();
    const code = await response.text();
    const denser = code.replace(
      "paintScale = () => 1",
      `paintScale = () => ${FILM_PAINT_SCALE}`,
    );
    if (denser === code)
      throw new Error("paint-kit.ts: paintScale is not where it was");
    await route.fulfill({ response, body: denser });
  });

/** A blank page on that server; an error in it fails the work at once. */
export const withFilmPage = <T>(work: (page: Page) => Promise<T>) =>
  withPage({ width: 1080, height: 1920 }, async (page) => {
    let fail!: (e: Error) => void;
    const broken = new Promise<never>((_, reject) => (fail = reject));
    page.on("pageerror", (e) => fail(new Error(`In the page: ${e.message}`)));
    page.on("crash", () => fail(new Hung("its page died")));
    page.on("console", (m) => {
      if (m.type() === "error") console.log(`[page] ${m.text()}`);
    });
    await denserPaint(page);
    await page.route(`${ORIGIN}/blank`, (route) =>
      route.fulfill({ contentType: "text/html", body: "<body></body>" }),
    );
    await page.goto(`${ORIGIN}/blank`);
    await page.evaluate(
      async (module) =>
        (
          (await import(
            /* @vite-ignore */ module
          )) as typeof import("./engine/own-letters")
        ).onlyOwnLetters(),
      moduleUrl("scripts/series/engine/own-letters.ts"),
    );
    return Promise.race([work(page), broken]);
  });

/** The address of one of the repository's modules, for a page to import. */
export const moduleUrl = (path: string) => `/@fs${ROOT}/${path}`;
