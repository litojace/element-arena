/**
 * A Keeper's painted atlas as a file: its numbers as JSON, each canvas in it
 * as a picture beside it. The painters hand over plain data, maps and
 * canvases (boss-*-rig.ts, `keepPrepainted`), each in a shape of its own:
 * this keeps any of them whole.
 */

/** Stands in the JSON where a canvas was: the picture's number. */
interface PictureMark {
  $picture: number;
}
interface MapMark {
  $map: [string, unknown][];
}
const isPicture = (v: object): v is PictureMark => "$picture" in v;
const isMap = (v: object): v is MapMark => "$map" in v;

/** `value` with each canvas replaced by its number, and those canvases. */
export function recordOf(value: unknown) {
  const canvases: HTMLCanvasElement[] = [];
  const write = (v: unknown): unknown => {
    if (typeof v === "function")
      throw new Error("keeper art: a function can't be kept in a file");
    if (typeof v !== "object" || v === null) return v;
    if (v instanceof HTMLCanvasElement) {
      const known = canvases.indexOf(v);
      return {
        $picture: known < 0 ? canvases.push(v) - 1 : known,
      } satisfies PictureMark;
    }
    if (Array.isArray(v)) return v.map(write);
    if (v instanceof Map)
      return { $map: [...v].map(([k, x]) => [String(k), write(x)]) };
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, write(x)]));
  };
  return { record: write(value), canvases };
}

/** The value `record` was made of, drawn on `canvases`. */
export function valueOf(
  record: unknown,
  canvases: readonly HTMLCanvasElement[],
): unknown {
  if (typeof record !== "object" || record === null) return record;
  if (Array.isArray(record)) return record.map((v) => valueOf(v, canvases));
  if (isPicture(record)) {
    const canvas = canvases[record.$picture];
    if (!canvas)
      throw new Error(`keeper art: no picture ${record.$picture} for its data`);
    return canvas;
  }
  if (isMap(record))
    return new Map(record.$map.map(([k, v]) => [k, valueOf(v, canvases)]));
  return Object.fromEntries(
    Object.entries(record).map(([k, v]) => [k, valueOf(v, canvases)]),
  );
}
