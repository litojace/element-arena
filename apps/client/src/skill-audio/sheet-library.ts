import { decode, readSong } from "../music-files";
import { DECODES } from "../music/decode-line";
import type { SoundSheet } from "./kit";

/** Downloads a sheet's bytes; null turns the recordings off (a test). */
export type SheetFetcher = ((url: string) => Promise<ArrayBuffer>) | null;
const fetchBytes: SheetFetcher = async (url) => readSong(await fetch(url));

/** The rate a sheet is decoded at, as the songs are (music-files.ts). */
const RATE = 32000;
function decoder(context: BaseAudioContext): BaseAudioContext {
  try {
    if (typeof OfflineAudioContext === "function")
      return new OfflineAudioContext(1, 1, RATE);
  } catch {
    /* A browser without that rate decodes at its own. */
  }
  return context;
}

/**
 * Sheets of recorded sounds by name (a champion's, a boss's), decoded behind
 * the loading screen for the match's own only; the rest are let go, so few
 * are in memory. A sheet that can't be had is not asked for again until
 * another match: its sounds are synthesized meanwhile (battle-sounds.ts).
 */
export class SheetLibrary<Name extends string> {
  private sheets = new Map<Name, AudioBuffer>();
  private failed = new Set<Name>();
  /** What the match wants; and the load on its way. */
  private wanted: readonly Name[] = [];
  private loading?: Promise<void>;
  constructor(
    private soundsOf: (name: Name) => { sheet: SoundSheet } | undefined,
    private fetcher: SheetFetcher = fetchBytes,
  ) {}

  ready(name: Name) {
    return this.sheets.get(name);
  }
  /** Every one of these is decoded, or not coming. */
  settled(names: readonly Name[]) {
    return !this.loading && names.every((name) => !this.missing(name));
  }
  /**
   * Keep these sheets: load what is missing, drop the others. Resolves once
   * they are decoded, or not coming.
   */
  want(context: BaseAudioContext, names: readonly Name[]) {
    if (names.some((c) => !this.wanted.includes(c))) this.failed.clear();
    this.wanted = [...names];
    for (const name of this.sheets.keys())
      if (!names.includes(name)) this.sheets.delete(name);
    this.loading ??= this.load(context).finally(
      () => (this.loading = undefined),
    );
    return this.loading;
  }
  /** One is downloading or decoding. */
  get busy() {
    return !!this.loading;
  }
  /** Bytes of decoded sound held, for the memory measurements. */
  get bytes() {
    let bytes = 0;
    for (const buffer of this.sheets.values())
      bytes += buffer.length * buffer.numberOfChannels * 4;
    return bytes;
  }
  private missing(name: Name) {
    return (
      !!this.fetcher &&
      !!this.soundsOf(name) &&
      !this.sheets.has(name) &&
      !this.failed.has(name)
    );
  }
  /** One after another, each in the line every recording decodes in. */
  private async load(context: BaseAudioContext) {
    for (;;) {
      const name = this.wanted.find((c) => this.missing(c));
      if (!name) return;
      try {
        const bytes = await this.fetcher!(this.soundsOf(name)!.sheet.url);
        const buffer = await DECODES.run(() => decode(decoder(context), bytes));
        if (this.wanted.includes(name)) this.sheets.set(name, buffer);
      } catch (error) {
        this.failed.add(name);
        console.warn(`Sound: the ${name} sheet not loaded`, error);
      }
    }
  }
}
