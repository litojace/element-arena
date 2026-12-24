import type { Clip, MarksStrip } from "./marks-clip";
import { encodePng, type Picture } from "./png";

/**
 * Which boxes cut their words' marks, from marks-cut.ts's five screenshots.
 * Judged in Node: a page refuses `img.decode()` once it holds about 256 MB
 * or 1,024 decoded pictures (Chromium 141, CI's), whoever they belong to.
 */
export interface MarksShots {
  /** The screen as it is. */
  cut: Picture;
  /** With the boxes' cuts lifted, twice. */
  inked: Picture;
  inkedAgain: Picture;
  /** Lifted, with their words made clear. */
  cleared: Picture;
  /** As it is, again. */
  cutAgain: Picture;
}

export interface JudgedStrip extends MarksStrip {
  /** The box under the strip: left, top, right, bottom, in CSS px. */
  box: [number, number, number, number];
  words: string;
}

type Pixels = Picture["data"];

/** "box: words" for each cut, and the pictures it judged. */
export function judgeMarks(
  shots: MarksShots,
  strips: JudgedStrip[],
  clip: Clip,
  strip: number,
): { found: string[]; seen: string[] } {
  const { cut, inked, inkedAgain, cleared, cutAgain } = shots;
  // How far apart two pixels are, in their furthest channel.
  const gap = (p: Pixels, q: Pixels, i: number, j = i) =>
    Math.max(
      Math.abs(p[i] - q[j]),
      Math.abs(p[i + 1] - q[j + 1]),
      Math.abs(p[i + 2] - q[j + 2]),
    );
  // Pixels apart by more than a quarter of the scale in some channel
  // (smoothing alone moves a pixel by less).
  const apart = (p: Pixels, q: Pixels, i: number, j = i) =>
    gap(p, q, i, j) > 64;
  // Apart by half the scale: solid ink, not an edge's smoothing. It
  // weighs two: at 10 px on a plain screen the whole acute of Ế is one
  // solid pixel ("CHẾ" read "CHÊ" in the Lobby's status card, 23 Dec).
  const SOLID = 128;
  const k = cut.width / clip.width;
  // Screen pixels (at its scale) to the clipped pictures' index, or -1
  // outside them.
  const [ox, oy] = [Math.round(clip.x * k), Math.round(clip.y * k)];
  const at = (x: number, y: number) => {
    const [cx, cy] = [x - ox, y - oy];
    if (cx < 0 || cy < 0 || cx >= cut.width || cy >= cut.height) return -1;
    return (cy * cut.width + cx) * 4;
  };
  const found: string[] = [];
  const seen: string[] = [];
  // A box's own words, shown all along (ink that clearing the words
  // takes away), inside another lifted box: that box's.
  const shown = (i: number) => apart(cut.data, cleared.data, i);
  const inOther = (x: number, y: number, own: number) =>
    strips.some(
      (o, j) =>
        j !== own &&
        x >= o.box[0] * k &&
        x < o.box[2] * k &&
        y >= o.box[1] * k &&
        y < o.box[3] * k,
    );
  // Two px (at the screen's scale) around a pixel.
  const reach = Math.max(1, Math.round(2 * k));
  const nearOthersInk = (x: number, y: number, own: number) => {
    for (let dy = -reach; dy <= reach; dy++)
      for (let dx = -reach; dx <= reach; dx++) {
        const [nx, ny] = [x + dx, y + dy];
        const j = at(nx, ny);
        if (j < 0) continue;
        if (shown(j) && inOther(nx, ny, own)) return true;
      }
    return false;
  };
  // The box's own words are no neighbour's: Ế's acute, cut off, stands
  // on the circumflex that still shows just under the cut.
  const ownWords = (x: number, y: number, own: number) => {
    const [left, top, right, bottom] = strips[own].box;
    return (
      x >= Math.floor(left * k) &&
      x < right * k &&
      y >= Math.floor(top * k) &&
      y < bottom * k &&
      shown(at(x, y))
    );
  };
  // On the edge of ink that is there with the cut on: a pixel whose
  // neighbour, one screen pixel away, is another colour. The strip is
  // outside the box, so with the cut on none of the box's own words
  // are in it: that ink is a neighbour's. CI's Chromium can draw one
  // letter of a neighbour one screen pixel aside once the box below it
  // is lifted (the Á of the missions card's heading, over its note:
  // #1050), which changes only pixels on that letter's edge. A mark
  // the cut took shows over what was flat, or on its own letter
  // (ownWords).
  const onEdge = (x: number, y: number, own: number) => {
    const i = at(x, y);
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        const [nx, ny] = [x + dx, y + dy];
        const j = at(nx, ny);
        if (j < 0 || ownWords(nx, ny, own)) continue;
        if (apart(cut.data, cut.data.subarray(j, j + 4), i, 0)) return true;
      }
    return false;
  };
  for (const [own, s] of strips.entries()) {
    let moving = false;
    let ink = 0;
    const [x0, x1] = [Math.round(s.x * k), Math.round((s.x + s.w) * k)];
    const [y0, y1] = [
      Math.round(Math.max(0, s.y) * k),
      Math.round((s.y + strip) * k),
    ];
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const i = at(x, y);
        if (
          apart(cut.data, cutAgain.data, i) ||
          apart(inked.data, inkedAgain.data, i)
        )
          moving = true;
        // Shown once the cut lifts, gone again once the words clear:
        // words' ink the cut took. A neighbour's words, there all
        // along, don't count, nor their edges: CI's Chromium smooths a
        // lifted box's letters a little differently, so the edge of
        // the name over the Lobby mode's hint moved into its strip.
        // Nor the edge of any ink there with the cut on (onEdge).
        if (
          apart(cut.data, inked.data, i) &&
          !apart(cut.data, cleared.data, i) &&
          !nearOthersInk(x, y, own) &&
          !onEdge(x, y, own)
        )
          ink += gap(cut.data, inked.data, i) > SOLID ? 2 : 1;
      }
    if (moving || ink < 2 * k * k) continue;
    found.push(`${s.words} (ink ${ink} over ${s.w}x${strip})`);
    // The box and the strip over it, to look at in a log.
    const part = {
      x: x0 - 4 - ox,
      y: y0 - 4 - oy,
      width: Math.min(x1 - x0 + 8, 400),
      height: y1 - y0 + 40,
    };
    seen.push(
      [cut, inked, cleared]
        .map((shot) => pictureUrl(crop(shot, part)))
        .join(" "),
    );
  }
  return { found, seen };
}

/** The part of a picture; clear where it reaches past the edges. */
function crop(from: Picture, part: Clip): Picture {
  const { width, height } = part;
  const data = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const [fx, fy] = [part.x + x, part.y + y];
      if (fx < 0 || fy < 0 || fx >= from.width || fy >= from.height) continue;
      const i = (fy * from.width + fx) * 4;
      data.set(from.data.subarray(i, i + 4), (y * width + x) * 4);
    }
  return { width, height, data };
}

const pictureUrl = (picture: Picture) =>
  `data:image/png;base64,${encodePng(picture).toString("base64")}`;
