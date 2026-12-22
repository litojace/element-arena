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

/** How many pictures a strip has, and how far apart. */
export const stripFrames = (id: BodyId, name: string) => {
  const { frames = 1, w } = partOf(id, name);
  return { frames, w };
};

type Pivot = readonly [number, number];
/** Where a part turns, from the feet: its pivot, or its own middle. */
export function originOf(id: BodyId, name: string, pivot?: Pivot) {
  const { x, y, w, h } = partOf(id, name);
  return pivot
    ? `${pivot[0] * KEEPER_SIZE}px ${pivot[1] * KEEPER_SIZE}px`
    : `${x + w / 2}px ${y + h / 2}px`;
}

/**
 * One part as markup, in drawing units round the feet; it turns about
 * `pivot` (from the feet), or its own middle. A strip shows its first
 * picture through a window of its size; `.dk-strip` slides under it.
 */
export function partMarkup(
  id: BodyId,
  name: string,
  cls: string,
  pivot?: Pivot,
) {
  const p = partOf(id, name),
    { w, h } = sheets[id];
  const origin = pivot
    ? `transform-origin:${pivot[0] * KEEPER_SIZE - p.x}px ${pivot[1] * KEEPER_SIZE - p.y}px;`
    : "";
  const box = `left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px;${origin}`,
    picture = `background:url(${urlOf(id)}) ${-p.u}px ${-p.v}px/${w}px ${h}px no-repeat`;
  return p.frames
    ? `<i class="dk-part dk-window ${cls}" data-part="${name}" style="${box}"><i class="dk-strip" data-strip="${name}" style="width:${p.w * p.frames}px;height:${p.h}px;${picture}"></i></i>`
    : `<i class="dk-part ${cls}" data-part="${name}" style="${box}${picture}"></i>`;
}
