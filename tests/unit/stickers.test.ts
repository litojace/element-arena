import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { creatureLayers } from "../../apps/client/src/creature-design";
import {
  STICKER_PACKS,
  keptQuick,
  saidQuick,
  stickerById,
  stickersOwned,
} from "../../packages/shared/src/stickers";
import {
  CHAT_EMOTES,
  quickKind,
  quickText,
} from "../../packages/shared/src/chat";
import { PLAZA_EMOTES } from "../../packages/shared/src/plaza";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { cosmeticTier } from "../../packages/shared/src/cosmetic-tier";
import { OwnedMemory } from "../../apps/server/src/owned-memory";
import { StickerOwners } from "../../apps/server/src/sticker-owners";
import {
  PAINTED_DIR,
  inputsHash,
} from "../../scripts/sticker-paint/inputs.mjs";
import { championHashes } from "../../scripts/sticker-paint/champion-art";
import {
  keeperHashes,
  keeperPages,
} from "../../scripts/sticker-paint/keeper-art";
import { ACHIEVEMENT_MILESTONES } from "../../packages/shared/src/achievements/catalogue";
import { ACHIEVEMENT_ITEMS } from "../../packages/shared/src/achievements/items";
import {
  BOSSES_2_0,
  designNamesInUse,
} from "../../apps/client/src/boss-redesign/in-use";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import {
  STICKER_ART,
  championDrawings,
  championsShown,
  keeperPlacements,
  keepersShown,
} from "../../apps/client/src/story/stickers/paint/sticker-art";

// Story mode's comic stickers (docs/story-stickers.md).
const stickers = STICKER_PACKS.flatMap((p) => p.stickers);

describe("the catalogue", () => {
  it("has ids a kept friend message can hold, each once, none a preset's", () => {
    const ids = stickers.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      // arena_chat_dms.quick holds 24 characters.
      expect(id.length, id).toBeLessThanOrEqual(24);
      expect(quickKind(id as never), id).toBeNull();
    }
  });

  it("stands in with an emote both a battle and the Plaza show", () => {
    for (const { id, standIn } of stickers) {
      expect(CHAT_EMOTES, id).toHaveProperty(standIn);
      expect(PLAZA_EMOTES as readonly string[], id).toContain(
        quickText(standIn),
      );
    }
  });

  it("comes with each chapter's first star chest", () => {
    for (const chapter of STORY_CHAPTERS) {
      const pack = STICKER_PACKS.find((p) => p.chapter === chapter.id)!;
      const items = chapter.chests[0]!.reward.items ?? [];
      expect(
        items.map((i) => i.id),
        chapter.id,
      ).toContain(pack.item);
    }
    for (const { item } of STICKER_PACKS)
      expect(cosmeticTier(item), item).toBe("rare");
  });

  it("gives a pack that has no chapter at an achievement milestone", () => {
    const given = ACHIEVEMENT_MILESTONES.flatMap((m) =>
      m.item?.slot === "stickers" ? [m.item.id] : [],
    );
    const apart = STICKER_PACKS.filter((p) => !p.chapter);
    expect(apart.map((p) => p.item)).toEqual(given);
    for (const { item, name } of apart) {
      const row = ACHIEVEMENT_ITEMS.find((i) => i.id === item);
      expect(row, item).toMatchObject({ slot: "stickers", name, drawn: true });
    }
  });

  it("names every pack in English as its data does", () => {
    const en = MESSAGES.en as Record<string, string>;
    for (const p of STICKER_PACKS) {
      expect(en[`storystickers.pack.${p.item}`]).toBe(p.name);
      expect(en[`storystickers.pack.${p.item}.text`]).toBe(p.description);
    }
    for (const { id } of stickers)
      expect(en, id).toHaveProperty([`storystickers.face.${id}`]);
  });

  it("calls a pack by its place's name in the player's own language", () => {
    const places = STICKER_PACKS.map((p) => p.name.replace(/ stickers$/, ""));
    for (const [lang, lines] of Object.entries(MESSAGES)) {
      if (lang === "en") continue;
      for (const { item } of STICKER_PACKS) {
        const name = (lines as Record<string, string>)[
          `storystickers.pack.${item}`
        ]!;
        for (const place of places)
          expect(name, `${lang} ${item}`).not.toContain(place);
      }
    }
  });

  it("gives a player the stickers of the packs they own, and no others", () => {
    expect(stickersOwned(["galaxy-aura", "stickers-c2"])).toEqual(
      STICKER_PACKS[1]!.stickers,
    );
    expect(stickersOwned([])).toEqual([]);
    expect(stickerById("c1-hmph")?.pack.item).toBe("stickers-c1");
    for (const id of ["hmph", "toString", undefined, 3])
      expect(stickerById(id)).toBeNull();
  });

  it("keeps a sticker or a preset as one id, and reads it back", () => {
    for (const said of [
      { quick: "cool", sticker: "c1-hmph" },
      { quick: "gg" },
    ] as const)
      expect(saidQuick(keptQuick(said))).toEqual(said);
  });
});

describe("the pictures", () => {
  it("are of the drawings as they are now", () => {
    const noted = JSON.parse(readFileSync(PAINTED_DIR + "inputs.json", "utf8"));
    expect(
      noted.inputs,
      "A sticker's drawing changed: paint again with `npx playwright test --config scripts/sticker-paint/playwright.config.ts` and commit story/stickers/painted/",
    ).toBe(inputsHash());
  });

  // Duskveil waves on one: its raised sleeve was drawn anew, and the sticker
  // kept the old one unnoticed.
  it("remember a champion's raised arms too", () => {
    const raised = creatureLayers(
      "duskveil",
      "down",
      "happy",
      null,
      false,
      "raised",
    ).layers.armR;
    const sleeve = /<path d="([^"]+)"/.exec(raised)![1]!,
      resting = creatureLayers("duskveil", "down", "happy").layers.armR;
    expect(resting).not.toContain(sleeve);
    expect(championDrawings().duskveil).toContain(sleeve);
  });

  it("show every champion as it is drawn now", () => {
    const { champions } = JSON.parse(
        readFileSync(PAINTED_DIR + "inputs.json", "utf8"),
      ),
      now = championHashes(championDrawings());
    const redrawn = [...championsShown()]
      .filter(([id]) => champions[id] !== now[id])
      .map(([id, { stickers }]) => `${id} (${stickers.join(", ")})`);
    expect(
      redrawn,
      'These champions were redrawn: place each sticker\'s face again (story/stickers/paint/sticker-art.ts; docs/story-stickers.md, "When a champion is redrawn"), paint with `npx playwright test --config scripts/sticker-paint/playwright.config.ts`, look at the pictures, and commit story/stickers/painted/',
    ).toEqual([]);
    expect(Object.keys(champions).sort()).toEqual(Object.keys(now).sort());
  });

  it("show every Keeper as its raid draws it now", () => {
    const { keepers } = JSON.parse(
        readFileSync(PAINTED_DIR + "inputs.json", "utf8"),
      ),
      now = keeperHashes(keeperPlacements(), designNamesInUse());
    const redrawn = [...keepersShown()]
      .filter(([id]) => keepers[id] !== now[id])
      .map(([id, stickers]) => `${id} (${stickers.join(", ")})`);
    expect(
      redrawn,
      "These Keepers were redrawn: look whether each sticker's pose still fits (story/stickers/paint/sticker-art.ts), paint with `npx playwright test --config scripts/sticker-paint/playwright.config.ts`, look at the pictures, and commit story/stickers/painted/",
    ).toEqual([]);
    expect(Object.keys(keepers).sort()).toEqual(Object.keys(now).sort());
  });

  // It once took a boss's first page, a retired design's: a Keeper redrawn in
  // the design players see went unnoticed.
  it("watch each Keeper in the design the game draws, not a retired one", () => {
    for (const keeper of keepersShown().keys())
      for (const page of keeperPages(keeper, designNamesInUse()))
        expect(page.design, keeper).toBe(BOSSES_2_0[page.boss].name);
  });

  // The painter runs in Playwright, without Vite: client code there stopped it
  // from starting, and no unit test noticed.
  it("have a painter that loads none of the client's own code", () => {
    const dir = new URL("../../scripts/sticker-paint/", import.meta.url);
    const loads = readdirSync(dir)
      .filter((f) => /\.(ts|mjs)$/.test(f))
      .filter((f) =>
        /^(import|export) (?!type\b)[^;]*?from "[^"]*apps\/client\//m.test(
          readFileSync(new URL(f, dir), "utf8"),
        ),
      );
    expect(loads).toEqual([]);
  });

  it("are never drawn by the game itself", () => {
    const src = new URL("../../apps/client/src/", import.meta.url).pathname;
    const loads = readdirSync(src, { recursive: true })
      .map(String)
      // The story's painters share its figures; only the scripts run them.
      .filter((f) => f.endsWith(".ts") && !/^story\/.*\/paint\//.test(f))
      .filter((f) => {
        const text = readFileSync(src + f, "utf8");
        return (
          /(from|import\()\s*["'][^"']*stickers\/paint\//.test(text) ||
          (f.startsWith("story/stickers/") &&
            /(from|import\()\s*["']\.\/paint\//.test(text))
        );
      });
    expect(loads).toEqual([]);
  });

  it("are one for each sticker, and nothing else", () => {
    const files = readdirSync(PAINTED_DIR).filter((f) => f.endsWith(".webp"));
    const ids = stickers.map((s) => s.id).sort();
    expect(files.sort()).toEqual(ids.map((id) => `${id}.webp`));
    expect(Object.keys(STICKER_ART).sort()).toEqual(ids);
  });
});

describe("who owns a sticker, on the server", () => {
  function owners(ownedBy: (id: string) => Promise<string[]>) {
    let now = 0;
    const failed: string[] = [];
    const store = new StickerOwners(
      new OwnedMemory({
        ownedBy,
        failed: (e) => failed.push(e),
        now: () => now,
      }),
    );
    return { store, failed, tick: (ms: number) => (now += ms) };
  }

  it("asks once for an owned pack, and again in a while for one that isn't", async () => {
    let asked = 0;
    let packs: string[] = ["stickers-c1"];
    const { store, tick } = owners(async () => (asked++, packs));
    expect(await store.owns("ana", "c1-nap")).toBe(true);
    expect(await store.owns("ana", "c1-hmph")).toBe(true);
    expect(await store.owns("ana", "c2-oops")).toBe(false);
    expect(asked).toBe(1);
    // A chest opened meanwhile gives its pack within a few seconds.
    packs = ["stickers-c1", "stickers-c2"];
    tick(5000);
    expect(await store.owns("ana", "c2-oops")).toBe(true);
    expect(asked).toBe(2);
  });

  it("answers a second tap with the first one's answer", async () => {
    const { store } = owners(
      () => new Promise((r) => setTimeout(() => r(["stickers-c1"]), 20)),
    );
    expect(
      await Promise.all([
        store.owns("ana", "c1-nap"),
        store.owns("ana", "c1-hmph"),
      ]),
    ).toEqual([true, true]);
  });

  it("refuses an unknown sticker without asking, and a silent database", async () => {
    let asked = 0;
    const { store, failed } = owners(async () => {
      asked++;
      throw new Error("no such function");
    });
    expect(await store.owns("ana", "c99-nope")).toBe(false);
    expect(asked).toBe(0);
    expect(await store.owns("ana", "c1-nap")).toBe(false);
    expect(failed).toEqual(["no such function"]);
  });
});
