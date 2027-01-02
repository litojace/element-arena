import { svgMarkup } from "./svg-markup";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { CHAMPION_SKINS, LOOK_ITEMS } from "../../packages/shared/src/shop";
import {
  SKIN_ART,
  fighterSkillColor,
  isMythicArt,
  wornArt,
} from "../../apps/client/src/skins/skin-art";
import {
  creaturePalette,
  creatureSvg,
  paletteFor,
} from "../../apps/client/src/creature-design";
import { PYRANDA_BASE } from "../../apps/client/src/champion-markings";
import {
  artOrigins,
  holdsUp,
  putAwayKey,
  rigAssets,
  skinSuffix,
  partsFor,
} from "../../apps/client/src/animation/assets";
import {
  DRAWN_ENTRANCES,
  drawCollectionAura,
  drawCollectionVictory,
  playCollectionEntrance,
} from "../../apps/client/src/skins/collection-fx";
import { SIGNATURE_ENTRANCES } from "../../apps/client/src/skins/signature";
import { recorder } from "./fx-recorder";
import {
  raisedDrawingsOf,
  redesignOf,
} from "../../apps/client/src/champion-redesign/registry";
import { drawClassic, drawInUse } from "./classic-cast";
import { allParts, borrowedParts, emptyParts } from "./shown-parts";
import { tailoredSkins } from "../../apps/client/src/skins/tailored/preview";

const ids = Object.keys(CHARACTERS) as CharacterId[];
const DIRS = ["down", "up", "left", "right"] as const;

/** The raised drawings Voltkit's arms have beside their resting ones. */
const RAISED = DIRS.flatMap((dir) =>
  raisedDrawingsOf("voltkit", dir).map((part) => `${dir}-${part}`),
);
it("loads a complete front preview with the same textures used in battle", () => {
  const looks = [
    null,
    ...[1, 2, 3].map((stage) => ({ skin: "voltkit-stormcrown", stage })),
  ];
  for (const look of looks) {
    const all = rigAssets("voltkit", look);
    const front = rigAssets("voltkit", look, ["down"]);
    // Its parts in 4 views (one for what it carries behind its arms, one for
    // a costume's shoulders), and 12 faces: 4 of them from the front. A part with nothing on it has no
    // texture (empty-layers.test.ts).
    // The light of what a Mythical holds has a layer beside its part's
    // (tailored-layers.test.ts counts them).
    const parts = partsFor("voltkit").length,
      empty = emptyParts("voltkit", look),
      lights = (assets: typeof all) =>
        assets.filter(({ key }) => key.includes("~lume-")).length;
    expect(all).toHaveLength(
      parts * 4 +
        12 +
        lights(all) +
        RAISED.length -
        borrowedParts("voltkit", look).length -
        empty.length,
    );
    expect(front).toHaveLength(
      parts +
        4 +
        lights(front) +
        RAISED.filter((key) => key.startsWith("down")).length -
        empty.filter(({ key }) => key.includes("-down-")).length,
    );
    expect(front).toEqual(
      all.filter((asset) => asset.key.startsWith("rig-voltkit-down-")),
    );
  }
});
/** A Graphics stand-in that accepts any chained drawing call. */
const graphics = (): any =>
  new Proxy(
    {},
    { get: (_t, key) => (key === "then" ? undefined : () => graphics()) },
  );

describe("champion skin art", () => {
  afterEach(drawInUse);

  it("has art for exactly the skins in the catalog", () => {
    expect(Object.keys(SKIN_ART).sort()).toEqual(
      CHAMPION_SKINS.map((s) => s.id).sort(),
    );
  });

  it("gives each rarity what the design promises", () => {
    const tailored = new Set(tailoredSkins());
    for (const s of CHAMPION_SKINS) {
      const art = SKIN_ART[s.id];
      const extras = !!(
        art.pattern ||
        art.accessories?.length ||
        art.stageAccessories?.length ||
        // A costume cut for the 2.0 body.
        tailored.has(s.id)
      );
      if (s.rarity === "common")
        expect([extras, !!art.trail, art.skill, art.mythic], s.id).toEqual([
          false,
          false,
          undefined,
          undefined,
        ]);
      if (s.rarity === "rare")
        expect([extras, !!art.trail, art.mythic], s.id).toEqual([
          true,
          true,
          undefined,
        ]);
      if (s.rarity === "epic")
        expect(
          // An animated detail, the new collections' own signature, costume
          // pieces that light up in play (lume layers), or a light a tailored
          // one carries that stays on.
          [
            extras,
            !!art.trail,
            typeof art.skill,
            !!(
              art.detail ||
              art.signature ||
              rigAssets(s.champion, { skin: s.id, stage: 1 }, ["down"]).some(
                (a) =>
                  a.key.includes("~lume-") ||
                  atob(a.url.split(",")[1]).includes("data-glow"),
              ) ||
              creatureSvg(s.champion, "down", undefined, undefined, "normal", {
                skin: s.id,
                stage: 1,
              }).includes('data-light="1"') ||
              creatureSvg(s.champion, "left", undefined, undefined, "normal", {
                skin: s.id,
                stage: 1,
              }).includes('class="soft-glow"')
            ),
            art.mythic,
          ],
          s.id,
        ).toEqual([true, true, "number", true, undefined]);
      // A Mythical's art changes with its Awakening stage: a Void Knight's
      // or a Goldmend's (isMythicArt).
      if (s.rarity === "mythical")
        expect([!!art.trail, typeof art.skill, isMythicArt(art)], s.id).toEqual(
          [true, "number", true],
        );
    }
  });

  // A test for each champion: all in one took 5.2 of its 10 s on a slow
  // runner (25 Dec).
  it.each(ids)(
    "draws every skin of %s in every facing as well-formed SVG with its own palette",
    (champion) => {
      for (const s of CHAMPION_SKINS.filter((s) => s.champion === champion))
        for (const dir of DIRS)
          for (const stage of isMythicArt(SKIN_ART[s.id]) ||
          SKIN_ART[s.id].stageAccessories?.length
            ? [1, 2, 3]
            : [1]) {
            const svg = creatureSvg(
              s.champion,
              dir,
              undefined,
              undefined,
              "normal",
              { skin: s.id, stage },
            );
            expect(svgMarkup(svg), `${s.id} ${dir}`).not.toMatch(
              /NaN|undefined|Infinity/,
            );
            expect(svg).toContain(`="${s.champion}-${dir}-${s.id}-`);
            expect(svg).toContain(
              `stroke="${paletteFor(s.champion, { skin: s.id }).dark}"`,
            );
            // Every mask or filter id is defined once per drawing.
            const defined = [...svg.matchAll(/\sid="([^"]+)"/g)].map(
              (m) => m[1],
            );
            expect(new Set(defined).size).toBe(defined.length);
            for (const [, ref] of svg.matchAll(/url\(#([^)]+)\)/g))
              expect(defined, `${s.id} ${dir}`).toContain(ref);
          }
    },
  );

  it("recolours version 1's Pyranda's markings with a skin and keeps them without one", () => {
    drawClassic(["pyranda"]);
    expect(PYRANDA_BASE).toEqual({
      mid: creaturePalette.pyranda.mid,
      dark: creaturePalette.pyranda.dark,
    });
    const marks = ["#8a2a14", "#5a2216"];
    const keepsColours = (id: string) =>
      !SKIN_ART[id].palette.mid && !SKIN_ART[id].palette.dark;
    // The belly faces away in the back view, so each marking shows in some facing.
    const own = DIRS.map((dir) => creatureSvg("pyranda", dir)).join("");
    for (const m of marks) expect(own).toContain(m);
    for (const dir of DIRS) {
      for (const s of CHAMPION_SKINS.filter((s) => s.champion === "pyranda")) {
        const svg = creatureSvg(
          "pyranda",
          dir,
          undefined,
          undefined,
          "normal",
          {
            skin: s.id,
          },
        );
        // A skin that keeps Pyranda's own body colours (Sky Pirates: the
        // costume carries the theme) keeps its markings too (checked below).
        if (keepsColours(s.id)) continue;
        for (const m of marks) expect(svg, `${s.id} ${dir}`).not.toContain(m);
      }
    }
    for (const s of CHAMPION_SKINS.filter(
      (s) => s.champion === "pyranda" && keepsColours(s.id),
    )) {
      const all = DIRS.map((dir) =>
        creatureSvg("pyranda", dir, undefined, undefined, "normal", {
          skin: s.id,
        }),
      ).join("");
      for (const m of marks) expect(all, s.id).toContain(m);
    }
  });

  it("only applies a skin to the champion it was made for", () => {
    const base = creatureSvg("cindrake", "down");
    expect(
      creatureSvg("cindrake", "down", undefined, undefined, "normal", {
        skin: "voltkit-midnight",
      }),
    ).toBe(base);
    expect(skinSuffix("cindrake", { skin: "voltkit-midnight", stage: 1 })).toBe(
      "",
    );
    expect(
      wornArt("cindrake", { skin: "voltkit-neon-arcade" }),
    ).toBeUndefined();
    expect(
      fighterSkillColor({
        character: "voltkit",
        championLooks: { voltkit: { skin: "voltkit-neon-arcade", stage: 1 } },
      }),
    ).toBe(0xff4fd8);
    expect(
      fighterSkillColor({
        character: "voltkit",
        championLooks: { voltkit: { skin: "voltkit-midnight", stage: 1 } },
      }),
    ).toBeUndefined();
  });

  it("gives every Mythical three distinct forms in every facing and keeps their battle textures separate", () => {
    for (const skin of CHAMPION_SKINS.filter((s) => s.rarity === "mythical")) {
      for (const dir of DIRS) {
        const forms = [1, 2, 3].map((stage) =>
          creatureSvg(skin.champion, dir, undefined, undefined, "normal", {
            skin: skin.id,
            stage,
          }),
        );
        expect(
          new Set(forms).size,
          `${skin.id} ${dir}: all three stages need visible artwork`,
        ).toBe(3);
      }
      const stages = [1, 2, 3].map((stage) =>
        rigAssets(skin.champion, { skin: skin.id, stage }),
      );
      const keys = stages.flatMap((assets) => assets.map((asset) => asset.key));
      expect(
        new Set(keys).size,
        `${skin.id}: switching stage must not reuse another stage's textures`,
      ).toBe(keys.length);
      // Compare the actual encoded images too, rather than just the cache keys.
      expect(
        new Set(stages.map((assets) => assets.map((asset) => asset.url).join()))
          .size,
        skin.id,
      ).toBe(3);
      expect(skinSuffix(skin.champion, { skin: skin.id }), skin.id).toBe(
        skinSuffix(skin.champion, { skin: skin.id, stage: 1 }),
      );
    }
  });

  it("leaves non-Mythical texture keys alone", () => {
    expect(skinSuffix("voltkit", { skin: "voltkit-midnight", stage: 1 })).toBe(
      "~voltkit-midnight",
    );
    expect(skinSuffix("voltkit", { skin: "voltkit-midnight", stage: 3 })).toBe(
      "~voltkit-midnight",
    );
    expect(
      skinSuffix("voltkit", { skin: "voltkit-stormcrown", stage: 2 }),
    ).toBe("~voltkit-stormcrown~2");
    expect(
      skinSuffix("voltkit", { skin: "voltkit-stormcrown", stage: 3 }),
    ).toBe("~voltkit-stormcrown~3");
  });

  it("records each texture's own pivot, so a costume part stays on its joint", () => {
    // The rig sets a part's origin from artOrigins whenever its texture
    // changes (rig.ts sizeByResolution). A costume's wider crop puts the same
    // joint at another fraction of the texture: keeping the default part's
    // fractions lifted Tide Admiral's hat off its head in the Shop preview.
    for (const id of ["tidefin-sky-pirates", "voltkit-nova-vanguard"]) {
      const champion = id.split("-")[0] as CharacterId;
      const base = allParts(champion);
      const worn = rigAssets(champion, { skin: id, stage: 1 });
      const noTexture = new Set(
        [...borrowedParts(champion), ...emptyParts(champion)].map((a) => a.key),
      );
      let moved = 0;
      for (const a of [...base, ...worn]) {
        // (A borrowed picture's pivot goes with the view: mirrored-art.ts.)
        if (!noTexture.has(a.key))
          expect(artOrigins.get(a.key), a.key).toEqual([a.originX, a.originY]);
        // (A part only costumes dress, Tidefin's shoulders, has no plain one.)
        const plain = base.find((b) => b.key === a.key.split("~")[0]);
        if (plain && a.originY !== plain.originY) moved++;
      }
      // The costume really does crop some parts wider (the case this guards).
      expect(moved, id).toBeGreaterThan(0);
    }
  });

  /** Where a rig texture's pivot lies in the art (units), from its crop. */
  const jointInArt = (a: ReturnType<typeof rigAssets>[number]) => {
    const [x, y, w, h] = atob(a.url.split(",")[1])
      .match(/viewBox="([^"]+)"/)![1]
      .split(" ")
      .map(Number);
    return [+(x + a.originX * w).toFixed(2), +(y + a.originY * h).toFixed(2)];
  };
  /** What a texture draws, whatever look it is of. */
  const drawn = (a: { key: string }) => a.key.split("~")[0];
  const byKey = <T extends { key: string }>(parts: T[]) =>
    parts.sort((a, b) => (drawn(a) < drawn(b) ? -1 : 1));
  it("never changes a fighter's size, pivots or placement (fairness)", () => {
    for (const s of CHAMPION_SKINS) {
      const shape = (a: ReturnType<typeof rigAssets>[number]) => [
        a.width,
        a.height,
        a.originX,
        a.originY,
        a.x,
        a.y,
      ];
      const putAway = (a: { key: string }) => a.key.endsWith(putAwayKey(""));
      const own = byKey(allParts(s.champion).filter((a) => !putAway(a)));
      for (const stage of [1, 2, 3]) {
        // Light layers ride over their parts with the same crops (checked
        // in lume-layers.test.ts); the parts themselves must not change.
        const all = byKey(allParts(s.champion, { skin: s.id, stage }));
        const skinned = all.filter((a) => !a.key.includes("~lume-"));
        for (const l of all.filter((a) => a.key.includes("~lume-")))
          expect(shape(l), l.key).toEqual(
            shape(
              skinned.find((a) => a.key === l.key.replace(/~lume-.*$/, ""))!,
            ),
          );
        // An arm without its mallet takes the arm's place while the big one
        // swings, so it has the arm's crop. A costume that holds something
        // else has none (held-mallet.test.ts).
        for (const bareArm of skinned.filter(putAway))
          expect(shape(bareArm), bareArm.key).toEqual(
            shape(skinned.find((a) => putAwayKey(a.key) === bareArm.key)!),
          );
        // Same pivots and placement. Each look crops a part to what it
        // draws (animation/rig-bounds.ts), so a costume's box can be wider
        // or narrower than the champion's own; the joint stays the same
        // point of the art, and the part the same place on the fighter.
        // A costume that differs from arm to arm has the left arm's raised
        // drawing too, where the bare one shares the right arm's.
        const bare = new Set(own.map(drawn));
        // What a costume has its champion hug is a picture of its own
        // (animation/hugged-thing.ts), cut to the crop of the arm it is in.
        const isHugged = (a: { key: string }) => a.key.includes("~hugged");
        for (const thing of skinned.filter(isHugged)) {
          const arm = skinned.find(
            (a) => a.key === thing.key.replace(/~hugged.*$/, ""),
          )!;
          expect(
            [thing.width, thing.height, thing.x, thing.y],
            thing.key,
          ).toEqual([arm.width, arm.height, arm.x, arm.y]);
        }
        const worn = skinned.filter((a) => !putAway(a) && !isHugged(a));
        const parts = worn.filter((a) => bare.has(drawn(a)));
        for (const a of worn.filter((a) => !parts.includes(a)))
          expect(drawn(a), a.key).toMatch(/-(down|up)-armL-raised$/);
        // An arm that holds a costume's thing up stays low, so it has no
        // raised drawing (held-low.test.ts).
        const low = new Set(
          worn
            .filter((a) => holdsUp.has(a.key))
            .map((a) => `${drawn(a)}-raised`),
        );
        // Nor has a costume's wing that covers its shoulder, where the
        // champion's own is the same drawing raised, only open there.
        const isRaised = (a: { key: string }) => drawn(a).endsWith("-raised"),
          covered =
            redesignOf(s.champion)?.raisedAsResting && !worn.some(isRaised);
        const shared = own.filter(
          (a) => !low.has(drawn(a)) && !(covered && isRaised(a)),
        );
        expect(parts.length, `${s.id} stage ${stage}`).toBe(shared.length);
        parts.forEach((a, i) => {
          const where = `${a.key} stage ${stage}`;
          expect(drawn(a), where).toBe(drawn(shared[i]));
          expect([a.x, a.y], where).toEqual([shared[i].x, shared[i].y]);
          expect(jointInArt(a), where).toEqual(jointInArt(shared[i]));
        });
        expect(new Set(skinned.map((a) => a.key)).size).toBe(skinned.length);
        expect(skinned.every((a) => a.key.includes(`~${s.id}`))).toBe(true);
      }
    }
    // Every skin's every layer: about 14 s alone with the 2.0 drawings, twice
    // that when CI runs the whole suite at once.
  }, 60_000);
});

describe("collection pieces", () => {
  // The sets added on 25 Nov 2026 keep their portrait CSS with their frames.
  const css =
    readFileSync("apps/client/src/style.css", "utf8") +
    readFileSync("apps/client/src/collection-frames.css", "utf8");
  it("every piece has something to show in play or in portraits", () => {
    for (const item of LOOK_ITEMS) {
      const g = graphics();
      const emitted: unknown[] = [];
      const emit = (p: unknown) => emitted.push(p);
      if (item.slot === "aura")
        expect(drawCollectionAura(g, item.id, 0, 0, 1000, false), item.id).toBe(
          true,
        );
      if (item.slot === "entrance") {
        expect(playCollectionEntrance(emit, item.id, 0, 0, 1), item.id).toBe(
          true,
        );
        // Particles, or a scene that draws itself (docs/signature-effects.md).
        const own = recorder(),
          scene = SIGNATURE_ENTRANCES[item.id];
        const sheet = own.g as unknown as Parameters<typeof scene.draw>[0];
        scene?.draw(sheet, 0, 0, 1, scene.still);
        expect(emitted.length + own.calls.length).toBeGreaterThan(0);
      }
      if (item.slot === "victory")
        expect(drawCollectionVictory(g, item.id, 0, 0, 1, 0.5), item.id).toBe(
          true,
        );
      if (item.slot === "frame")
        expect(css, item.id).toContain(`[data-raid-cosmetic~="${item.id}"]`);
      if (item.slot !== "frame")
        expect(css, item.id).toContain(`[data-cosmetic="${item.id}"]`);
    }
  });
});

describe("raid cosmetics", () => {
  const css = readFileSync("apps/client/src/style.css", "utf8");
  const bossFrames = readFileSync("apps/client/src/boss-frames.css", "utf8");
  /** Grumblecrag's originals are drawn by the rig and main.ts directly. */
  const special = ["mountain-aura", "rockslide-flex"];
  it("every raid reward in an appearance slot is drawn somewhere", async () => {
    const { RAID_REWARDS } = await import("../../packages/shared/src/raid");
    for (const r of RAID_REWARDS) {
      if (r.slot === "title" || r.slot === "skin" || special.includes(r.id))
        continue;
      const g = graphics();
      const emitted: unknown[] = [];
      const emit = (p: unknown) => emitted.push(p);
      if (r.slot === "aura")
        expect(drawCollectionAura(g, r.id, 0, 0, 1000, false), r.id).toBe(true);
      if (r.slot === "entrance") {
        expect(playCollectionEntrance(emit, r.id, 0, 0, 1), r.id).toBe(true);
        // Drawn whole: no shared burst on top of it.
        expect(DRAWN_ENTRANCES[r.id], r.id).toBeTruthy();
        expect(emitted, r.id).toEqual([]);
      }
      if (r.slot === "victory")
        expect(drawCollectionVictory(g, r.id, 0, 0, 1, 1), r.id).toBe(true);
      // Boss frames draw a ring of their own SVG pictures at every star level
      // (scripts/boss-frames/; the files: scripts/frame-files.mjs).
      if (r.slot === "frame") {
        for (const level of ["", 1, 2, 3, 4, 5].map((stars) =>
          stars ? `\\[data-frame-stars="${stars}"\\]` : "",
        ))
          expect(bossFrames, `${r.id}${level}`).toMatch(
            new RegExp(
              `\\[data-cosmetic="${r.id}"\\]${level}::before \\{\\s*background-image:\\s*url\\("\\./frames/boss-${r.id}-`,
            ),
          );
      } else expect(css, r.id).toContain(`[data-cosmetic="${r.id}"]`);
    }
  });
});

describe("see-through champions under dark skins", () => {
  // Glacelle's sea-angel body is a little translucent by design. Under black
  // steel (Rimebane), an abyssal body (Deep Glow) or mecha plating (Cryo Unit)
  // the scene behind showed clearly through the head and body, so those skins
  // draw it solid; its own colours and the glassy Snow Globe stay see-through.
  const parts = ["head", "body", "armL", "armR"] as const;
  const seeThrough = (skin: string | null) =>
    DIRS.flatMap((dir) =>
      parts
        .filter((part) =>
          /fill-opacity="0?\.\d+"/.test(
            creatureSvg(
              "glacelle",
              dir,
              part,
              undefined,
              "normal",
              skin ? { skin, stage: 3 } : null,
            ),
          ),
        )
        .map((part) => `${dir} ${part}`),
    );

  it("dark and armoured Glacelle skins are drawn solid", () => {
    for (const skin of [
      "glacelle-polaris",
      "glacelle-deep-glow",
      "glacelle-cryo-unit",
    ]) {
      expect(SKIN_ART[skin]?.solid, skin).toBe(true);
      expect(seeThrough(skin), skin).toEqual([]);
    }
  });

  it("every Mythical (black-steel armour) on Glacelle is solid", () => {
    for (const s of CHAMPION_SKINS.filter((s) => s.champion === "glacelle"))
      if (SKIN_ART[s.id]?.mythic) expect(SKIN_ART[s.id].solid, s.id).toBe(true);
  });

  it("Glacelle's own body and the glassy skins stay see-through", () => {
    expect(seeThrough(null)).not.toEqual([]);
    expect(seeThrough("glacelle-snow-globe")).not.toEqual([]);
    expect(seeThrough("glacelle-deep-sea")).not.toEqual([]);
  });
});
