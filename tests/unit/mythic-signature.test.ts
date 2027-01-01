import { describe, expect, it } from "vitest";
import { PET_SKINS } from "../../packages/shared/src/pets";
import { PET_VIEWS } from "../../apps/client/src/pets/pet-art";
import {
  AURA_MAX,
  MYTHIC_AURA_MAX,
  HEAD_MAX,
  mythicSprites,
} from "../../apps/client/src/pets/mythic-fx";
import {
  PET_SIGNATURES,
  SIGN_MAX,
  SIGNATURE_SECONDS,
  signatureBody,
  signatureParts,
} from "../../apps/client/src/pets/mythic-signature";
import {
  PET_MOVES,
  PET_TRICK_SECONDS,
  petMoves,
  speciesMoves,
  trickPose,
  type Joint,
  type PetBone,
} from "../../apps/client/src/pets/pet-rig";

// A Mythical's signature move (docs/pets/mythic.md, step 5).
const mythicals = PET_SKINS.filter((s) => s.rarity === "mythical");
const at = [0.05, 0.2, 0.35, 0.5, 0.65, 0.8, 0.95];
const BONES: PetBone[] = [
  "body",
  "head",
  "eyes",
  "top",
  "quills",
  "earL",
  "earR",
  "tail",
  "armL",
  "armR",
  "accTop",
];
const restPose = () =>
  Object.fromEntries(
    BONES.map((b) => [b, { x: 0, y: 0, r: 0, sx: 1, sy: 1 }]),
  ) as Record<PetBone, Joint>;

describe("a Mythical's signature move", () => {
  it("each Mythical has its own, and every one has a length", () => {
    const sigs = mythicals.map((s) => s.mythic!.signature);
    expect(new Set(sigs).size).toBe(sigs.length);
    for (const sig of sigs) {
      expect(PET_SIGNATURES).toContain(sig);
      expect(PET_TRICK_SECONDS[sig]).toBe(SIGNATURE_SECONDS[sig]);
    }
  });

  it("is its first tap, among what it does while it waits, and its hello", () => {
    for (const skin of mythicals) {
      const sig = skin.mythic!.signature;
      const moves = petMoves(skin);
      expect(moves.tap[0], skin.id).toBe(sig);
      expect(moves.show, skin.id).toContain(sig);
      expect(moves.greet, skin.id).toBe(sig);
      // Its power in a match stays its species' (none plays in a fight).
      expect(moves.power, skin.id).toBe(PET_MOVES[skin.species].power);
      // The same object frame to frame.
      expect(petMoves(skin)).toBe(moves);
    }
  });

  it("no other rarity has one (a Legendary flaunts its piece instead)", () => {
    for (const skin of PET_SKINS.filter(
      (s) => s.rarity !== "mythical" && s.rarity !== "legendary",
    ))
      expect(petMoves(skin), skin.id).toBe(speciesMoves(skin.species));
  });

  it("starts and ends at rest: no jump in or out", () => {
    for (const sig of PET_SIGNATURES)
      for (const q of [0, 1]) {
        const b = trickPose(sig, q, 1.3);
        expect(b.lift, `${sig} ${q}`).toBeCloseTo(0, 6);
        expect(b.tilt, `${sig} ${q}`).toBeCloseTo(0, 6);
        expect(b.sx, `${sig} ${q}`).toBeCloseTo(1, 6);
        expect(b.sy, `${sig} ${q}`).toBeCloseTo(1, 6);
        for (const view of PET_VIEWS) {
          const P = restPose();
          signatureParts(P, sig, q, 1.3, view);
          const rest = restPose();
          for (const b of BONES)
            for (const k of ["x", "y", "r", "sx", "sy"] as const)
              expect(P[b][k], `${sig} ${q} ${view} ${b}.${k}`).toBeCloseTo(
                rest[b][k],
                9,
              );
        }
      }
  });

  it("moves its body or its parts midway", () => {
    for (const sig of PET_SIGNATURES) {
      const P = restPose();
      signatureParts(P, sig, 0.5, 1.3, "front");
      const b = signatureBody(sig, 0.5, 1.3);
      const moved =
        JSON.stringify(P) !== JSON.stringify(restPose()) ||
        b.lift !== 0 ||
        b.sy !== 1;
      expect(moved, sig).toBe(true);
    }
  });

  it("draws its own sprites, within the budget, in every view", () => {
    for (const skin of mythicals) {
      const sig = skin.mythic!.signature;
      let extra = 0;
      for (const view of PET_VIEWS)
        for (const q of at) {
          const base = mythicSprites(skin, 2, { view, moving: false }, []);
          const s = mythicSprites(
            skin,
            2,
            { view, moving: false, trick: sig, trickP: q },
            [],
          );
          expect(s.length, `${skin.id} ${view} ${q}`).toBeLessThanOrEqual(
            AURA_MAX + MYTHIC_AURA_MAX + HEAD_MAX + SIGN_MAX,
          );
          expect(s.length - base.length).toBeLessThanOrEqual(SIGN_MAX);
          extra += s.filter((x) => x.alpha > 0.05).length - base.length;
        }
      expect(extra, skin.id).toBeGreaterThan(0);
    }
  });

  it("another trick, or another skin's signature, draws none of it", () => {
    for (const skin of mythicals) {
      const base = mythicSprites(skin, 2, { view: "front", moving: false }, []);
      const other = PET_SIGNATURES.find((s) => s !== skin.mythic!.signature)!;
      for (const trick of ["hop", other] as const)
        expect(
          mythicSprites(
            skin,
            2,
            { view: "front", moving: false, trick, trickP: 0.5 },
            [],
          ).length,
          `${skin.id} ${trick}`,
        ).toBe(base.length);
    }
  });
});
