import { expect, type Page } from "@playwright/test";

/**
 * Which sheets of recorded sounds (skill-audio/sheet-library.ts: a
 * champion's skills, a raid boss's, the fight's, the courts', the match's,
 * the menus') the game reaches for, and whether each was there: one that is
 * not decoded when its sound is due plays the old synthesized one instead,
 * and nobody is told.
 *
 * The page's own library says so, from launch: its served file gets a few
 * lines at its end (the game is unchanged). CI's Chromium has no AAC
 * decoder, so a sheet it can't decode becomes a second of silence there:
 * what is checked is when a sheet is ready, not how it sounds.
 */
export interface SheetsHeard {
  /** Reached for and there; reached for and not there. */
  ready: string[];
  missing: string[];
}

const REPORT = `
{
  const w = window;
  w.__sheets = { ready: new Set(), missing: new Set(), libraries: new Set() };
  const ready = SheetLibrary.prototype.ready;
  SheetLibrary.prototype.ready = function (name) {
    const buffer = ready.call(this, name);
    w.__sheets.libraries.add(this);
    w.__sheets[buffer ? "ready" : "missing"].add(name);
    return buffer;
  };
  // (A library is known from its first question, whoever asks: the skills'
  // is asked for a sheet only once a skill is cast.)
  const settled = SheetLibrary.prototype.settled;
  SheetLibrary.prototype.settled = function (...args) {
    w.__sheets.libraries.add(this);
    return settled.apply(this, args);
  };
  w.__sheetReady = (name) =>
    [...w.__sheets.libraries].some((l) => !!ready.call(l, name));
}
`;

/** Before the page opens. */
export async function hearSheets(page: Page) {
  await page.route(/\/skill-audio\/sheet-library\.ts(\?|$)/, async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    expect(body, "the sheet library's class").toContain("class SheetLibrary");
    await route.fulfill({ response, body: body + REPORT });
  });
  await page.addInitScript(() => {
    for (const proto of [
      window.BaseAudioContext?.prototype,
      window.OfflineAudioContext?.prototype,
    ] as any[]) {
      // (Its own flag: OfflineAudioContext, which the game decodes with,
      // inherits BaseAudioContext's, and would be skipped although a helper
      // before this one gave it a decodeAudioData of its own.)
      if (!proto?.decodeAudioData || Object.hasOwn(proto, "__silent")) continue;
      proto.__silent = true;
      const decode = proto.decodeAudioData;
      proto.decodeAudioData = function (
        data: ArrayBuffer,
        ok?: (b: AudioBuffer) => void,
        fail?: (e: unknown) => void,
      ) {
        const result: Promise<AudioBuffer> = decode
          .call(this, data)
          .catch(() => new AudioBuffer({ length: 32000, sampleRate: 32000 }));
        result.then(ok, fail);
        return result;
      };
    }
  });
}
/** What was reached for since the last call (or since launch). */
export const sheetsHeard = (page: Page): Promise<SheetsHeard> =>
  page.evaluate(() => {
    const { ready, missing } = (window as any).__sheets;
    const heard = {
      ready: [...ready].sort() as string[],
      missing: [...missing].sort() as string[],
    };
    ready.clear();
    missing.clear();
    return heard;
  });
/** Those of these sheets that are not decoded right now. */
export const sheetsAwaited = (page: Page, names: readonly string[]) =>
  page.evaluate(
    (names) => names.filter((n) => !(window as any).__sheetReady?.(n)),
    names,
  );

const REPORT_RECORDINGS = `
{
  const w = window;
  w.__recordings = { asked: [], library: undefined };
  const ready = SoundLibrary.prototype.ready;
  SoundLibrary.prototype.ready = function (id) {
    const buffer = ready.call(this, id);
    w.__recordings.asked.push({ id, ready: !!buffer });
    return buffer;
  };
  const settled = SoundLibrary.prototype.settled;
  SoundLibrary.prototype.settled = function (...args) {
    w.__recordings.library = this;
    return settled.apply(this, args);
  };
  w.__recordingReady = (id) =>
    !!w.__recordings.library && !!ready.call(w.__recordings.library, id);
}
`;
/**
 * The same for the recordings that are files of their own (the story's:
 * sounds/sound-files.ts). Before the page opens, after hearSheets, which
 * gives a browser with no AAC decoder its silence.
 */
export const hearRecordings = (page: Page) =>
  page.route(/\/sounds\/sound-files\.ts(\?|$)/, async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    expect(body, "the recordings' class").toContain("class SoundLibrary");
    await route.fulfill({ response, body: body + REPORT_RECORDINGS });
  });
/** Is this recording decoded right now? */
export const recordingReady = (page: Page, id: string): Promise<boolean> =>
  page.evaluate((id) => (window as any).__recordingReady(id), id);
/** Each time this recording's sound was due, and whether it was there. */
export const recordingAsked = (page: Page, id: string): Promise<boolean[]> =>
  page.evaluate(
    (id) =>
      (window as any).__recordings.asked
        .filter((a: { id: string }) => a.id === id)
        .map((a: { ready: boolean }) => a.ready),
    id,
  );
