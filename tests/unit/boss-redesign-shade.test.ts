import { afterEach, describe, expect, it } from "vitest";
import {
  overShade,
  type FloorShade,
} from "../../apps/client/src/boss-redesign/kit/shade";
import { useBossRedesign } from "../../apps/client/src/boss-redesign/registry";
import { CRAGMUFF_A } from "../../apps/client/src/boss-redesign/cragmuff/design-a";
import { LUMIWICK_A } from "../../apps/client/src/boss-redesign/lumiwick/design-a";
import { SNOOZAKU_A } from "../../apps/client/src/boss-redesign/snoozaku/design-a";
import { TWINS_A } from "../../apps/client/src/boss-redesign/twins/design-a";
import { cragmuffCastsShade } from "../../apps/client/src/boss-cragmuff-rig";
import { lumiwickCastsShade } from "../../apps/client/src/boss-lumiwick-rig";
import { snoozakuCastsShade } from "../../apps/client/src/boss-snoozaku-rig";
import { twinsCastShade } from "../../apps/client/src/boss-vector-twins-rig";

const CASTS = [
  { id: "grumblecrag", casts: cragmuffCastsShade, design: CRAGMUFF_A },
  { id: "emberwing", casts: lumiwickCastsShade, design: LUMIWICK_A },
  { id: "somnara", casts: snoozakuCastsShade, design: SNOOZAKU_A },
  { id: "storm-twins", casts: twinsCastShade, design: TWINS_A },
] as const;

describe("The soft shade under a redesigned boss", () => {
  afterEach(() => CASTS.forEach(({ id }) => useBossRedesign(id, null)));

  it("leaves today's oval to today's drawing", () => {
    for (const { id, casts } of CASTS) expect(casts(), id).toBe(false);
  });

  it("takes the oval's place where the design's page has one", () => {
    for (const { id, casts, design } of CASTS) {
      useBossRedesign(id, design as never);
      expect(casts(), id).toBe(true);
      expect(design.pieces().filter((p) => p.name === "shade").length, id).toBe(
        1,
      );
    }
  });

  it("lies under everything, at the size and place of the oval", () => {
    const oval: FloorShade = { y: 26, w: 184, h: 44, alpha: 0.27 },
      body = {
        key: "body",
        piece: "body",
        x: 0,
        y: 0,
        z: -9,
        rot: 0,
        sx: 1,
        sy: 1,
        alpha: 1,
      },
      wide = SNOOZAKU_A.pieces().find((p) => p.name === "shade")!.box;
    for (const unit of [1, 0.5]) {
      const [shade, ...rest] = overShade([body], oval, unit);
      expect(rest).toEqual([body]);
      expect(shade.z).toBeLessThan(body.z);
      expect(shade.y * unit).toBeCloseTo(oval.y);
      // Its box has a little room round it for the soft edge.
      const across = (wide[2] - wide[0]) * shade.sx * unit;
      expect(across).toBeGreaterThanOrEqual(oval.w);
      expect(across).toBeLessThan(oval.w * 1.1);
    }
  });
});
