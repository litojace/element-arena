/**
 * A stop nobody takes for a lag (README.md here): the picture flashes and
 * becomes a photo, tilted in a cream border over the dark, blurred court, and
 * drops back into the court before play goes on.
 */
import type { Box } from "../../tiktok/safe-zone";
import { eased } from "./camera";
import type { Shown } from "./edit-list";
import { PICTURE } from "./plan";

/** The photo in the picture: its size, its tilt (degrees), its border (px). */
export const PRINT = { scale: 0.8, tilt: -3, border: 26 };
/** Frames the flash takes to come (over play) and to go, and the photo to
 * settle and to drop back. */
const FLASH = { comes: 2, goes: 6 };
const SETTLES = 6;
const DROPS = 7;

export type Photo = {
  /** 0 to 1, over everything but the words. */
  flash: number;
  /** 0 (the court) to 1 (a photo); a little past 1 as it settles. */
  print: number;
};
export const NO_PHOTO: Photo = { flash: 0, print: 0 };

/** The runs of held frames, `to` the first frame after. */
export function photosOf(shown: Shown[]) {
  const photos: { from: number; to: number }[] = [];
  shown.forEach(({ how }, f) => {
    if (how !== "held") return;
    if (shown[f - 1]?.how === "held") photos.at(-1)!.to = f + 1;
    else photos.push({ from: f, to: f + 1 });
  });
  return photos;
}

/** What a photo taken on frame `from` and gone by `to` is on frame `f`. */
export function photoAt({ from, to }: { from: number; to: number }, f: number) {
  const since = f - from;
  const flash =
    since < 0
      ? Math.max(0, 1 + since / (FLASH.comes + 1))
      : Math.max(0, 1 - since / FLASH.goes);
  if (f < from || f >= to) return { flash, print: 0 };
  // It is a photo from the flash's peak, a touch small, and settles.
  const settles = 1 + 0.35 * (1 - eased(since / SETTLES));
  return { flash, print: settles * eased((to - f) / (DROPS + 1)) };
}

/** Each frame's photo. */
export function photos(shown: Shown[]): Photo[] {
  const taken = photosOf(shown);
  return shown.map((_, f) => {
    const all = taken.map((photo) => photoAt(photo, f));
    return {
      flash: Math.max(0, ...all.map((p) => p.flash)),
      print: Math.max(0, ...all.map((p) => p.print)),
    };
  });
}

/** Where a box of the filmed frame is on the photo; its tilt is left out. */
export function printed(box: Box, { print }: Photo): Box {
  const scale = 1 - (1 - PRINT.scale) * print;
  const at = (v: number, size: number) => size / 2 + (v - size / 2) * scale;
  return {
    x: at(box.x, PICTURE.width),
    y: at(box.y, PICTURE.height),
    width: box.width * scale,
    height: box.height * scale,
  };
}
