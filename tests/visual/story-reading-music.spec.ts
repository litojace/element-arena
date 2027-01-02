// The music a story comic is read to (music/reading-song.ts, comic/
// reading-music.ts), in the running game: when it is downloaded, when it
// plays and when it is silent, in the awkward cases. Its piece is a steady
// tone here and the page's sounds are off, so what the game sends to the
// speaker is the music's own level, moment by moment.
import { expect, test, type Browser, type Page } from "@playwright/test";
import type {
  Comic,
  ComicPanel,
} from "../../apps/client/src/story/comic/comic-types";
import { allPagesIn, openComic, stepOnce, type Size } from "./comic-reading";

const PHONE: Size = { width: 667, height: 375, phone: true };
/** A backdrop that only the later pages of "Plan A" show. */
const LAST_PLACE = /\/hollow-far[^/]*\.webp$/;
const MUSIC = /\/story\/music\/reading-[a-z0-9]+\.m4a$/;
/** The rate it is decoded at (reading-music.ts): nothing else loops at it. */
const RATE = 16000;
/** Under this nobody hears it; the tone at full is near -31 dB. */
const SILENT = -75,
  FULL = -36;

/** One panel a page; which of them have no music. */
const comicOf = (...silent: boolean[]): Comic => ({
  id: "ch1.reading",
  place: { before: "t1" },
  element: "earth",
  kicker: "story.ch1.kicker",
  title: "story.ch1.goodWhile.title",
  pages: silent.map((quiet, i) => ({
    id: `p${i}`,
    panels: [
      {
        backdrop: "arena-day",
        width: 1,
        ms: 300,
        actors: [],
        ...(quiet ? { sound: { noMusic: "a test's silent page" } } : {}),
      } satisfies ComicPanel,
    ],
  })),
});

/** `seconds` of a tone whose loop meets, as a WAV. */
function tone(seconds = 6) {
  const wav = Buffer.alloc(44 + seconds * RATE * 2);
  wav.write("RIFF", 0, "ascii");
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write("WAVEfmt ", 8, "ascii");
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(RATE, 24);
  wav.writeUInt32LE(RATE * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36, "ascii");
  wav.writeUInt32LE(wav.length - 44, 40);
  for (let i = 0; i < seconds * RATE; i++)
    wav.writeInt16LE(
      Math.round(32000 * Math.sin((2 * Math.PI * 500 * i) / RATE)),
      44 + i * 2,
    );
  return wav;
}

/** In the page: the level at the speaker every 20 ms (`__levels`: [ms, dB]),
 *  and each start of a piece of reading music (`__starts`: its offset). */
function listen() {
  const w = window as any;
  w.__levels = [];
  w.__starts = [];
  const connect = AudioNode.prototype.connect as any;
  AudioNode.prototype.connect = function (this: AudioNode, ...to: any[]) {
    const ctx = this.context as any;
    if (to[0] === ctx.destination && ctx instanceof AudioContext) {
      let ear = (ctx as any).__ear as AnalyserNode | undefined;
      if (!ear) {
        ear = (ctx as any).__ear = ctx.createAnalyser();
        ear.fftSize = 1024;
        const heard = new Float32Array(ear.fftSize);
        setInterval(() => {
          ear!.getFloatTimeDomainData(heard);
          const power = heard.reduce((sum, v) => sum + v * v, 0) / heard.length;
          // (A stopped clock leaves the last samples in the analyser.)
          const db =
            ctx.state === "running" ? 10 * Math.log10(power + 1e-12) : -120;
          w.__levels.push([performance.now(), db]);
        }, 20);
      }
      connect.call(this, ear);
    }
    return connect.apply(this, to);
  } as any;
  const start = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (...at) {
    if (this.loop && this.buffer?.sampleRate === 16000)
      w.__starts.push(at[1] ?? 0);
    return start.apply(this, at);
  };
}

/** The comic over the Lobby, its page sounds off; `asked`: each download of
 *  its music, which `held` keeps waiting. Sound starts at a first touch, in
 *  the Lobby unless `touched` is false. */
async function read(
  browser: Browser,
  comic: Comic | string,
  {
    saved = {},
    held,
    slow,
    touched = true,
  }: {
    saved?: Record<string, string>;
    held?: Promise<void>;
    /** Pictures that come only once something else has happened. */
    slow?: [pictures: RegExp, until: Promise<void>];
    touched?: boolean;
  } = {},
) {
  const asked: number[] = [];
  const opened = await openComic(browser, comic, "en", PHONE, {
    before: listen,
    whole: !slow,
    saved: { "arena-effects": "0", ...saved },
    inLobby: async (page) => {
      await page.route(MUSIC, async (route) => {
        asked.push(Date.now());
        await held;
        await route
          .fulfill({ body: tone(), contentType: "audio/wav" })
          .catch(() => {});
      });
      if (slow)
        await page.route(slow[0], async (route) => {
          await slow[1];
          await route.continue();
        });
      if (touched) await page.touchscreen.tap(PHONE.width / 2, 8);
    },
  });
  return { ...opened, asked };
}

const starts = (page: Page) =>
  page.evaluate(() => (window as any).__starts as number[]);
const now = (page: Page) => page.evaluate(() => performance.now());
/** The levels heard from `from` on (ms of the page). */
const levels = (page: Page, from = 0) =>
  page.evaluate(
    (from) =>
      ((window as any).__levels as [number, number][]).filter(
        ([at]) => at >= from,
      ),
    from,
  );
/** The level now: the loudest of the last 200 ms. */
const level = async (page: Page) =>
  Math.max(
    ...(await levels(page, (await now(page)) - 200)).map(([, db]) => db),
  );
const atFull = (page: Page) =>
  expect.poll(() => level(page), { timeout: 20_000 }).toBeGreaterThan(FULL);
const silent = (page: Page) =>
  expect.poll(() => level(page), { timeout: 20_000 }).toBeLessThan(SILENT);
const next = (page: Page) =>
  stepOnce(page, () => page.locator(".story-comic .sc-next").click());
const back = (page: Page) =>
  stepOnce(page, () => page.locator(".story-comic .sc-back").click());
/** The most the sound's size changes in 20 ms, of its full: near 1 is a cut,
 *  or a start from nothing. */
function step(heard: [number, number][]) {
  const size = heard.map(([at, db]) => [at, 10 ** (db / 20)] as const);
  const most = Math.max(...size.map(([, v]) => v));
  return Math.max(
    ...size.slice(1).map(([at, v], i) => {
      const [before, was] = size[i]!;
      return Math.abs(v - was) / most / Math.max(1, (at - before) / 20);
    }),
  );
}
const show = (page: Page, shown: boolean) =>
  page.evaluate((shown) => {
    for (const [name, value] of [
      ["hidden", !shown],
      ["visibilityState", shown ? "visible" : "hidden"],
    ] as const)
      Object.defineProperty(document, name, {
        configurable: true,
        get: () => value,
      });
    document.dispatchEvent(new Event("visibilitychange"));
  }, shown);

test("with the Music slider at 0 nothing is downloaded and nothing plays", async ({
  browser,
}) => {
  const { context, page, errors, asked } = await read(
    browser,
    comicOf(false, false),
    { saved: { "arena-music": "0" } },
  );
  await allPagesIn(page);
  await next(page);
  await page.waitForTimeout(1500);
  expect(asked).toEqual([]);
  expect(await starts(page)).toEqual([]);
  expect(await level(page)).toBeLessThan(SILENT);
  expect(errors).toEqual([]);
  await context.close();
});

test("the app in the background: silent at once, then on from there", async ({
  browser,
}) => {
  const { context, page, errors } = await read(browser, comicOf(false));
  await atFull(page);
  const left = await now(page);
  await show(page, false);
  await page.waitForTimeout(1500);
  const away = await levels(page, left + 500);
  expect(Math.max(...away.map(([, db]) => db))).toBeLessThan(SILENT);
  await show(page, true);
  await atFull(page);
  expect(await starts(page)).toHaveLength(1);
  expect(errors).toEqual([]);
  await context.close();
});

test("closed while it comes back: it goes, and is gone in a second", async ({
  browser,
}) => {
  const { context, page, errors } = await read(browser, comicOf(false, true));
  await allPagesIn(page);
  await atFull(page);
  await next(page);
  await silent(page);
  await back(page);
  await expect.poll(() => level(page)).toBeGreaterThan(FULL - 15);
  const closed = await now(page);
  await page.keyboard.press("Escape");
  await expect(page.locator(".story-comic")).toHaveCount(0);
  await page.waitForTimeout(1500);
  const after = await levels(page, closed + 1000);
  expect(Math.max(...after.map(([, db]) => db))).toBeLessThan(SILENT);
  expect(step(await levels(page, closed - 500))).toBeLessThan(0.15);
  expect(await starts(page)).toHaveLength(1);
  expect(errors).toEqual([]);
  await context.close();
});

test("fast back and forth over a silent page: one start, and no step", async ({
  browser,
}) => {
  const { context, page, errors, asked } = await read(
    browser,
    comicOf(false, true, false),
  );
  await allPagesIn(page);
  await atFull(page);
  const from = await now(page);
  for (let i = 0; i < 3; i++) {
    await next(page);
    await next(page);
    await back(page);
    await back(page);
  }
  await atFull(page);
  expect(await starts(page)).toHaveLength(1);
  expect(asked).toHaveLength(1);
  const heard = await levels(page, from);
  const most = step(heard);
  console.log(`the biggest step: ${(most * 100).toFixed(1)}% of full`);
  expect(most).toBeLessThan(0.15);
  expect(errors).toEqual([]);
  await context.close();
});

test("a slow line: the pictures first, and no page waits for the music", async ({
  browser,
}) => {
  let picturesIn!: () => void, musicIn!: () => void;
  const pictures = new Promise<void>((done) => (picturesIn = done));
  const { context, page, errors, asked } = await read(browser, "ch1.planA", {
    held: new Promise<void>((done) => (musicIn = done)),
    slow: [LAST_PLACE, pictures],
  });
  const comic = page.locator(".story-comic");
  await page.waitForTimeout(2000);
  expect(await comic.getAttribute("data-whole")).toBeNull();
  expect(asked, "a picture is still on its way").toEqual([]);
  picturesIn();
  await allPagesIn(page);
  await expect.poll(() => asked.length).toBe(1);
  // The music is on its way: the comic is read as ever.
  await next(page);
  await next(page);
  const where = await comic.getAttribute("data-page");
  expect(await starts(page)).toEqual([]);
  musicIn();
  await atFull(page);
  await expect(comic).toHaveAttribute("data-page", where!);
  expect(asked).toHaveLength(1);
  expect(errors).toEqual([]);
  await context.close();
});

test("closed before it arrives: the download stops and nothing plays", async ({
  browser,
}) => {
  const { context, page, errors, asked } = await read(browser, comicOf(false), {
    held: new Promise(() => {}),
  });
  const stopped = page.waitForEvent("requestfailed", (r) =>
    MUSIC.test(r.url()),
  );
  await expect.poll(() => asked.length).toBe(1);
  await next(page);
  await expect(page.locator(".story-comic")).toHaveCount(0);
  await stopped;
  expect(await starts(page)).toEqual([]);
  expect(errors).toEqual([]);
  await context.close();
});

// As on an iPhone: no sound before a touch, whatever opened the comic.
test("a phone that waits for a touch: the music comes with the first one", async ({
  browser,
}) => {
  const { context, page, errors, asked } = await read(
    browser,
    comicOf(false, false),
    { touched: false },
  );
  await allPagesIn(page);
  await page.waitForTimeout(1000);
  expect(asked, "nothing is fetched that can't be heard").toEqual([]);
  await next(page);
  await atFull(page);
  expect(await starts(page)).toHaveLength(1);
  expect(asked).toHaveLength(1);
  expect(errors).toEqual([]);
  await context.close();
});
