import { describe, expect, it } from "vitest";
import { definitions } from "../../apps/client/src/champion-redesign/kit";
import { raisedArms } from "../../apps/client/src/champion-redesign/plush/raised-arm";

const SOCK = {
  lit: "#884422",
  coat: "#773311",
  mid: "#662200",
  ink: "#221100",
};
const drawn = (dir: "down" | "left", root?: string) => {
  const kit = definitions("t");
  const { armR } = raisedArms(kit, dir, { fur: SOCK, pad: "#ffddcc", root });
  return armR + kit.take();
};

describe("a raised arm that darkens to its paw", () => {
  it.each(["down", "left"] as const)(
    "leaves the shoulder in the body's own color, seen from %s",
    (dir) => {
      expect(drawn(dir)).not.toContain("#ee7733");
      const arm = drawn(dir, "#ee7733");
      expect(arm).toContain("#ee7733");
      expect(arm.indexOf("#ee7733")).toBeLessThan(
        arm.indexOf(`stop-color="${SOCK.coat}"`),
      );
    },
  );
});
