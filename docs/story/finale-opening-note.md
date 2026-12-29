# Working note: a comic shows once its first page is painted

A note for whoever builds this on `claude/story-finale-opening`. Delete it
before the PR; what stays true goes in docs/story-comics.md, "Quick to open".
Approved by LEAD on 29 Dec 2026. To build after Wed 30 Dec 8 PM PT, once #1912
and the Octave entrance's sound (`claude/octave-entrance-sound`) are on main,
and with the Story kit session's OK on the files below. It must be in before
the story opens to players.

## Why

`ComicStage.open` paints the cast of every page before page 1 shows.

Seconds from asking for a comic to seeing it, on main `0c8089bca4`, one run
each, at 667x375 and 2x in the cloud container's Chromium, over the Lobby (not
the trail, and not a real phone). "4 s" and "12 s": got ready that long first.

| Comic        | at once | 4 s | 12 s | slowed 4x: at once | 4 s  | 12 s |
| ------------ | ------- | --- | ---- | ------------------ | ---- | ---- |
| `c8.reveal`  | 3.9     | 2.6 | 0.4  | 23.7               | 24.0 | 20.5 |
| `c8.evening` | 4.7     | 1.2 | 0.3  | 22.3               | 21.4 | 20.6 |
| `c8.seed`    | 3.5     | 1.0 | 0.5  | 24.4               | 23.3 | 20.2 |

On CI at 1440x900 the reveal takes 31 s (why `comic-reading.ts` waits 70 s for
`c8.*`; look at that number again after this).

A CPU profile of the reveal shows no slow step: the time is the number of
poses. New poses by page (Voltkit as you):

- `c8.opening`, 35: 0 0 19 2 5 0 9
- `c8.tunnel`, 28: 2 16 7 3
- `c8.reveal`, 84: 5 16 1 30 2 2 1 1 4 2 20
- `c8.seed`, 72: 12 5 1 4 0 0 2 8 4 8 8 0 3 10 3 0 3 1 0
- `c8.shy`, 40: 13 13 2 3 4 2 3
- `c8.bump`, 39: 2 6 5 5 4 7 9 1 0
- `c8.evening`, 63: 28 0 0 0 0 3 2 3 1 1 3 20 2 0
- the largest elsewhere: `ch7.lastNote` 40, `ch2.ending` 38; the median comic 10

## What

The comic shows when its first page is painted; the rest is painted page by
page behind it, in reading order.

- A page never shows with a figure missing or popping in: it waits whole, with
  the map's "opening" words.
- The painting yields, so the page being read keeps moving smoothly: measure
  its frames while it paints.
- One page ahead first, then the others. Leaving the comic stops the painting.
- If page 2 still waits long on a slow phone, the map's preparing starts with
  the poses of pages 1 and 2.
- No saved pictures of the cast (more to download, and redone at each new look).

Files, the Story kit session's: `comic-stage.ts` (`stills`, and the
constructor's `settleTouch`, which reads every page's stills),
`comic-rig-game.ts` (`paintStills`), `comic-screen.ts`.

## Measure, before and after

The reveal, the seed, the evening and one median comic, as they are and slowed
4x, and the first turn of a fast reader. The script used here, saved as
`tests/visual/zz-ahead.spec.ts` (git ignores `zz-*`), `IDS=c8.reveal,…`:

```ts
import { test } from "@playwright/test";
import { openLobby, skipTour } from "./helpers";

test("ahead", async ({ browser }) => {
  test.setTimeout(3_000_000);
  const context = await browser.newContext({
    viewport: { width: 667, height: 375 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await skipTour(page);
  const cdp = await context.newCDPSession(page);
  const throttle = (rate: number) =>
    cdp.send("Emulation.setCPUThrottlingRate", { rate });
  const src = `/@fs${process.cwd()}/apps/client/src/story/comic/read-comic.ts`;
  for (const slow of [1, 4])
    for (const id of process.env.IDS!.split(","))
      for (const wait of [0, 4, 12]) {
        await throttle(1);
        await openLobby(page);
        await page.evaluate(async (src) => {
          (window as any).__read = await import(src);
        }, src);
        await page.waitForTimeout(1500);
        await throttle(slow);
        const ms = await page.evaluate(
          async ({ id, wait }) => {
            const m = (window as any).__read;
            if (wait) {
              m.prepareComic(id);
              await new Promise((r) => setTimeout(r, wait * 1000));
            }
            const t = performance.now();
            return new Promise<number>((done, fail) => {
              const opened = () => done(performance.now() - t);
              void m.readComic(id, undefined, { opened }).catch(fail);
            });
          },
          { id, wait },
        );
        console.log(`x${slow} ${id} ready ${wait}s: ${Math.round(ms)} ms`);
      }
});
```

The first run after the server starts also compiles the modules: throw it away.
