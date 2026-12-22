/**
 * The Keepers' painted sheets (docs/den-keepers.md, "Painted once"): their
 * addresses, their parts' boxes, and a part as a box showing its place on
 * the sheet. A picture is downloaded and decoded once, then kept.
 */
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";
import { bodiesOf, type BodyId } from "./who";
import type { KeeperSheet, PaintedPart } from "./parts";
import { KEEPER_SIZE } from "./size";
import { SHEETS } from "./painted/sheets";

const urls = import.meta.glob<string>("./painted/keeper-*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
const urlOf = (id: BodyId) => urls[`./painted/keeper-${id}.webp`];
const sheets: Record<BodyId, KeeperSheet> = SHEETS;

const held = new Map<BodyId, Promise<unknown>>();
/** A sheet downloaded and decoded; one that failed is asked for again. */
export function sheetReady(id: BodyId): Promise<unknown> {
  let ready = held.get(id);
  if (!ready) {
    const picture = new Image();
    picture.src = urlOf(id);
    ready = picture.decode().then(
      () => picture,
      () => {
        held.delete(id);
        throw new Error(`den keepers: sheet ${id} didn't load`);
      },
    );
    held.set(id, ready);
  }
  return ready;
}

/** The sheets these Keepers need, ahead of the Lobby (accounts.ts warmLobby). */
export const preloadKeepers = (keepers: readonly RaidBossId[]) =>
  Promise.allSettled(keepers.flatMap(bodiesOf).map(sheetReady));

function partOf(id: BodyId, name: string): PaintedPart {
  const part = sheets[id].parts.find((p) => p.name === name);
  if (!part) throw new Error(`den keepers: sheet ${id} has no part ${name}`);
  return part;
}

/** Where a part is painted, from the feet, units. */
export const boxOf = (id: BodyId, name: string) => {
  const { x, y, w, h } = partOf(id, name);
  return { x, y, w, h };
};

/** How many pictures a strip has, and how far apart. */
export const stripFrames = (id: BodyId, name: string) => {
  const { frames = 1, w } = partOf(id, name);
  return { frames, w };
};

type Pivot = readonly [number, number];
/** A pivot from the feet, as a transform origin. */
export const pivotAt = ([x, y]: Pivot = [0, 0]) =>
  `${x * KEEPER_SIZE}px ${y * KEEPER_SIZE}px`;
/** Where a part turns, from the feet, units: its pivot, or its own middle. */
export function turnsAt(id: BodyId, name: string, pivot?: Pivot): Pivot {
  if (pivot) return [pivot[0] * KEEPER_SIZE, pivot[1] * KEEPER_SIZE];
  const { x, y, w, h } = partOf(id, name);
  return [x + w / 2, y + h / 2];
}
/** Where a part turns, from the feet, as a transform origin. */
export const originOf = (...part: Parameters<typeof turnsAt>) =>
  turnsAt(...part)
    .map((v) => `${v}px`)
    .join(" ");

/**
 * One part as markup, in drawing units round the feet; it turns about
 * `pivot` (from the feet), or its own middle. A strip shows its first
 * picture through a window of its size; `.dk-strip` slides under it. What
 * lies `over` it is drawn on it and goes with it.
 */
export function partMarkup(
  id: BodyId,
  name: string,
  {
    cls = "",
    pivot,
    over = [],
  }: { cls?: string; pivot?: Pivot; over?: readonly string[] } = {},
) {
  const p = partOf(id, name),
    { w, h } = sheets[id];
  const origin = pivot
    ? `transform-origin:${pivot[0] * KEEPER_SIZE - p.x}px ${pivot[1] * KEEPER_SIZE - p.y}px;`
    : "";
  const picture = ({ u, v }: PaintedPart) =>
    `background:url(${urlOf(id)}) ${-u}px ${-v}px/${w}px ${h}px no-repeat`;
  const box = (o: PaintedPart, x = 0, y = 0) =>
    `left:${o.x - x}px;top:${o.y - y}px;width:${o.w}px;height:${o.h}px;`;
  if (p.frames)
    return `<i class="dk-part dk-window ${cls}" data-part="${name}" style="${box(p)}${origin}"><i class="dk-strip" data-strip="${name}" style="width:${p.w * p.frames}px;height:${p.h}px;${picture(p)}"></i></i>`;
  const on = over
    .map((lies) => {
      const o = partOf(id, lies);
      return `<i class="dk-part dk-face" data-part="${lies}" style="${box(o, p.x, p.y)}${picture(o)}"></i>`;
    })
    .join("");
  return `<i class="dk-part ${cls}" data-part="${name}" style="${box(p)}${origin}${picture(p)}">${on}</i>`;
}
