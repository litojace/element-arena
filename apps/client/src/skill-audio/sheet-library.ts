import type { CharacterId } from "@arena/shared";
import { decode, readSong } from "../music-files";
import type { ChampionSounds } from "./kit";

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
 * The champions' sheets, decoded behind the loading screen for the match's
 * champions only; the rest are let go, so four at most are in memory. A
 * sheet that can't be had is not asked for again until the next match: its
 * champion sounds synthesized meanwhile (battle-sounds.ts).
 */
export class SheetLibrary {
  private sheets = new Map<CharacterId, AudioBuffer>();
  private failed = new Set<CharacterId>();
  /** What the match wants; and the load on its way. */
  private wanted: readonly CharacterId[] = [];
  private loading?: Promise<void>;
  constructor(
    private soundsOf: (champion: CharacterId) => ChampionSounds | undefined,
    private fetcher: SheetFetcher = fetchBytes,
  ) {}

  ready(champion: CharacterId) {
    return this.sheets.get(champion);
  }
  /** Every one of these is decoded, or not coming. */
  settled(champions: readonly CharacterId[]) {
    return (
      !this.loading && champions.every((champion) => !this.missing(champion))
    );
  }
  /** Keep these champions' sheets: load what is missing, drop the others. */
  want(context: BaseAudioContext, champions: readonly CharacterId[]) {
    if (champions.some((c) => !this.wanted.includes(c))) this.failed.clear();
    this.wanted = [...champions];
    for (const champion of this.sheets.keys())
      if (!champions.includes(champion)) this.sheets.delete(champion);
    this.loading ??= this.load(context).finally(
      () => (this.loading = undefined),
    );
  }
  /** Bytes of decoded sound held, for the memory measurements. */
  get bytes() {
    let bytes = 0;
    for (const buffer of this.sheets.values())
      bytes += buffer.length * buffer.numberOfChannels * 4;
    return bytes;
  }
  private missing(champion: CharacterId) {
    return (
      !!this.fetcher &&
      !!this.soundsOf(champion) &&
      !this.sheets.has(champion) &&
      !this.failed.has(champion)
    );
  }
  /** One after another: iOS's WebKit has crashed decoding several at once. */
  private async load(context: BaseAudioContext) {
    for (;;) {
      const champion = this.wanted.find((c) => this.missing(c));
      if (!champion) return;
      try {
        const bytes = await this.fetcher!(this.soundsOf(champion)!.sheet.url);
        const buffer = await decode(decoder(context), bytes);
        if (this.wanted.includes(champion)) this.sheets.set(champion, buffer);
      } catch (error) {
        this.failed.add(champion);
        console.warn(`Sound: ${champion}'s skills not loaded`, error);
      }
    }
  }
}
