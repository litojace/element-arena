import { describe, expect, it } from "vitest";
import { definitions } from "../../apps/client/src/champion-redesign/kit";
import { raisedArms } from "../../apps/client/src/champion-redesign/plush/raised-arm";
import { shoulderTone } from "../../apps/client/src/champion-redesign/plush/soft";

const SOCK = {
  lit: "#884422",
  coat: "#773311",
  mid: "#662200",
  deep: "#441100",
  ink: "#221100",
};
const BODY = {
  lit: "#ffaa66",
  coat: "#ee7733",
  mid: "#dd6622",
  deep: "#aa4411",
  ink: "#221100",
};
const drawn = (dir: "down" | "left", body?: typeof BODY) => {
  const kit = definitions("t");
  const { armR } = raisedArms(kit, dir, { fur: SOCK, pad: "#ffddcc", body });
  return armR + kit.take();
};

describe("a raised arm that darkens to its paw", () => {
  it.each(["down", "left"] as const)(
    "leaves the shoulder in the body's own color, seen from %s",
    (dir) => {
      // Over the torso the shoulder is in the torso's shade (soft.ts).
      const root = dir === "down" ? shoulderTone(BODY) : BODY.coat;
      expect(drawn(dir)).not.toContain(root);
      const arm = drawn(dir, BODY);
      expect(arm).toContain(root);
      expect(arm.indexOf(root)).toBeLessThan(
        arm.indexOf(`stop-color="${SOCK.coat}"`),
      );
    },
  );
});
