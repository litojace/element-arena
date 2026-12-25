/**
 * A colour laid over a whole figure: an Echo's pale violet, a silhouette's
 * black. The live figure (whole-figure.ts) and its still (comic-panel.ts)
 * take the same one, so nothing changes colour when the motion ends.
 */
import { CHARACTERS, type Character } from "@arena/shared";
import type { ComicActor } from "./comic-types";

export interface Wash {
  /** A CSS colour. */
  color: string;
  /** How much of it lies over the figure, 0 to 1. */
  alpha: number;
}

/**
 * An Echo's violet: a fight's (its ring, its dark shade: spire-art.ts), in
 * between, so it shows on a dark cave and on a bright road alike.
 */
const ECHO_VIOLET = 0x5637b8;
/** Any more, and the faces go flat. */
const ECHO_SHARE = 0.6;
/** Only its shape shows (its still: story.css, .is-silhouette). */
const SHAPE_WASH: Wash = { color: "#000", alpha: 1 };

/** A colour's red, green and blue, 0 to 255. */
const channels = (rgb: number) =>
  [rgb >> 16, (rgb >> 8) & 255, rgb & 255] as const;

/** How much greener than its red and blue `who`'s own main colour is. */
function greenOf(who: ComicActor["who"]) {
  const own = (CHARACTERS as Partial<Record<string, Character>>)[who];
  if (!own) return 0;
  const [red, green, blue] = channels(own.color);
  return Math.max(0, green - (red + blue) / 2);
}

/**
 * The violet over an Echo of `who`. Green is violet's opposite: what still
 * shows of a green champion's would turn it gray, so its violet has that
 * much less green, and more red and blue. Everyone else's is the plain one.
 */
function echoWash(who: ComicActor["who"]): Wash {
  const showing = (greenOf(who) * (1 - ECHO_SHARE)) / ECHO_SHARE;
  const [red, green, blue] = channels(ECHO_VIOLET);
  const color = [
    red + showing / 3,
    green - (showing * 2) / 3,
    blue + showing / 3,
  ].map((v) => Math.round(Math.min(255, Math.max(0, v))));
  return { color: `rgb(${color.join(", ")})`, alpha: ECHO_SHARE };
}

/** The wash over an actor, if it has one. */
export function washOf(a: Pick<ComicActor, "who" | "echo" | "silhouette">) {
  if (a.silhouette) return SHAPE_WASH;
  return a.echo ? echoWash(a.who) : undefined;
}

/** Lays `wash` over all that is drawn on `sheet` so far, and nowhere else. */
export function layOver(sheet: CanvasRenderingContext2D, wash: Wash) {
  sheet.save();
  sheet.setTransform(1, 0, 0, 1, 0, 0);
  sheet.globalAlpha = wash.alpha;
  sheet.globalCompositeOperation = "source-atop";
  sheet.fillStyle = wash.color;
  sheet.fillRect(0, 0, sheet.canvas.width, sheet.canvas.height);
  sheet.restore();
}
