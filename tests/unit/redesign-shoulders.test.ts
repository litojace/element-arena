import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import {
  redesignPivot,
  useRedesign,
} from "../../apps/client/src/champion-redesign/registry";
import { profilePivot } from "../../apps/client/src/creature-profile";

const CAST = Object.keys(POLISHED) as CharacterId[];

// Astrabun and Tidefin carry their prop in the near paw, which changes sides
// from behind (REAR_ARMS_MIRRORED). On 23 Dec 2026 their 2.0 shoulders had
// not changed with it: each arm turned about the other shoulder and swung
// clear off the back.
describe("a redesigned champion's shoulders from behind", () => {
  beforeAll(() => CAST.forEach((id) => useRedesign(id, POLISHED[id]!)));
  afterAll(() => CAST.forEach((id) => useRedesign(id, null)));

  for (const id of CAST)
    it(`${id}'s arms turn on the side they are drawn on`, () => {
      for (const arm of ["armL", "armR"] as const) {
        const [x] = redesignPivot(id, "up", arm)!;
        const [today] = profilePivot(id, "up", arm)!;
        expect(Math.sign(x - 100), arm).toBe(Math.sign(today - 100));
      }
    });
});
