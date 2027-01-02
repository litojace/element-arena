/**
 * The champions' parts a comic holds as pixels. Each is painted from its
 * drawing as fine as the stills it is in need (champion-parts.ts), and stays
 * so, unless the comic has too many at once: then those whose stills are
 * painted keep only what their panels draw them from (parts-room.ts). Of the
 * heaviest comic's 650 MB, 377 were parts at their full size (2 Jan 2027).
 */
import { partSheetsInSteps, sheetImage } from "../../../animation/part-sheet";
import { NEAR_ENOUGH, type RigPixels } from "../../../animation/rig-raster";
import { poseKey, type PaintedPose, type PoseOrder } from "../comic-actors";
import type { Pace } from "../pace";
import {
  championParts,
  type ChampionPart,
  type WholeCast,
} from "./champion-parts";
import type { ComicSpeaker } from "./index";
import { bytesAt, heldFor, roomMade, type HeldPart } from "./parts-room";

const MB = 1024 * 1024;
/**
 * What the champions' parts take at once, at most, bytes: more only if all
 * are as small as their panels draw them, or one champion alone is more.
 * `painting`: with the stills painted so far, while some are still to come.
 * (The fewer parts stay whole between two pages, the more are painted again:
 * with room for 64 MB and not what the stills leave, the finale's evening
 * took 177 s to make behind its reader, not 124, the CPU slowed 4×.)
 * `least`: whatever the stills take, and once all are painted.
 */
const ROOM = { painting: 140 * MB, least: 64 * MB };

/** Bytes a part takes at its full size. */
const wholeOf = ({ asset, scale }: ChampionPart) =>
  Math.round(asset.width * scale) * Math.round(asset.height * scale) * 4;

interface Part {
  who: ComicSpeaker;
  whole: number;
  share: number;
}

/** All a comic shows, and how it is drawn. */
interface Whole extends Omit<WholeCast, "looks"> {
  /** Its poses, as often as they are shown, in the order they are read. */
  orders: readonly PoseOrder[];
  /** How much of its size a part of `who` is drawn from in a panel, for a
   *  figure that stands this much of the panel's height a rig unit. */
  playedAt: (who: ComicSpeaker, perUnit: number) => number;
}

export class PartsHeld {
  /** By their textures' keys. */
  private readonly parts = new Map<string, Part>();
  /** Every pose as often as it is shown, by its key. */
  private readonly shown = new Map<string, PoseOrder[]>();
  /** The poses whose stills are still to be painted, by their keys, in the
   *  order they will be, and whose each is. */
  private readonly toDraw = new Map<string, ComicSpeaker>();
  /** The parts stills are being painted from: whole, whoever asks for less. */
  private drawing: ReadonlySet<string> = new Set();
  /** Kept while stills are painted: every page asks about the same looks. */
  private readonly looks: WholeCast["looks"] = new Map();
  /** The biggest each champion plays at, in shares of its panel's height a
   *  rig unit, in the poses painted so far. */
  private readonly biggest = new Map<ComicSpeaker, number>();
  /** What the stills painted so far take, bytes. */
  private stills = 0;

  constructor(
    private readonly pixels: RigPixels,
    private readonly whole: Whole,
    private readonly room = ROOM,
  ) {
    for (const order of whole.orders) {
      const key = poseKey(order);
      this.shown.set(key, [...(this.shown.get(key) ?? []), order]);
      this.toDraw.set(key, order.who);
    }
  }

  /**
   * `seen`, some at a time, each time with their parts here at full size: all
   * at once if there is room, or else a champion at a time, each leaving room
   * for the next.
   */
  async *loaded(
    seen: readonly PoseOrder[],
    pace: Pace,
  ): AsyncGenerator<readonly PoseOrder[]> {
    const all = await this.partsOf(seen, pace);
    const fits = all.reduce((sum, p) => sum + wholeOf(p), 0) <= this.most;
    const each = [...new Set(seen.map((o) => o.who))];
    const groups = fits
      ? [seen]
      : each.map((who) => seen.filter((o) => o.who === who));
    for (const some of groups) {
      await this.load(some, pace);
      yield some;
    }
    this.drawing = new Set();
    // (Between pages the next may want the same parts whole: it makes room.)
    if (!this.toDraw.size) {
      this.makeRoom(0);
      this.looks.clear();
    }
  }

  /** Have the parts the poses `seen` are drawn with here: at full size, or as
   *  their panels play them if their stills are painted already. */
  private async load(seen: readonly PoseOrder[], pace: Pace) {
    const draws = seen.filter((o) => this.toDraw.has(poseKey(o)));
    const whole = await this.partsOf(draws, pace);
    const now = (this.drawing = new Set(whole.map(({ asset }) => asset.key)));
    const wanted =
      draws.length < seen.length ? await this.partsOf(seen, pace) : whole;
    const missing = wanted.filter(({ asset: { key }, who }) =>
      now.has(key)
        ? this.shareOf(key) < 1
        : !this.parts.has(key) || this.isShort(key, this.played(who)),
    );
    this.makeRoom(missing.reduce((sum, p) => sum + this.grows(p), 0));
    await this.paint(missing, pace, () => 1);
  }

  /** `order`'s still is painted: its parts may do with less. */
  drawn(order: PoseOrder, { figure, canvas }: PaintedPose) {
    const key = poseKey(order);
    this.stills += canvas.width * canvas.height * 4;
    this.toDraw.delete(key);
    for (const o of this.shown.get(key) ?? []) {
      const { who, tall = Infinity, plays = true } = o;
      const perUnit = plays ? tall / (figure.bottom - figure.top) : 0;
      this.biggest.set(who, Math.max(this.biggest.get(who) ?? 0, perUnit));
    }
  }

  /** Whether the part `key` is held at less than the `share` of it a panel
   *  asks for. */
  isShort = (key: string, share: number) =>
    this.parts.has(key) && this.shareOf(key) < share * NEAR_ENOUGH;

  /** Paint what the poses `seen` play with again, as big as they play now:
   *  their panel grew. */
  async sharpen(seen: readonly PoseOrder[], pace: Pace) {
    const all = await this.partsOf(seen, pace);
    await this.paint(
      all.filter((p) => this.shareOf(p.asset.key) < this.played(p.who)),
      pace,
      ({ who }) => this.played(who),
    );
  }

  /** Paint the parts here again, those the poses `first` are drawn with
   *  before the others: the phone may have let their pixels go. */
  async repaint(first: readonly PoseOrder[], pace: Pace) {
    for (const seen of [first, this.whole.poses]) {
      const all = await this.partsOf(seen, pace);
      await this.paint(
        all.filter(({ asset }) => this.parts.has(asset.key)),
        pace,
        ({ asset }) => this.shareOf(asset.key),
      );
    }
  }

  private partsOf = (seen: readonly PoseOrder[], pace: Pace) =>
    championParts(seen, { ...this.whole, looks: this.looks }, pace);
  private get most() {
    const { painting, least } = this.room;
    return this.toDraw.size ? Math.max(least, painting - this.stills) : least;
  }
  private played = (who: ComicSpeaker) =>
    heldFor(this.whole.playedAt(who, this.biggest.get(who) ?? 0));
  private shareOf = (key: string) => this.parts.get(key)?.share ?? 0;
  /** How many bytes a part takes more, painted whole. */
  private grows(part: ChampionPart) {
    const whole = wholeOf(part);
    return whole - bytesAt({ whole }, this.shareOf(part.asset.key));
  }

  /** Paint `parts` from their sheets, each sheet as it loads, and keep `share`
   *  of each: as it is then, for others may have come in between. */
  private async paint(
    parts: readonly ChampionPart[],
    pace: Pace,
    share: (part: ChampionPart) => number,
  ) {
    const byKey = new Map(parts.map((p) => [p.asset.key, p]));
    const sheets = await pace.all(partSheetsInSteps(parts));
    await Promise.all(
      sheets.map(async (sheet) => {
        await pace.pause();
        const image = await sheetImage(sheet);
        for (const [key, cell] of sheet.cells) {
          await pace.pause();
          const part = byKey.get(key)!;
          const kept = this.drawing.has(key) ? 1 : share(part);
          this.pixels.add(key, image, cell);
          this.pixels.hold(key, kept);
          this.parts.set(key, {
            who: part.who,
            whole: wholeOf(part),
            share: kept,
          });
        }
      }),
    );
  }

  /** Make room for `coming` bytes. */
  private makeRoom(coming: number) {
    const ahead = this.stillsAhead();
    const held = [...this.parts].map(
      ([key, { who, whole, share }]): HeldPart => ({
        key,
        whole,
        share,
        played: this.played(who),
        next: this.drawing.has(key) ? 0 : (ahead.get(who) ?? Infinity),
      }),
    );
    for (const [key, share] of roomMade(held, coming, this.most)) {
      this.pixels.hold(key, share);
      this.parts.get(key)!.share = share;
    }
  }

  /** How many stills are painted before each champion's next one. */
  private stillsAhead() {
    const ahead = new Map<ComicSpeaker, number>();
    let i = 0;
    for (const who of this.toDraw.values()) {
      i++;
      if (!ahead.has(who)) ahead.set(who, i);
    }
    return ahead;
  }
}
