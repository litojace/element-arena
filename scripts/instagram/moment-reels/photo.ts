/**
 * A stop nobody takes for a lag (README.md here): the picture flashes and
 * becomes a photo, tilted in a cream border over the dark, blurred court, and
 * drops back into the court before play goes on.
 */
import type { Box } from "../../tiktok/safe-zone";
import { eased } from "./camera";
import type { Shown } from "./edit-list";
import type { Close } from "./reel";
import { FPS, PICTURE } from "./plan";

/** A photo's tilt (degrees) and its border (px). */
export const PRINT = { tilt: -3, border: 26 };
/** Seconds a tag takes to come. */
const TAG_COMES = 0.13;

type Print = Omit<Close, "tags">;
const middle = { x: PICTURE.width / 2, y: PICTURE.height / 2 };
const about = (at: { x: number; y: number }, scale: number): Print => ({
  card: {
    x: at.x * (1 - scale),
    y: at.y * (1 - scale),
    width: PICTURE.width * scale,
    height: PICTURE.height * scale,
  },
  at,
  zoom: scale,
});
/** The court as filmed, and the photo of all of it. */
const COURT = about(middle, 1);
const WHOLE = about(middle, 0.8);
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
  /** Taken closer, and seconds since it was. */
  close?: Close;
  since?: number;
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
export function photoAt(
  { from, to }: { from: number; to: number },
  f: number,
): Photo {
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
  return shown.map(({ close }, f) => {
    const all = taken.map((photo) => photoAt(photo, f));
    const now = taken.find(({ from, to }) => f >= from && f < to);
    return {
      flash: Math.max(0, ...all.map((p) => p.flash)),
      print: Math.max(0, ...all.map((p) => p.print)),
      ...(close && now && { close, since: (f - now.from) / FPS }),
    };
  });
}

/** The photo's card on a frame, and what of the filmed frame it shows: from the
 * whole court, as filmed, to the print. */
export function windowOf({ print, close }: Photo): Print {
  const to = close ?? WHOLE;
  const mix = (a: number, b: number) => a + (b - a) * print;
  return {
    card: {
      x: mix(COURT.card.x, to.card.x),
      y: mix(COURT.card.y, to.card.y),
      width: mix(COURT.card.width, to.card.width),
      height: mix(COURT.card.height, to.card.height),
    },
    at: { x: mix(COURT.at.x, to.at.x), y: mix(COURT.at.y, to.at.y) },
    zoom: mix(COURT.zoom, to.zoom),
  };
}

/** Each tag of a close photo, 0 to 1. They are gone before the card has moved
 * far: its fighters slide out from under them. */
export const tagsAt = ({ print, close, since = 0 }: Photo) =>
  (close?.tags ?? []).map(({ at }) =>
    Math.max(0, Math.min(1, (since - at) / TAG_COMES, 4 * print - 3)),
  );

/** Where a box of the filmed frame is on the photo, tilt and all. */
export function printed(box: Box, photo: Photo): Box {
  const { card, at, zoom } = windowOf(photo);
  const tilt = (PRINT.tilt * photo.print * Math.PI) / 180;
  const dx = (box.x + box.width / 2 - at.x) * zoom;
  const dy = (box.y + box.height / 2 - at.y) * zoom;
  const width = box.width * zoom;
  const height = box.height * zoom;
  return {
    x:
      card.x +
      card.width / 2 +
      dx * Math.cos(tilt) -
      dy * Math.sin(tilt) -
      width / 2,
    y:
      card.y +
      card.height / 2 +
      dx * Math.sin(tilt) +
      dy * Math.cos(tilt) -
      height / 2,
    width,
    height,
  };
}
