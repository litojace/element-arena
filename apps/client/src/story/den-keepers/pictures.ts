/**
 * The Keepers' painted sheets (docs/den-keepers.md, "Painted once"): their
 * addresses, their parts' boxes, and a part as a box showing its place on
 * the sheet. A picture is downloaded and decoded once, then kept.
 */
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";
import type { KeeperSheet, PaintedPart } from "./parts";
import { KEEPER_SIZE } from "./size";
import { SHEETS } from "./painted/sheets";

const urls = import.meta.glob<string>("./painted/keeper-*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
const urlOf = (id: RaidBossId) => urls[`./painted/keeper-${id}.webp`];
const sheets: Record<RaidBossId, KeeperSheet> = SHEETS;

const held = new Map<RaidBossId, Promise<unknown>>();
/** A sheet downloaded and decoded; one that failed is asked for again. */
export function sheetReady(id: RaidBossId): Promise<unknown> {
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
export const preloadKeepers = (ids: readonly RaidBossId[]) =>
  Promise.allSettled(ids.map(sheetReady));

function partOf(id: RaidBossId, name: string): PaintedPart {
  const part = sheets[id].parts.find((p) => p.name === name);
  if (!part) throw new Error(`den keepers: sheet ${id} has no part ${name}`);
  return part;
}

/** How many pictures a strip has, and how far apart. */
export const stripFrames = (id: RaidBossId, name: string) => {
  const { frames = 1, w } = partOf(id, name);
  return { frames, w };
};

/**
 * One part as markup, in drawing units round the feet; it turns about
 * `pivot` (from the feet), or its own middle. A strip shows its first
 * picture through a window of its size; `.dk-strip` slides under it.
 */
export function partMarkup(
  id: RaidBossId,
  name: string,
  cls: string,
  pivot?: readonly [number, number],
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
