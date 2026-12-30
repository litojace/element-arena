import { describe, expect, it } from "vitest";
import { PET_SKIN_BY_ID } from "../../packages/shared/src/pets";
import {
  BUNDLE_BY_ID,
  LOOK_ITEMS,
  type Economy,
} from "../../packages/shared/src/shop";
import {
  boughtMarkup,
  LABELED_PIECES,
  type BoughtMoment,
} from "../../apps/client/src/screens/bought/bought-view";
import {
  boughtItems,
  petMoment,
  shopMoment,
} from "../../apps/client/src/screens/bought/shop-moments";
import {
  fitView,
  type FitData,
} from "../../apps/client/src/screens/fitting-room-view";

// "It's yours!" (screens/bought/): what the popup says and shows of a
// purchase, for any item the Shop sells, from the shared data alone.
const data: FitData = {
  economy: {
    balance: 2000,
    newPricesFrom: "2026-01-01T00:00:00.000Z",
    owned: [],
    picks: { day: "2026-10-17", items: [] },
    looks: { voltkit: { skin: "voltkit-midnight", stage: 1 } },
    awakening: {},
  } as unknown as Economy,
  progress: null,
  look: {},
};
const view = fitView("shop", "voltkit");
const count = (html: string, part: string) => html.split(part).length - 1;

describe("the bought popup", () => {
  it("names a skin's champion and stands that champion on the stage", () => {
    const m = shopMoment(["cindrake-blue-flame"], view, data);
    expect(m.name).toBe("Blue Flame");
    expect(m.note).toContain("Cindrake");
    expect(m.stage.art).toContain('data-preview-champion="cindrake"');
    expect(m.stage.art).toContain('data-preview-skin="cindrake-blue-flame"');
    expect(m.pieces).toEqual([]);
  });

  it("shows only what was bought, not what else was tried on", () => {
    const tried = {
      ...view,
      tryOn: { aura: "candy-aura", champion: "voltkit-snowcap" },
    };
    const { art } = shopMoment(["galaxy-aura"], tried, data).stage;
    expect(art).toContain("galaxy-aura");
    expect(art).not.toContain("candy-aura");
    expect(art).not.toContain("voltkit-snowcap");
  });

  it("plays a lone entrance or victory, on a wider stage", () => {
    for (const slot of ["entrance", "victory"]) {
      const { stage } = shopMoment([`galaxy-${slot}`], view, data);
      expect(stage.art).toContain(`data-preview-action="${slot}"`);
      expect(stage.wide).toBe(true);
    }
    const set = shopMoment(["galaxy-set"], view, data);
    expect(set.stage.art).toContain('data-preview-action="idle"');
    expect(set.stage.wide).toBe(false);
  });

  it("has every piece of a set and of a cart in view, each once", () => {
    const set = shopMoment(["galaxy-set"], view, data);
    expect(set.pieces).toHaveLength(BUNDLE_BY_ID["galaxy-set"].items.length);
    const cart = ["cindrake-blue-flame", "galaxy-set"];
    expect(boughtItems([...cart, "galaxy-aura"])).toHaveLength(5);
    const bought = shopMoment(cart, view, data);
    expect(bought.pieces).toHaveLength(5);
    expect(bought.note).toContain("Blue Flame");
    expect(count(boughtMarkup(bought), "<small>")).toBe(LABELED_PIECES);
  });

  it("lays a full-roster set out as three rows without captions", () => {
    const moment = shopMoment(["hon-viet-skins"], view, data);
    const html = boughtMarkup(moment);
    expect(moment.failed(7)).toContain("7 of 18");
    expect(moment.failed(0)).toContain("yours for good");
    expect(count(html, 'class="bought-piece"')).toBe(18);
    expect(html).toContain('class="bought-pieces is-wall" style="--columns:6"');
    expect(html).not.toContain("<small>");
    // It dresses every champion, and says so before the press.
    expect(html).toContain("Wear on all 18");
    expect(html).not.toContain("Equip all");
  });

  it("can be drawn for every look piece the Shop sells", () => {
    for (const { id } of LOOK_ITEMS) {
      const html = boughtMarkup(shopMoment([id], view, data));
      expect(html, id).toContain("data-bought-wear");
      expect(html, id).toMatch(/id="bought-name">[^<]+</);
      expect(html, id).toContain("data-rarity=");
    }
  });

  it("offers a pet's skin to wear only once the pet is adopted", () => {
    const skin = PET_SKIN_BY_ID["pet-sproutling-grove"];
    expect(boughtMarkup(petMoment(skin, true))).toContain("data-bought-wear");
    const asleep = petMoment(skin, false);
    expect(asleep.note).toContain("Wake Sproutling");
    const html = boughtMarkup(asleep);
    expect(html).not.toContain("data-bought-wear");
    expect(count(html, "data-bought-later")).toBe(2); // the × and Got it
  });

  it("wears a skin, and equips what nobody wears", () => {
    const button = (...ids: string[]) => shopMoment(ids, view, data).wear;
    expect(button("cindrake-blue-flame")).toBe("Wear it now");
    for (const slot of ["aura", "entrance", "victory", "frame"])
      expect(button(`galaxy-${slot}`), slot).toBe("Equip now");
    expect(button("galaxy-set")).toBe("Equip all");
    expect(button("cindrake-blue-flame", "galaxy-set")).toBe("Equip all");
  });

  it("escapes what it is given", () => {
    const m: BoughtMoment = {
      name: "<b>x</b>",
      note: "a & b",
      stage: { style: "", art: "" },
      pieces: [],
      failed: () => "",
    };
    const html = boughtMarkup(m);
    expect(html).not.toContain("<b>x</b>");
    expect(html).toContain("a &amp; b");
  });
});
