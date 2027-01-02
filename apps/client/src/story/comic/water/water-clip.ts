/**
 * Water drawn moment by moment (docs/story-scenery.md, "Water that moves"):
 * the map of a sheet of drawings, as scripts/comic-blender/shallows_water
 * writes it, and which drawing shows when. Nothing here touches the page.
 *
 * Lengths are the picture's units, a panel's height being 900 of them, from
 * the water's spot (where a wave lands); moments are ms from its moment 0
 * (when it does).
 */

/** A panel's height in the picture's units. */
export const PANEL_UNITS = 900;

export interface WaterDrawing {
  at: number;
  /** Its corner, and its size in the sheet's pixels. */
  left: number;
  top: number;
  w: number;
  h: number;
  /** Its first tile on the sheet, and which of its own cells its tiles fill:
   *  [first cell, how many, …], counted along its rows. */
  tile: number;
  runs: readonly number[];
}

/** One stretch of the water, all behind the cast or all in front of it. */
export interface WaterClip {
  front: boolean;
  /** It is gone from then on. */
  until: number | null;
  /** Each drawing is carried and stretched to where the next lies. */
  glides: boolean;
  /** From then on each drawing fades into the next, the last away. */
  meltsFrom: number | null;
  /** At `until` it is as it was then, and goes on from there, for ever. */
  loopsFrom: number | null;
  drawings: readonly WaterDrawing[];
}

/** Water lying on the ground: one picture that is carried whole, always
 *  behind the cast. */
export interface WaterStrip {
  /** Its first row on the sheet, where it begins on the left edge, and its
   *  size, px; `scale` is its own. */
  sy: number;
  w: number;
  h: number;
  scale: number;
  /** Its upper edge, and its way: [ms, its left end, how much of it shows,
   *  how wide it has spread from its middle]. */
  top: number;
  way: readonly (readonly [number, number, number, number])[];
  /** At the end of its way it is as it was then, and goes on, for ever. */
  loopsFrom: number | null;
}

export interface WaterMap {
  /** The sheet's pixels for each unit. */
  scale: number;
  /** A tile's side, px, what is kept over and under it, and how many stand
   *  in a row of the sheet. */
  tile: number;
  margin: number;
  across: number;
  /** The moment of the drawing Reduce motion holds. */
  still: number;
  /** From the lowest up. */
  ground: readonly WaterStrip[];
  clips: readonly WaterClip[];
}

/** When a clip begins, and when its last drawing is there or gone: never,
 *  if it loops. */
export function spanOfClip({ drawings, until, loopsFrom }: WaterClip) {
  const to = loopsFrom === null ? (until ?? drawings.at(-1)!.at) : Infinity;
  return { from: drawings[0].at, to };
}

/** When a strip sets out and when it stops: never, if it loops. */
export function spanOfStrip({ way, loopsFrom }: WaterStrip) {
  return { from: way[0][0], to: loopsFrom === null ? endOf(way) : Infinity };
}

const endOf = (way: WaterStrip["way"]) => way.at(-1)![0];

/** When the first of a water begins and the last ends. */
export function spanOf({ clips, ground }: WaterMap) {
  const spans = [...clips.map(spanOfClip), ...ground.map(spanOfStrip)];
  return {
    from: Math.min(...spans.map(({ from }) => from)),
    to: Math.max(...spans.map(({ to }) => to)),
  };
}

const between = (from: number, to: number, on: number) =>
  from + on * (to - from);

/** Where a strip's left end is at a moment, how much of it shows and how wide
 *  it has spread. */
export function stripAt({ way, loopsFrom }: WaterStrip, played: number) {
  const ms = inFirstRound({ until: endOf(way), loopsFrom }, played);
  const after = way.findIndex(([at]) => at > ms);
  if (after === 0) return { left: way[0][1], share: 0, spread: way[0][3] };
  const [at, left, share, spread] = way[(after < 0 ? way.length : after) - 1];
  if (after < 0) return { left, share, spread };
  const [nextAt, nextLeft, nextShare, nextSpread] = way[after];
  const on = (ms - at) / (nextAt - at);
  return {
    left: between(left, nextLeft, on),
    share: between(share, nextShare, on),
    spread: between(spread, nextSpread, on),
  };
}

/** Which drawing of a clip shows at `ms`, how far on to the next that is
 *  (0 to 1), and how much of the next shows through already. */
export interface WaterMoment {
  drawing: WaterDrawing;
  next?: WaterDrawing;
  on: number;
  melted: number;
}

/** The moment of its first round that what loops is at again at `ms`. */
function inFirstRound(
  { until, loopsFrom }: Pick<WaterClip, "until" | "loopsFrom">,
  ms: number,
) {
  if (loopsFrom === null || until === null || ms < until) return ms;
  return loopsFrom + ((ms - loopsFrom) % (until - loopsFrom));
}

/** What of `clip` shows at `ms`: nothing before it begins or once it is gone. */
export function momentOf(
  clip: WaterClip,
  played: number,
): WaterMoment | undefined {
  const { drawings, until, meltsFrom, loopsFrom } = clip;
  const ms = inFirstRound(clip, played);
  if (ms < drawings[0].at || (until !== null && ms >= until)) return undefined;
  const after = drawings.findIndex(({ at }) => at > ms);
  const i = (after < 0 ? drawings.length : after) - 1;
  const drawing = drawings[i];
  const last = i === drawings.length - 1;
  const next = last
    ? drawings.find(({ at }) => at === loopsFrom)
    : drawings[i + 1];
  const ends = (last ? until : next?.at) ?? undefined;
  const on = ends === undefined ? 0 : (ms - drawing.at) / (ends - drawing.at);
  const melts = meltsFrom !== null && drawing.at >= meltsFrom;
  return { drawing, next, on, melted: melts ? on : 0 };
}

/**
 * Where a clip's canvas lies for a moment of it: its corner, and how much it
 * is stretched each way. A gliding clip's box goes from its drawing's to the
 * next one's, so its front and its crest never jump as the drawings change;
 * any other keeps to the room all its drawings need.
 */
export function placeOf(
  clip: WaterClip,
  { drawing, next, on }: Pick<WaterMoment, "drawing" | "next" | "on">,
) {
  if (!clip.glides || !next) {
    const { left, top } = clip.glides ? drawing : roomOf(clip);
    return { left, top, wide: 1, high: 1 };
  }
  return {
    left: between(drawing.left, next.left, on),
    top: between(drawing.top, next.top, on),
    wide: between(1, next.w / drawing.w, on),
    high: between(1, next.h / drawing.h, on),
  };
}

/** The corner every drawing of a clip lies right of and below. */
const roomOf = ({ drawings }: WaterClip) => ({
  left: Math.min(...drawings.map((d) => d.left)),
  top: Math.min(...drawings.map((d) => d.top)),
});

/** Where a drawing begins on its clip's canvas, in whole pixels. */
export function cornerOf(clip: WaterClip, d: WaterDrawing, scale: number) {
  if (clip.glides) return { x: 0, y: 0 };
  const { left, top } = roomOf(clip);
  return {
    x: Math.round((d.left - left) * scale),
    y: Math.round((d.top - top) * scale),
  };
}

/** How large a clip's canvas is: each of its drawings fits. */
export function canvasSize(clip: WaterClip, scale: number) {
  const ends = clip.drawings.map((d) => {
    const { x, y } = cornerOf(clip, d, scale);
    return [x + d.w, y + d.h] as const;
  });
  return {
    width: Math.max(...ends.map(([right]) => right)),
    height: Math.max(...ends.map(([, foot]) => foot)),
  };
}

/** Where each tile of a drawing lies on the sheet and in the drawing, px. */
export function tilesOf(
  { tile: side, margin, across }: Pick<WaterMap, "tile" | "margin" | "across">,
  { w, tile, runs }: WaterDrawing,
) {
  const cellsAcross = Math.ceil(w / side);
  const tiles: { sx: number; sy: number; x: number; y: number }[] = [];
  for (let r = 0; r < runs.length; r += 2)
    for (let cell = runs[r]; cell < runs[r] + runs[r + 1]; cell++) {
      const nth = tile + tiles.length;
      tiles.push({
        sx: (nth % across) * side,
        sy: Math.floor(nth / across) * (side + 2 * margin) + margin,
        x: (cell % cellsAcross) * side,
        y: Math.floor(cell / cellsAcross) * side,
      });
    }
  return tiles;
}
