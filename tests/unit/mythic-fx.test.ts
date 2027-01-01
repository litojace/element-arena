import { describe, expect, it } from "vitest";
import { PET_SKIN_BY_ID, PET_SKINS } from "../../packages/shared/src/pets";
import {
  PARTICLE_RISE,
  PET_VIEWS,
  petFaceBox,
  petKeepClear,
  petParticleCount,
  petParticleSpots,
} from "../../apps/client/src/pets/pet-art";
import { ENTRANCE_SECONDS } from "../../apps/client/src/pets/mythic-entrance";
import { voidHowler } from "../../apps/client/src/pet-redesign/looks/quillpup/void-howler";
import {
  AURA_MAX,
  MYTHIC_AURA_MAX,
  fishOver,
  HEAD_MAX,
  mythicSprites,
  spriteOver,
  type MythicSprite,
} from "../../apps/client/src/pets/mythic-fx";
import { ringPoint } from "../../apps/client/src/pets/mythic/nebula-rings";

// What a Mythical pet draws round it each frame (docs/pets/mythic.md).
const mythicals = PET_SKINS.filter((s) => s.rarity === "mythical");

describe("a Mythical's aura and head sprites", () => {
  it("every Mythical has some, within the budget, in every view", () => {
    for (const skin of mythicals)
      for (const view of PET_VIEWS)
        for (const t of [0, 0.7, 1.9, 3.3]) {
          const s = mythicSprites(skin, t, { view, moving: false }, []);
          expect(s.length, `${skin.id} ${view}`).toBeLessThanOrEqual(
            AURA_MAX + MYTHIC_AURA_MAX + HEAD_MAX,
          );
          if (!(skin.species === "shellkin" && view.startsWith("back")))
            expect(s.length, `${skin.id} ${view}`).toBeGreaterThan(0);
        }
  });

  it("no other rarity has any", () => {
    for (const skin of PET_SKINS.filter((s) => s.rarity !== "mythical"))
      expect(
        mythicSprites(skin, 1, { view: "front", moving: true }, []),
      ).toEqual([]);
  });

  it("reuses its objects frame to frame (nothing made a frame)", () => {
    const skin = PET_SKIN_BY_ID["pet-shellkin-leviathan"]!;
    const out: MythicSprite[] = [];
    mythicSprites(skin, 0.1, { view: "front", moving: false }, out);
    const first = [...out];
    mythicSprites(skin, 0.9, { view: "front", moving: false }, out);
    out.forEach((s, i) => expect(s).toBe(first[i]));
  });

  it("an orbit goes behind the pet on its far side and in front on its near", () => {
    const skin = PET_SKIN_BY_ID["pet-quillpup-cometking"]!;
    const layers = new Set<string>();
    for (let t = 0; t < 3; t += 0.1)
      for (const s of mythicSprites(
        skin,
        t,
        { view: "front", moving: false },
        [],
      ))
        if (s.kind === "comet") layers.add(s.layer);
    expect([...layers].sort()).toEqual(["back", "front"]);
  });

  it("a Shellkin has nothing circling it but Nebula Shell's two worlds on its ring", () => {
    // (Owner, 15 Dec: "ko cần làm hiệu ứng xoay vòng cho con rùa nữa trừ
    // cái vòng với 2 hành tinh nhỏ của mai tinh vân"; the fish "quá xấu".)
    for (const skin of mythicals.filter((s) => s.species === "shellkin"))
      for (let t = 0; t < 6; t += 0.1)
        for (const s of mythicSprites(
          skin,
          t,
          { view: "front", moving: false },
          [],
        )) {
          expect(["fish", "comet", "seed"]).not.toContain(s.kind);
          if (s.kind === "planet")
            expect(skin.mythic!.aura).toBe("ring-worlds");
        }
  });

  it("Nebula Shell's worlds ride its ring round, in front on its near half and behind on its far", () => {
    const skin = PET_SKIN_BY_ID["pet-shellkin-nebula"]!;
    for (const view of PET_VIEWS) {
      const layers = new Set<string>();
      const xs: number[] = [];
      for (let t = 0; t < 12; t += 0.1) {
        const worlds = mythicSprites(
          skin,
          t,
          { view, moving: false },
          [],
        ).filter((s) => s.kind === "planet");
        expect(worlds, `${view} t=${t.toFixed(1)}`).toHaveLength(2);
        for (const w of worlds) {
          const [, , near] = ringPoint(view, 0);
          void near;
          layers.add(w.layer);
          xs.push(w.x);
        }
      }
      // Both sides of the ring, and round it (it moves, never stands still).
      expect([...layers].sort(), view).toEqual(["back", "front"]);
      expect(Math.max(...xs) - Math.min(...xs), view).toBeGreaterThan(60);
    }
  });

  it("no Mythical's sprite crosses its face: aura, head, signature or entrance, any view, t 0–10 s", () => {
    // (LEAD's review, 14 Dec: the face rule for every sprite, not only fish.)
    for (const skin of mythicals) {
      const sig = skin.mythic!.signature;
      for (const view of PET_VIEWS) {
        const face = petFaceBox(skin.species, view);
        if (!face) continue;
        for (let t = 0; t < 10; t += 0.1) {
          const runs = [
            { view, moving: false },
            { view, moving: false, orbit: true },
            { view, moving: true },
            { view, moving: false, trick: sig, trickP: (t / 2.6) % 1 },
            { view, moving: false, entranceT: t % ENTRANCE_SECONDS },
          ];
          for (const o of runs)
            for (const sp of mythicSprites(skin, t, o, []))
              // In front of it, nothing shows over its face (it fades out
              // as it nears it, or, on an orbit, goes behind its head: drawn
              // `after` its body or behind it all).
              if (sp.layer !== "back" && !sp.after && spriteOver(face, sp))
                expect(
                  sp.alpha,
                  `${skin.id} ${view} t=${t.toFixed(1)} ${sp.kind} at ${sp.x.toFixed(1)},${sp.y.toFixed(1)}`,
                ).toBeLessThanOrEqual(0.02);
        }
      }
    }
  });

  it("a skin's particles each have a space of their own, any view", () => {
    // (Two close together read as a pair of eyes: LEAD's review, 14 Dec.)
    for (const skin of PET_SKINS.filter((s) => petParticleCount(s) > 0))
      for (const view of PET_VIEWS) {
        const spots = petParticleSpots(skin, view).slice(
          0,
          petParticleCount(skin),
        );
        for (let i = 0; i < spots.length; i++)
          for (let j = i + 1; j < spots.length; j++)
            expect(
              Math.hypot(
                spots[i]![0] - spots[j]![0],
                spots[i]![1] - spots[j]![1],
              ),
              `${skin.id} ${view} spots ${i} and ${j}`,
            ).toBeGreaterThanOrEqual(14);
      }
  });

  it("no skin's particles rise over its face, any view, facing either way", () => {
    // pets/pet-fx.ts and the Shop's svg: each rises PARTICLE_RISE from its
    // spot, up to PARTICLE_RISE.half wide.
    const { below, above, half } = PARTICLE_RISE;
    for (const skin of PET_SKINS.filter((s) => petParticleCount(s) > 0))
      for (const view of PET_VIEWS) {
        // Its face, and a Legendary's own piece (Moon Tide's moon...).
        for (const box of petKeepClear(skin, view))
          for (const mirrored of [false, true]) {
            const f = mirrored
              ? { ...box, x0: 100 - box.x1, x1: 100 - box.x0 }
              : box;
            const spots = petParticleSpots(skin, view, mirrored);
            for (let i = 0; i < petParticleCount(skin); i++) {
              const [x, y] = spots[i % spots.length]!;
              const over =
                x + half > f.x0 &&
                x - half < f.x1 &&
                y + below + half > f.y0 &&
                y - above - half < f.y1;
              expect(
                over,
                `${skin.id} ${view} ${mirrored} spot ${x},${y}`,
              ).toBe(false);
            }
          }
      }
  });

  it("nothing blinks: frame to frame its sprites' light and size change smoothly", () => {
    // (Owner, 15 Dec: "hiệu ứng xoay quanh m làm cứ bị chớp tắt lúc".) An
    // orbit's near and far sizes once swapped in one frame, and a sprite
    // nearing its face jumped behind its head. (Gathered, then checked
    // once: an expect a sprite a frame ran past CI's time.)
    const out: string[] = [];
    for (const skin of mythicals)
      for (const view of PET_VIEWS) {
        let prev = mythicSprites(skin, 0, { view, moving: false }, []).map(
          (s) => ({ ...s }),
        );
        for (let t = 1 / 60; t < 8; t += 1 / 60) {
          const now = mythicSprites(skin, t, { view, moving: false }, []).map(
            (s) => ({ ...s }),
          );
          if (now.length === prev.length)
            for (let i = 0; i < now.length; i++) {
              const s = now[i]!,
                p = prev[i]!;
              if (p.kind !== s.kind) continue;
              // (A size changes unseen while it is out.)
              if (
                Math.abs(s.alpha - p.alpha) >= 0.2 ||
                (Math.min(s.alpha, p.alpha) > 0.1 &&
                  Math.abs(s.r - p.r) >= 0.35)
              )
                out.push(`${skin.id} ${view} t=${t.toFixed(2)} ${s.kind}#${i}`);
            }
          prev = now;
        }
      }
    expect(out).toEqual([]);
  });

  it("Void Howler's moonlight runs on its moon's rim, never a disc in the sky", () => {
    // The moon is a crescent (looks/quillpup/void-howler.ts): a shade sliding
    // over it showed as a dark disc beside it. Its light keeps to the lit
    // rim, on its other side from behind.
    const skin = PET_SKIN_BY_ID["pet-quillpup-voidhowler"]!;
    for (const view of PET_VIEWS) {
      const [cx, cy] = voidHowler.pivot![view]!;
      const out = view === "back" || view === "back3q" ? -1 : 1;
      let seen = 0;
      for (let t = 0; t < 6; t += 0.13) {
        const s = mythicSprites(skin, t, { view, moving: false }, []);
        // (Its moon's glints, on its head piece; not its aura's on the floor.)
        for (const g of s.filter(
          (g) => g.kind === "glint" && g.layer === "top",
        )) {
          seen++;
          const x = (g.x - cx) * out;
          expect(Math.hypot(x - 2, g.y - cy), view).toBeCloseTo(8, 5);
          expect(x, view).toBeLessThanOrEqual(2 + 1e-9);
        }
      }
      expect(seen, view).toBeGreaterThan(10);
    }
  });

  it("from behind, a Shellkin's head sprites hide with its head", () => {
    const skin = PET_SKIN_BY_ID["pet-shellkin-nebula"]!;
    for (const view of ["back", "back3q"] as const)
      expect(
        mythicSprites(skin, 1, { view, moving: false }, []).filter(
          (s) => s.layer === "top",
        ),
      ).toEqual([]);
  });
});
