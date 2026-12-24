import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  LOOKS_WAIT_MS,
  createNewItems,
  type NewItemsChange,
} from "../../apps/client/src/new-marks/new-items";
import {
  denItem,
  inWardrobe,
  itemPlace,
  titleItem,
} from "../../apps/client/src/new-marks/item-place";
import { DEN_IDS } from "../../packages/shared/src/lobby-dens";
import { STICKER_PACKS } from "../../packages/shared/src/stickers";
import {
  itemMark,
  newFirst,
  quietMark,
} from "../../apps/client/src/new-marks/marks";
import { CHAMPION_SKINS, LOOK_ITEMS } from "../../packages/shared/src/shop";
import { RAID_REWARDS } from "../../packages/shared/src/raid";
import { REWARD_ITEMS } from "../../packages/shared/src/journey";
import { PET_SKIN_BY_ID } from "../../packages/shared/src/pets";
import { itemsSeenSchema } from "../../packages/shared/src/new-marks";

// The NEW marks on the device (docs/new-marks.md): a
// mark goes at the tap and never comes back wrongly, whatever the network
// does. `server` is the account's list, shared by every device below.
let server: Set<string>, posts: string[][], offline: boolean;
let held: (() => void) | null, hold: boolean;
let kept: Map<string, string>;

const storage = () => ({
  getItem: (k: string) => kept.get(k) ?? null,
  setItem: (k: string, v: string) => void kept.set(k, v),
  removeItem: (k: string) => void kept.delete(k),
});
const answer = async () => {
  if (offline) throw new Error("offline");
  const list = [...server];
  if (hold) await new Promise<void>((resolve) => (held = resolve));
  return list;
};
const device = () =>
  createNewItems({
    api: {
      list: answer,
      seen: async (items) => {
        posts.push(items);
        if (offline) throw new Error("offline");
        for (const id of items) server.delete(id);
        return answer();
      },
    },
    shows: (id) => id !== "from-a-newer-build",
    storage: storage(),
  });
const ids = (d: ReturnType<typeof device>) => [...d.ids()].sort();
const settle = () => vi.advanceTimersByTimeAsync(0);

beforeEach(() => {
  vi.useFakeTimers();
  server = new Set(["aura", "frame", "from-a-newer-build"]);
  posts = [];
  offline = hold = false;
  held = null;
  kept = new Map();
});
afterEach(() => vi.useRealTimers());

it("lists what is new, but nothing this build can't show", async () => {
  const d = device();
  d.setAccount("me");
  await settle();
  expect(ids(d)).toEqual(["aura", "frame"]);
});

it("clears a mark at the tap and sends the taps together", async () => {
  const d = device();
  const why: NewItemsChange[] = [];
  d.setAccount("me");
  await settle();
  d.onChange((w) => why.push(w));
  d.looked(["aura"]);
  expect(ids(d)).toEqual(["frame"]);
  d.looked(["frame"]);
  d.looked(["frame"]);
  expect(posts).toEqual([]);
  await vi.advanceTimersByTimeAsync(LOOKS_WAIT_MS);
  expect(posts).toEqual([["aura", "frame"]]);
  expect(why).toEqual(["looked", "looked"]);
  expect(kept.size).toBe(0);
});

it("sends nothing for an item that isn't new", async () => {
  const d = device();
  d.setAccount("me");
  await settle();
  d.looked(["old-hat"]);
  await vi.advanceTimersByTimeAsync(LOOKS_WAIT_MS * 2);
  expect(posts).toEqual([]);
});

it("keeps a look the server never got, across a reload, until it has it", async () => {
  const d = device();
  d.setAccount("me");
  await settle();
  offline = true;
  d.looked(["aura"]);
  await vi.advanceTimersByTimeAsync(LOOKS_WAIT_MS);
  expect(posts).toHaveLength(1);
  expect(ids(d)).toEqual(["frame"]);
  // The app opens again, the network back: the mark doesn't return.
  offline = false;
  const again = device();
  const seen: string[][] = [];
  again.onChange(() => seen.push(ids(again)));
  again.setAccount("me");
  await settle();
  expect(seen).toEqual([["frame"]]);
  expect(posts.at(-1)).toEqual(["aura"]);
  expect(server.has("aura")).toBe(false);
  expect(kept.size).toBe(0);
});

it("is the same on a second device", async () => {
  const phone = device();
  phone.setAccount("me");
  await settle();
  phone.looked(["aura"]);
  await vi.advanceTimersByTimeAsync(LOOKS_WAIT_MS);
  kept = new Map();
  const tablet = device();
  tablet.setAccount("me");
  await settle();
  expect(ids(tablet)).toEqual(["frame"]);
});

it("doesn't let an answer asked before the tap bring the mark back", async () => {
  const d = device();
  d.setAccount("me");
  await settle();
  hold = true;
  void d.reload();
  await settle();
  d.looked(["aura"]);
  hold = false;
  held!();
  await settle();
  expect(ids(d)).toEqual(["frame"]);
  await vi.advanceTimersByTimeAsync(LOOKS_WAIT_MS);
  expect(ids(d)).toEqual(["frame"]);
  expect(server.has("aura")).toBe(false);
});

it("takes an item worn from a reward before the list has it", async () => {
  const d = device();
  d.setAccount("me");
  await settle();
  server.add("prize");
  d.looked(["prize"], true);
  await d.reload();
  expect(ids(d)).toEqual(["aura", "frame"]);
  expect(server.has("prize")).toBe(false);
});

it("sends what waits as the app goes to the background", async () => {
  const d = device();
  d.setAccount("me");
  await settle();
  d.looked(["aura"]);
  d.flush();
  await settle();
  expect(posts).toEqual([["aura"]]);
});

it("never shows or sends one player's looks as another's", async () => {
  const d = device();
  d.setAccount("me");
  await settle();
  offline = true;
  d.looked(["aura"]);
  d.setAccount(null);
  expect(ids(d)).toEqual([]);
  offline = false;
  posts = [];
  d.setAccount("you");
  await settle();
  expect(posts).toEqual([]);
  expect(ids(d)).toEqual(["aura", "frame"]);
});

it("knows the place of every item the Wardrobe holds, and sends its id", () => {
  const all = [
    ...CHAMPION_SKINS,
    ...LOOK_ITEMS,
    ...REWARD_ITEMS,
    ...RAID_REWARDS.filter((r) => (r.slot as string) !== "title"),
  ].filter((i) => (i as { slot?: string }).slot !== "skin");
  const lost = [...all.map((i) => i.id), ...Object.keys(PET_SKIN_BY_ID)].filter(
    (id) =>
      !itemPlace(id) || !itemsSeenSchema.safeParse({ items: [id] }).success,
  );
  expect(lost).toEqual([]);
});

it("knows titles, dens and sticker packs, none of them the Wardrobe's", () => {
  const others = [
    [titleItem("9310b33f-bce0-45c2-b73c-d83aa0545e75"), "titles"],
    ...DEN_IDS.map((id) => [denItem(id), "dens"]),
    ...STICKER_PACKS.map((p) => [p.item, "stickers"]),
  ];
  for (const [id, picker] of others) {
    const place = itemPlace(id)!;
    expect(place.picker, id).toBe(picker);
    expect(inWardrobe(place), id).toBe(false);
    expect(itemsSeenSchema.safeParse({ items: [id] }).success, id).toBe(true);
  }
  expect(inWardrobe(itemPlace("galaxy-aura")!)).toBe(true);
  expect(itemPlace("den-from-a-newer-build")).toBeUndefined();
});

it("marks the item, the way to it, and puts it first until the screen closes", () => {
  const led = new Set(["galaxy-aura"]);
  const aura = (p: ReturnType<typeof itemPlace>) =>
    p?.picker === "wardrobe" && p.slot === "aura";
  const on = { fresh: led, led };
  const tapped = { fresh: new Set<string>(), led };
  expect(itemMark(on, "galaxy-aura")).toContain("item-new");
  expect(itemMark(on, "galaxy-aura")).not.toContain("is-gone");
  expect(itemMark(on, "candy-aura")).toBe("");
  expect(quietMark(on, aura)).toContain("way-new");
  expect(quietMark(on, (p) => p.picker === "pets")).toBe("");
  // Tapped: unseen but in place, so it fades; the item stays where it was.
  expect(itemMark(tapped, "galaxy-aura")).toContain("is-gone");
  expect(quietMark(tapped, aura)).toContain("is-gone");
  const items = [{ id: "candy-aura" }, { id: "galaxy-aura" }];
  for (const d of [on, tapped])
    expect(newFirst(items, d).map((i) => i.id)).toEqual([
      "galaxy-aura",
      "candy-aura",
    ]);
  expect(newFirst(items, {})).toEqual(items);
});
