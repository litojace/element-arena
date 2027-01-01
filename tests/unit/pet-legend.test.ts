import { describe, expect, it } from "vitest";
import {
  PET_SKIN_BY_ID,
  PET_SKINS,
  type PetSkin,
} from "../../packages/shared/src/pets";
import {
  petLayers,
  PET_VIEWS,
  type PetView,
} from "../../apps/client/src/pets/pet-art";
import {
  PET_MOVES,
  PetAnimator,
  petMoves,
  topMoveOf,
} from "../../apps/client/src/pets/pet-rig";
import { asVersion1Draws } from "./pet-cast";

// A Legendary's own piece (docs/pets/legendary.md; owner, 14 Dec: "ok
// duyệt hướng đi cho legendary").
const RANK = ["common", "rare", "epic", "legendary", "mythical"] as const;
const rank = (s: PetSkin) => RANK.indexOf(s.rarity);
const legendaries = PET_SKINS.filter((s) => s.rarity === "legendary");
const pieced = legendaries.filter((s) => s.legend);

/**
 * Legendaries still wearing an accessory a lower rarity wears, until their
 * own piece is built (docs/pets/legendary.md, "Still to build"). This list
 * may only shrink.
 */
const STILL_SHARED = new Set<string>([]);

describe("a Legendary's own piece", () => {
  it("is worn by no lower rarity, nor is its accessory", () => {
    for (const s of legendaries) {
      if (!s.accessory || STILL_SHARED.has(s.id)) continue;
      const lower = PET_SKINS.filter(
        (o) => rank(o) < rank(s) && o.accessory === s.accessory,
      );
      expect(
        lower.map((o) => o.id),
        `${s.id} shares ${s.accessory}`,
      ).toEqual([]);
    }
    for (const id of STILL_SHARED)
      expect(PET_SKIN_BY_ID[id]?.rarity, id).toBe("legendary");
  });

  it("each piece is one Legendary's", () => {
    const pieces = PET_SKINS.filter((s) => s.legend).map(
      (s) => s.legend!.piece,
    );
    expect(new Set(pieces).size).toBe(pieces.length);
    for (const s of PET_SKINS.filter((s) => s.legend))
      expect(s.rarity, s.id).toBe("legendary");
  });

  it("is drawn in every view, its moving part on its own layer", () => {
    for (const s of pieced)
      for (const view of PET_VIEWS) {
        // From behind a Shellkin's head is under its shell, and what it
        // wears on its head with it.
        if (
          s.species === "shellkin" &&
          s.legend!.piece === "lure-crown" &&
          (view === "back" || view === "back3q")
        )
          continue;
        const top = petLayers(s, "t", view)
          .layers.filter(([n]) => n === "accTop")
          .map(([, svg]) => svg)
          .join("");
        expect(top.length, `${s.id} ${view}`).toBeGreaterThan(200);
      }
  });

  it("moves on its own: a pin sways, wings flutter, a pennant waves", () => {
    for (const s of pieced) {
      expect(topMoveOf(s), s.id).toBeDefined();
      const a = new PetAnimator(s, 1);
      a.reset(false, "front");
      const seen = new Set<string>();
      for (const t of [0.3, 0.9, 1.5, 2.1])
        for (let i = 0; i < 3; i++) {
          a.step({
            dt: 1 / 60,
            t: t + i / 60,
            speed: 0,
            flip: false,
            airborne: false,
            trick: null,
            trickP: 0,
          });
          const j = a.pose.accTop;
          seen.add([j.r, j.sx, j.sy].map((v) => v.toFixed(3)).join(","));
        }
      expect(seen.size, s.id).toBeGreaterThan(2);
    }
  });

  it("Sky Paladin's wings sit by depth: behind its quills from behind, its far wing behind its head three-quarters on", () => {
    asVersion1Draws();
    const paladin = PET_SKIN_BY_ID["pet-quillpup-paladin"]!;
    const order = (view: PetView) =>
      petLayers(paladin, "t", view).layers.map(([n]) => n);
    for (const view of ["back", "back3q"] as const) {
      const o = order(view);
      expect(o.indexOf("accTop"), view).toBeLessThan(o.indexOf("quills"));
      expect(o.lastIndexOf("accTop"), view).toBe(o.indexOf("accTop"));
    }
    const q = order("front3q");
    expect(q.indexOf("accTop")).toBeLessThan(q.indexOf("head"));
    expect(q.lastIndexOf("accTop")).toBeGreaterThan(q.indexOf("head"));
    const f = order("front");
    expect(f.indexOf("accTop")).toBeGreaterThan(f.indexOf("head"));
  });

  it("Sky Paladin's helm is its own: no Rare or Epic wears it", () => {
    const paladin = PET_SKIN_BY_ID["pet-quillpup-paladin"]!;
    expect(paladin.accessory).toBe("paladin-helm");
    expect(
      PET_SKINS.filter((s) => s.accessory === "paladin-helm").map((s) => s.id),
    ).toEqual(["pet-quillpup-paladin"]);
  });

  it("a helm hides a Quillpup's hairline: no jags round the helm's edge", () => {
    asVersion1Draws();
    // (LEAD's review, 14 Dec: the hairline's jags round Sky Paladin's helm
    // read as a broken eggshell.) Its spiky cap is drawn under a clip named
    // for it (pet-bodies.ts quillCap); under a helm there is none.
    const cap = (id: string, view: PetView) =>
      petLayers(PET_SKIN_BY_ID[id]!, "t", view)
        .layers.map(([, svg]) => svg)
        .join("")
        .includes(`-cap-${view}`);
    for (const view of ["front", "front3q", "side"] as const) {
      expect(cap("pet-quillpup-classic", view), view).toBe(true);
      for (const id of [
        "pet-quillpup-paladin",
        "pet-quillpup-knight",
        "pet-quillpup-frostknight",
      ])
        expect(cap(id, view), `${id} ${view}`).toBe(false);
    }
  });

  it("flaunts its piece: first in its taps, among its waiting moves, its piece moving bigger", () => {
    for (const s of pieced) {
      const moves = petMoves(s);
      expect(moves.tap[0], s.id).toBe("flaunt");
      expect(moves.show, s.id).toContain("flaunt");
      expect(moves.greet, s.id).toBe(PET_MOVES[s.species].greet);
      expect(moves.power, s.id).toBe(PET_MOVES[s.species].power);
      // Its piece's move, midway through a flaunt against standing.
      const swing = (trick: "flaunt" | null) => {
        const a = new PetAnimator(s, 1);
        a.reset(false, "front");
        let most = 0;
        for (let t = 0.6; t < 1.2; t += 1 / 60) {
          a.step({
            dt: 1 / 60,
            t,
            speed: 0,
            flip: false,
            airborne: false,
            trick,
            trickP: trick ? 0.5 : 0,
          });
          const j = a.pose.accTop;
          most = Math.max(
            most,
            Math.abs(j.r) +
              Math.abs(j.y) / 10 +
              Math.abs(j.sx - 1) +
              Math.abs(j.sy - 1),
          );
        }
        return most;
      };
      expect(swing("flaunt"), s.id).toBeGreaterThan(swing(null) * 2);
    }
  });
});
